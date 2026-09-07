import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

import { ArticleRow } from "@/components/article/article-row";
import { Badge } from "@/components/common/badge";
import { Crosshair } from "@/components/common/crosshair";
import { EmptyState } from "@/components/common/empty-state";
import { SearchTrigger } from "@/components/common/search-trigger";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath, ogLocale, uiAlternates } from "@/lib/i18n/routing";
import { postHref } from "@/types/content";

import { localeEmptyAction } from "./locale-empty-action";

export function buildHomeMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: { absolute: dict.site.title },
    description: dict.site.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/"),
  };
}

export async function HomeView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const repo = getContentRepository(locale);
  const [featured, latest, series, devlogs, categories, tags, projects] =
    await Promise.all([
      repo.getFeaturedPosts(3),
      repo.getLatestPosts(5),
      repo.getSeries(),
      repo.getPostsByKind("devlog"),
      repo.getCategories(),
      repo.getTags(),
      repo.getProjects(),
    ]);

  const hasContent =
    featured.length > 0 ||
    latest.length > 0 ||
    series.length > 0 ||
    devlogs.length > 0 ||
    projects.length > 0;

  return (
    <div className="pb-24">
      {/* § Compact Hero —— 只占 30vh 以内，直接滚到内容 */}
      <section className="container-page pt-16 pb-14 md:pt-20 md:pb-16">
        <p className="meta-mono flex items-center gap-2 uppercase">
          <Crosshair />
          {dict.site.name}
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-balance md:text-5xl">
          {dict.home.heroTitle}
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-secondary">
          {dict.home.heroTagline}
        </p>
        <div className="mt-9">
          <SearchTrigger
            variant="hero"
            ariaLabel={dict.header.searchLabel}
            label={dict.header.searchPlaceholder}
          />
        </div>
      </section>

      {!hasContent ? (
        // en-US：无任何内容时的词典化空态 + 中文树回链（不做机器假翻译）
        <section className="container-page">
          <EmptyState
            title={dict.empty.title}
            description={dict.empty.description}
            action={localeEmptyAction(locale, dict, "/")}
          />
        </section>
      ) : (
        <>
          {/* § 01 Featured */}
          <section className="container-page" aria-labelledby="featured-heading">
            <SectionLabel index="01">
              <span id="featured-heading" className="sr-only">
                {dict.home.featuredSr}
              </span>
              {dict.home.featuredLabel}
            </SectionLabel>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {featured.map((post, i) =>
                i === 0 ? (
                  <Link
                    key={post.slug}
                    href={localePath(locale, postHref(post))}
                    className="group rounded-lg border bg-surface p-6 transition-colors duration-(--duration-fast) hover:border-border-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:col-span-2 md:p-7"
                  >
                      <p className="meta-mono flex flex-wrap items-center gap-2">
                      <span className="!text-accent">{dict.home.featuredLabel}</span>
                      <span aria-hidden>·</span>
                      <span className="!text-text-secondary">{post.category.name}</span>
                      <span aria-hidden>·</span>
                      <span>{post.date}</span>
                      <span aria-hidden>·</span>
                      <span>{post.readingMinutes} min</span>
                    </p>
                    <h2 className="mt-3 text-2xl leading-snug font-bold tracking-tight text-balance group-hover:text-accent md:text-[1.7rem]">
                      {post.title}
                    </h2>
                    <p className="mt-2.5 max-w-2xl line-clamp-2 text-[0.95rem] leading-relaxed text-text-secondary">
                      {post.description}
                    </p>
                  </Link>
                ) : (
                  <Link
                    key={post.slug}
                    href={localePath(locale, postHref(post))}
                    className="group rounded-lg border bg-surface p-5 transition-colors duration-(--duration-fast) hover:border-border-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <p className="meta-mono flex items-center gap-2">
                      <span className="!text-text-secondary">{post.category.name}</span>
                      <span aria-hidden>·</span>
                      <span>{post.date}</span>
                    </p>
                    <h2 className="mt-2.5 text-xl font-semibold leading-snug tracking-tight group-hover:text-accent">
                      {post.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
                      {post.description}
                    </p>
                    <p className="meta-mono mt-3.5 flex items-center justify-between">
                      <span>{post.readingMinutes} min</span>
                      <span>{dict.home.readLink}</span>
                    </p>
                  </Link>
                )
              )}
            </div>
          </section>

          {/* § 02 Latest */}
          <section className="container-page pt-16" aria-labelledby="latest-heading">
            <SectionLabel index="02">
              <span id="latest-heading" className="sr-only">
                {dict.home.latestSr}
              </span>
              {dict.home.latestLabel}
            </SectionLabel>
            <div className="mt-2 max-w-3xl divide-y">
              {latest.map((post) => (
                <ArticleRow key={post.slug} post={post} locale={locale} />
              ))}
            </div>
            <div className="mt-4 flex justify-end">
              <Link
                href={localePath(locale, "/articles")}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {dict.home.allArticles}
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </section>

          {/* § 03 Series */}
          {series.length > 0 && (
            <section className="container-page pt-16" aria-labelledby="series-heading">
              <SectionLabel index="03">
                <span id="series-heading" className="sr-only">
                  {dict.home.seriesSr}
                </span>
                {dict.home.seriesLabel}
              </SectionLabel>
              <div className="mt-8 grid max-w-4xl gap-5 sm:grid-cols-2">
                {series.map((s) => {
                  const percent = Math.round(
                    (s.publishedCount / s.totalCount) * 100
                  );
                  return (
                    <Link
                      key={s.slug}
                      href={localePath(locale, `/series/${s.slug}`)}
                      className="group rounded-lg border bg-surface p-5 transition-colors hover:border-border-strong"
                    >
                      <h3 className="font-semibold tracking-tight group-hover:text-accent">
                        {s.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                        {s.description}
                      </p>
                      <div
                        className="mt-4 h-1 overflow-hidden rounded-full bg-muted"
                        role="progressbar"
                        aria-valuenow={s.publishedCount}
                        aria-valuemin={0}
                        aria-valuemax={s.totalCount}
                        aria-label={dict.home.seriesProgressAria(
                          s.title,
                          s.publishedCount,
                          s.totalCount
                        )}
                      >
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <p className="meta-mono mt-2">
                        {dict.home.seriesPublished(s.publishedCount, s.totalCount)}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* § 04 Devlogs */}
          {devlogs.length > 0 && (
            <section className="container-page pt-16" aria-labelledby="devlogs-heading">
              <SectionLabel index="04">
                <span id="devlogs-heading" className="sr-only">
                  {dict.home.devlogsSr}
                </span>
                {dict.home.devlogsLabel}
              </SectionLabel>
              <ul className="mt-4 max-w-3xl divide-y">
                {devlogs.slice(0, 4).map((log) => (
                  <li key={log.slug} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3.5">
                    <span className="meta-mono !text-accent">
                      #{log.title.split("·")[0].replace(/[^#\d]/g, "").trim()}
                    </span>
                    <Link
                      href={localePath(locale, `/devlogs/${log.slug}`)}
                      className="text-sm font-medium transition-colors hover:text-accent"
                    >
                      {log.title}
                    </Link>
                    <span className="meta-mono">
                      {log.version} · {log.date}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* § 05 Topics */}
          {(categories.length > 0 || tags.length > 0) && (
            <section className="container-page pt-16" aria-labelledby="topics-heading">
              <SectionLabel index="05">
                <span id="topics-heading" className="sr-only">
                  {dict.home.topicsSr}
                </span>
                {dict.home.topicsLabel}
              </SectionLabel>
              <div className="mt-6 flex max-w-3xl flex-wrap gap-2.5">
                {categories.map((topic) => (
                  <Badge
                    key={topic.slug}
                    href={localePath(locale, `/categories/${topic.slug}`)}
                    className="px-3.5 py-1.5"
                  >
                    {topic.name}
                    <span className="!text-muted-foreground">{topic.count}</span>
                  </Badge>
                ))}
                {tags.slice(0, 8).map((tag) => (
                  <Badge
                    key={tag.slug}
                    href={localePath(locale, `/tags/${tag.slug}`)}
                    className="px-3.5 py-1.5"
                  >
                    {tag.name}
                  </Badge>
                ))}
              </div>
            </section>
          )}

          {/* § 06 Currently Building */}
          {projects.length > 0 && (
            <section className="container-page pt-16" aria-labelledby="building-heading">
              <SectionLabel index="06">
                <span id="building-heading" className="sr-only">
                  {dict.home.buildingSr}
                </span>
                {dict.home.buildingLabel}
              </SectionLabel>
              <ul className="mt-4 max-w-3xl divide-y">
                {projects.map((project) => (
                  <li
                    key={project.slug}
                    className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3.5"
                  >
                    <Link
                      href={localePath(locale, `/projects/${project.slug}`)}
                      className="font-medium transition-colors hover:text-accent"
                    >
                      {project.name}
                    </Link>
                    <span className="text-sm text-text-secondary">{project.tagline}</span>
                    <span className="meta-mono !text-success">{project.status}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
