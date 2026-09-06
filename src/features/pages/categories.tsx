import Link from "next/link";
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

/* ---------------------------------- 分类索引 ---------------------------------- */

export function buildCategoriesMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.categoriesPage.label,
    description: dict.categoriesPage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/categories"),
  };
}

export async function CategoriesView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const categories = await getContentRepository(locale).getCategories();

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>{dict.categoriesPage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">
        {dict.categoriesPage.title}
      </h1>

      {categories.length === 0 ? (
        <EmptyState
          title={dict.empty.title}
          description={dict.empty.description}
          action={localeEmptyAction(locale, dict, "/categories")}
        />
      ) : (
        <>
          <div className="mt-8 flex flex-wrap gap-2.5">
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

          <p className="mt-10 text-sm text-muted-foreground">
            {dict.categoriesPage.tagsHintPrefix}{" "}
            <Link
              href={localePath(locale, "/tags")}
              className="text-accent underline underline-offset-4"
            >
              /tags
            </Link>
            {dict.categoriesPage.tagsHintSuffix}
          </p>
        </>
      )}
    </div>
  );
}

/* ---------------------------------- 分类详情 ---------------------------------- */

export async function buildCategoryDetailMetadata(
  locale: Locale,
  slug: string,
): Promise<Metadata> {
  const dict = getDictionary(locale);
  const category = await getContentRepository(locale).getPostsByCategory(slug);
  if (!category) return {};

  const path = localePath(locale, `/categories/${category.slug}`);
  const counterpart = await getContentRepository(otherLocale(locale)).getPostsByCategory(slug);
  return {
    title: dict.categoryDetail.title(category.name),
    description:
      category.description || dict.categoryDetail.descriptionFallback(category.name),
    openGraph: { locale: ogLocale(locale) },
    alternates: contentAlternates(locale, path, counterpart !== null),
  };
}

export async function CategoryDetailView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const dict = getDictionary(locale);
  const category = await getContentRepository(locale).getPostsByCategory(slug);
  if (!category) notFound();

  return (
    <div className="container-page py-14 md:py-16">
      <SectionLabel>{dict.categoryDetail.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{category.name}</h1>
      {category.description && (
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
          {category.description}
        </p>
      )}
      <p className="meta-mono mt-2">{dict.categoryDetail.postsCount(category.count)}</p>

      {category.posts.length === 0 ? (
        <EmptyState
          title={dict.empty.title}
          description={dict.empty.description}
          action={localeEmptyAction(locale, dict, `/categories/${category.slug}`)}
        />
      ) : (
        <div className="mt-10 max-w-3xl divide-y">
          {category.posts.map((post) => (
            <ArticleRow key={post.slug} post={post} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
