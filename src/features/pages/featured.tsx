import Link from "next/link";
import type { Metadata } from "next";

import { ArticleRow } from "@/components/article/article-row";
import { EmptyState } from "@/components/common/empty-state";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath, ogLocale, uiAlternates } from "@/lib/i18n/routing";

import { localeEmptyAction } from "./locale-empty-action";

/**
 * 精选页（Phase 6.3.5）：featured/pinned 的运营入口——
 * 置顶（速查类常青内容）在前，编辑精选（代表作）在后；
 * 数据缺省时诚实空态，不充数。
 */
export function buildFeaturedMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.featuredPage.label,
    description: dict.featuredPage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/featured"),
  };
}

export async function FeaturedView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const { pinned, featured } = await getContentRepository(locale).getFeaturedCollection();
  const featuredOnly = featured.filter((p) => !p.pinned);
  const empty = pinned.length === 0 && featuredOnly.length === 0;

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>{dict.featuredPage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">
        {dict.featuredPage.title}
      </h1>
      <p className="mt-2 leading-relaxed text-text-secondary">
        {dict.featuredPage.description}
      </p>

      {empty ? (
        <div className="mt-10">
          <EmptyState
            title={dict.empty.title}
            description={dict.empty.description}
            action={localeEmptyAction(locale, dict, "/featured")}
          />
        </div>
      ) : (
        <div className="mt-10 space-y-10">
          {pinned.length > 0 && (
            <section>
              <h2 className="meta-mono mb-1 uppercase">{dict.featuredPage.pinnedLabel}</h2>
              <div className="divide-y">
                {pinned.map((post) => (
                  <div key={post.slug} className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <ArticleRow post={post} locale={locale} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {featuredOnly.length > 0 && (
            <section>
              <h2 className="meta-mono mb-1 uppercase">{dict.featuredPage.featuredLabel}</h2>
              <div className="divide-y">
                {featuredOnly.map((post) => (
                  <ArticleRow key={post.slug} post={post} locale={locale} />
                ))}
              </div>
            </section>
          )}

          <p>
            <Link
              href={localePath(locale, "/articles")}
              className="meta-mono hover:!text-foreground"
            >
              {dict.featuredPage.viewAllArticles}
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
