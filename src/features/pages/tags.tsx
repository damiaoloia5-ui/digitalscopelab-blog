import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";

import { ArticleRow } from "@/components/article/article-row";
import { Badge } from "@/components/common/badge";
import { EmptyState } from "@/components/common/empty-state";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import {
  contentAlternates,
  localePath,
  ogLocale,
  otherLocale,
  uiAlternates,
} from "@/lib/i18n/routing";
import { cn } from "cn";

import { localeEmptyAction } from "./locale-empty-action";

/* ---------------------------------- 标签索引 ---------------------------------- */

export function buildTagsMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.tagsPage.label,
    description: dict.tagsPage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/tags"),
  };
}

export async function TagsView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const repo = getContentRepository(locale);
  const [tags, categories] = await Promise.all([repo.getTags(), repo.getCategories()]);

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>{dict.tagsPage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{dict.tagsPage.title}</h1>

      {tags.length === 0 && categories.length === 0 ? (
        <EmptyState
          title={dict.empty.title}
          description={dict.empty.description}
          action={localeEmptyAction(locale, dict, "/tags")}
        />
      ) : (
        <>
          <h2 className="meta-mono mt-8 uppercase">{dict.categoriesPage.label}</h2>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {categories.map((c) => (
              <Badge
                key={c.slug}
                href={localePath(locale, `/categories/${c.slug}`)}
                className="px-3.5 py-1.5"
              >
                {c.name}
                <span className="!text-muted-foreground">{c.count}</span>
              </Badge>
            ))}
          </div>

          <h2 className="meta-mono mt-8 uppercase">{dict.tagsPage.label}</h2>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-3.5 gap-y-2.5">
            {tags.map((t) => {
              // 热度分级：按文章数映射字号/字重（仪表读数气质，克制两档加粗）
              const hot = t.count >= 4;
              const warm = t.count >= 2 && !hot;
              return (
                <Link
                  key={t.slug}
                  href={localePath(locale, `/tags/${t.slug}`)}
                  className={cn(
                    "meta-mono inline-flex items-baseline gap-1.5 rounded-sm px-1 -mx-1",
                    "transition-colors duration-(--duration-fast) hover:bg-accent-subtle",
                    "focus-visible:outline-2 focus-visible:outline-ring",
                    hot
                      ? "text-base !font-semibold !text-foreground"
                      : warm
                        ? "text-sm !font-medium !text-text-secondary"
                        : "text-sm !text-muted-foreground"
                  )}
                >
                  {t.name}
                  <span aria-hidden className="!text-muted-foreground !font-normal">
                    {t.count}
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------------------------- 标签详情 ---------------------------------- */

export async function buildTagDetailMetadata(
  locale: Locale,
  slug: string,
): Promise<Metadata> {
  const dict = getDictionary(locale);
  const tag = await getContentRepository(locale).getPostsByTag(slug);
  if (!tag) return {};

  const path = localePath(locale, `/tags/${tag.slug}`);
  const counterpart = await getContentRepository(otherLocale(locale)).getPostsByTag(slug);
  return {
    title: dict.tagDetail.titleMeta(tag.name),
    description: tag.description || dict.tagDetail.descriptionFallback(tag.name),
    openGraph: { locale: ogLocale(locale) },
    alternates: contentAlternates(locale, path, counterpart !== null),
  };
}

export async function TagDetailView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const dict = getDictionary(locale);
  const tag = await getContentRepository(locale).getPostsByTag(slug);
  if (!tag) notFound();

  return (
    <div className="container-page py-14 md:py-16">
      <SectionLabel>{dict.tagDetail.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">
        {dict.tagDetail.title(tag.name)}
      </h1>
      {tag.description && (
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
          {tag.description}
        </p>
      )}
      <p className="meta-mono mt-2">{dict.tagDetail.postsCount(tag.count)}</p>
      {/* B5：类型分布（真实 kind 计数，inline rail） */}
      {(() => {
        const kinds: Array<{ kind: string; label: string }> = [
          { kind: "article", label: dict.nav.articles },
          { kind: "note", label: dict.nav.notes },
          { kind: "devlog", label: dict.nav.devlogs },
        ];
        const counts = kinds.map((entry) => ({
          ...entry,
          count: tag.posts.filter((post) => post.kind === entry.kind).length,
        }));
        const present = counts.filter((entry) => entry.count > 0);
        if (present.length <= 1) return null;
        return (
          <p className="meta-mono mt-1 flex flex-wrap gap-x-4 !text-muted-foreground">
            {present.map((entry) => (
              <span key={entry.kind}>
                {entry.label}{" "}
                <span className="tabular-nums">{String(entry.count).padStart(2, "0")}</span>
              </span>
            ))}
          </p>
        );
      })()}

      {tag.posts.length === 0 ? (
        <EmptyState
          title={dict.empty.title}
          description={dict.empty.description}
          action={localeEmptyAction(locale, dict, `/tags/${tag.slug}`)}
        />
      ) : (
        <div className="mt-10 max-w-3xl divide-y">
          {tag.posts.map((post) => (
            <ArticleRow key={post.slug} post={post} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
