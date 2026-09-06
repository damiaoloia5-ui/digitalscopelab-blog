import type { Metadata } from "next";

import { ArticleRow } from "@/components/article/article-row";
import { EmptyState } from "@/components/common/empty-state";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { ogLocale, uiAlternates } from "@/lib/i18n/routing";

import { localeEmptyAction } from "./locale-empty-action";

export function buildArticlesMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.articlesPage.label,
    description: dict.articlesPage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/articles"),
  };
}

export async function ArticlesView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const posts = await getContentRepository(locale).getPostsByKind("article");
  const byMonth = new Map<string, typeof posts>();
  for (const post of posts) {
    const key = post.date.slice(0, 7);
    const list = byMonth.get(key) ?? [];
    list.push(post);
    byMonth.set(key, list);
  }

  return (
    <div className="container-page py-14 md:py-16">
      <SectionLabel>{dict.articlesPage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">
        {dict.articlesPage.title}
      </h1>
      <p className="meta-mono mt-2">{dict.articlesPage.postsCount(posts.length)}</p>

      {posts.length === 0 ? (
        <EmptyState
          title={dict.empty.title}
          description={dict.empty.description}
          action={localeEmptyAction(locale, dict, "/articles")}
        />
      ) : (
        <div className="mt-10 max-w-3xl">
          {[...byMonth.entries()].map(([month, monthPosts]) => (
            <section key={month} className="mb-8">
              <h2 className="meta-mono mb-1 uppercase">{month}</h2>
              <div className="divide-y">
                {monthPosts.map((post) => (
                  <ArticleRow key={post.slug} post={post} locale={locale} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
