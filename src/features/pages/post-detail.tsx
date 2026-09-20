import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { PostView } from "@/components/article/post-view";
import { getContentRepository } from "@/lib/content-repository";
import { siteConfig } from "@/lib/config";
import { getDictionary, type Dictionary, type Locale } from "@/lib/i18n/dictionaries";
import {
  contentAlternates,
  localePath,
  ogLocale,
  otherLocale,
} from "@/lib/i18n/routing";
import type { PostKind } from "@/types/content";

/** kind → 路由段（article→articles / note→notes / devlog→devlogs） */
function kindSegment(kind: PostKind): string {
  if (kind === "devlog") return "devlogs";
  if (kind === "note") return "notes";
  return "articles";
}

/** 对侧语言是否存在同一 slug 的真实内容（决定 hreflang 是否输出对侧链接） */
async function hasCounterpartPost(locale: Locale, slug: string): Promise<boolean> {
  const counterpart = await getContentRepository(otherLocale(locale)).getPostBySlug(slug);
  return counterpart !== null;
}

function sectionFor(locale: Locale, dict: Dictionary, kind: PostKind) {
  if (kind === "note") {
    return { label: dict.post.sectionNote, href: localePath(locale, "/notes") };
  }
  if (kind === "devlog") {
    return { label: dict.post.sectionDevlog, href: localePath(locale, "/devlogs") };
  }
  return { label: dict.post.sectionArticle, href: localePath(locale, "/articles") };
}

export async function buildPostMetadata(
  locale: Locale,
  slug: string,
  kind: PostKind,
): Promise<Metadata> {
  const post = await getContentRepository(locale).getPostBySlug(slug);
  if (!post || post.kind !== kind) return {};

  const path = localePath(locale, `/${kindSegment(kind)}/${post.slug}`);
  const counterpart = await hasCounterpartPost(locale, slug);
  const openGraph: Metadata["openGraph"] = {
    type: "article",
    locale: ogLocale(locale),
    title: post.title,
    description: post.description,
    url: `${siteConfig.url}${path}`,
    publishedTime: post.date,
  };
  // 既有行为：仅文章详情输出 modifiedTime / authors / tags（SEO.md）
  if (kind === "article") {
    openGraph.modifiedTime = post.updatedDate;
    openGraph.authors = [siteConfig.author.name];
    openGraph.tags = post.tags.map((t) => t.name);
  }
  return {
    title: post.title,
    description: post.description,
    openGraph,
    alternates: contentAlternates(locale, path, counterpart),
  };
}

interface PostDetailViewProps {
  locale: Locale;
  slug: string;
  kind: PostKind;
}

export async function PostDetailView({ locale, slug, kind }: PostDetailViewProps) {
  const dict = getDictionary(locale);
  const post = await getContentRepository(locale).getPostBySlug(slug);
  if (!post || post.kind !== kind) notFound();

  // 对侧语言真实译文入口（同 slug 对照约定；不存在则不渲染，绝不做假链接）
  const counterpart = await getContentRepository(otherLocale(locale)).getPostBySlug(slug);
  const translationHref = counterpart
    ? localePath(otherLocale(locale), `/${kindSegment(counterpart.kind)}/${counterpart.slug}`)
    : undefined;

  // Phase 6.6.4（B1）：系列完整章节列表（真实 SeriesDetail；无系列则省略）
  const seriesDetail = post.series
    ? await getContentRepository(locale).getSeriesBySlug(post.series.slug)
    : null;
  const seriesChapters = (seriesDetail?.items ?? [])
    .filter((item): item is { order: number; published: boolean; post: NonNullable<typeof item.post> } =>
      item.published && item.post !== undefined)
    .map((item) => ({ order: item.order, slug: item.post.slug, title: item.post.title }));

  const crumbMiddle =
    post.kind === "devlog" && post.projectSlug
      ? {
          name: post.milestone ?? dict.post.projectCrumbFallback,
          href: localePath(locale, `/projects/${post.projectSlug}`),
        }
      : undefined;

  return (
    <PostView
      post={post}
      locale={locale}
      dict={dict}
      section={sectionFor(locale, dict, kind)}
      crumbMiddle={crumbMiddle}
      translationHref={translationHref}
      seriesChapters={seriesChapters}
    />
  );
}
