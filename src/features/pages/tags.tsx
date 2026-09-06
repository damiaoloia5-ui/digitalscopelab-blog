import { notFound } from "next/navigation";
import type { Metadata } from "next";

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
          <div className="mt-3 flex flex-wrap gap-2.5">
            {tags.map((t) => (
              <Badge
                key={t.slug}
                href={localePath(locale, `/tags/${t.slug}`)}
                className="px-3.5 py-1.5"
              >
                {t.name}
                <span className="!text-muted-foreground">{t.count}</span>
              </Badge>
            ))}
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
