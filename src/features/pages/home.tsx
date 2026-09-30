import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

import { Badge } from "@/components/common/badge";
import { Crosshair } from "@/components/common/crosshair";
import { EmptyState } from "@/components/common/empty-state";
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
  const [
    featured,
    latest,
    series,
    devlogs,
    notes,
    articles,
    categories,
    tags,
    projects,
  ] = await Promise.all([
    repo.getFeaturedPosts(3),
    repo.getLatestPosts(7),
    repo.getSeries(),
    repo.getPostsByKind("devlog"),
    repo.getPostsByKind("note"),
    repo.getPostsByKind("article"),
    repo.getCategories(),
    repo.getTags(),
    repo.getProjects(),
  ]);

  /** B3：内容地图（真实计数；B4：出版时间线源 = 全 kind 按时间混排） */
  const kindHref = (kind: string) =>
    kind === "devlogs" || kind === "notes" || kind === "articles"
      ? localePath(locale, `/${kind}`)
      : localePath(locale, `/${kind}`);
  const seriesBySlug = new Map(series.map((item) => [item.slug, item]));
  const formatDay = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString(
      locale === "zh-CN" ? "zh-CN" : "en-US",
      { day: "2-digit", month: "short", timeZone: "UTC" },
    );

  const hasContent =
    featured.length > 0 ||
    latest.length > 0 ||
    series.length > 0 ||
    devlogs.length > 0 ||
    projects.length > 0;

  /**
   * 当前系列（Phase 6.6.2）：优先取「已发布且未完结」的系列中最近更新的一个；
   * 若全部完结则回退为最新系列。数据全部来自真实系列配置，绝不虚构进度。
   */
  const byLatest = [...series].sort((a, b) =>
    b.latestDate.localeCompare(a.latestDate),
  );
  const currentSeries =
    byLatest.find(
      (s) => s.publishedCount > 0 && s.publishedCount < s.totalCount,
    ) ??
    byLatest[0] ??
    null;
  const seriesInProgress = currentSeries
    ? currentSeries.publishedCount < currentSeries.totalCount
    : false;

  return (
    <div className="pb-24">
      {/* § Compact Hero —— 只占 30vh 以内，直接滚到内容 */}
      <section className="container-page relative pt-16 pb-14 md:pt-20 md:pb-16">
        {/* MOTION-01 常驻环境光晕：accent 柔光团 15s 漂浮（reduced-motion 降级） */}
        <div
          aria-hidden
          className="motion-drift pointer-events-none absolute -top-8 right-[8%] -z-10 h-56 w-56 rounded-full opacity-70 blur-2xl"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--accent) 16%, transparent) 0%, transparent 68%)",
          }}
        />
        <p className="meta-mono motion-load-up flex items-center gap-2 uppercase">
          <Crosshair />
          {dict.site.name}
        </p>
        <h1 className="motion-load mt-4 text-4xl font-bold tracking-tight text-balance md:text-5xl">
          {dict.home.heroTitle}
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-secondary">
          {dict.home.heroTagline}
        </p>
        {/* 当前系列（真实进度）——编辑连载条（Phase 6.6.3 去卡片化：
            左规线 + 内联进度线，不再是一张独立矩形卡）；Hero 搜索已移除，
            检索统一走 Header ⌘K */}
        {currentSeries && (
          <div
            className="mt-9 max-w-xl border-l-2 border-accent/70 pl-5"
            aria-labelledby="current-series-heading"
          >
            <p className="meta-mono flex flex-wrap items-center gap-2 uppercase">
              <span id="current-series-heading" className="!text-accent">
                {dict.home.currentSeriesLabel}
              </span>
              <span aria-hidden>·</span>
              <span
                className={
                  seriesInProgress ? "!text-success" : "!text-text-secondary"
                }
              >
                {seriesInProgress
                  ? dict.home.currentSeriesInProgress
                  : dict.home.currentSeriesLatest}
              </span>
            </p>
            <Link
              href={localePath(locale, `/series/${currentSeries.slug}`)}
              className="group mt-2 block"
            >
              <h2 className="text-lg font-semibold leading-snug tracking-tight text-balance group-hover:text-accent">
                {currentSeries.title}
              </h2>
            </Link>
            <p className="mt-1 line-clamp-1 text-sm leading-relaxed text-text-secondary">
              {currentSeries.description}
            </p>
            {/* 内联进度线：细线 + 已发布计数 + 继续阅读（无完整矩形包裹） */}
            <div className="mt-3 flex items-center gap-3">
              <span className="meta-mono shrink-0">
                {dict.home.seriesPublished(
                  currentSeries.publishedCount,
                  currentSeries.totalCount,
                )}
              </span>
              <span
                className="relative h-px min-w-8 flex-1 bg-border"
                role="progressbar"
                aria-valuenow={currentSeries.publishedCount}
                aria-valuemin={0}
                aria-valuemax={currentSeries.totalCount}
                aria-label={dict.home.seriesProgressAria(
                  currentSeries.title,
                  currentSeries.publishedCount,
                  currentSeries.totalCount,
                )}
              >
                <span
                  className="absolute inset-y-0 left-0 bg-accent"
                  style={{
                    width: `${Math.round((currentSeries.publishedCount / currentSeries.totalCount) * 100)}%`,
                    minWidth: "2px",
                  }}
                />
              </span>
              <Link
                href={localePath(locale, `/series/${currentSeries.slug}`)}
                className="meta-mono shrink-0 hover:!text-foreground"
              >
                {dict.home.currentSeriesContinue} →
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* § 00 内容地图（B3）：inline editorial index，全部真实计数与真实链接 */}
      {(articles.length > 0 || notes.length > 0 || devlogs.length > 0) && (
        <nav
          aria-label={dict.home.contentMapLabel}
          className="container-page flex flex-wrap items-baseline gap-x-7 gap-y-2 border-y py-3"
        >
          <span className="meta-mono !text-accent">
            {dict.home.contentMapLabel}
          </span>
          {[
            {
              label: dict.nav.articles,
              count: articles.length,
              href: kindHref("articles"),
            },
            {
              label: dict.nav.notes,
              count: notes.length,
              href: kindHref("notes"),
            },
            {
              label: dict.nav.devlogs,
              count: devlogs.length,
              href: kindHref("devlogs"),
            },
            {
              label: dict.nav.series,
              count: series.length,
              href: localePath(locale, "/series"),
            },
            {
              label: dict.projectsPage.label,
              count: projects.length,
              href: localePath(locale, "/projects"),
            },
            {
              label: dict.nav.archive,
              count: undefined,
              href: localePath(locale, "/archive"),
            },
          ].map((entry) => (
            <Link
              key={entry.href}
              href={entry.href}
              className="meta-mono inline-flex items-baseline gap-1.5 hover:!text-foreground"
            >
              {entry.label}
              {entry.count !== undefined && (
                <span className="tabular-nums !text-muted-foreground">
                  {String(entry.count).padStart(2, "0")}
                </span>
              )}
              <span aria-hidden className="!text-muted-foreground">
                →
              </span>
            </Link>
          ))}
        </nav>
      )}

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
          <section
            className="container-page"
            aria-labelledby="featured-heading"
          >
            <SectionLabel index="01">
              <span id="featured-heading" className="sr-only">
                {dict.home.featuredSr}
              </span>
              {dict.home.featuredLabel}
            </SectionLabel>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 sm:gap-x-6 lg:gap-x-10">
              {featured.map((post, i) =>
                i === 0 ? (
                  <Link
                    key={post.slug}
                    href={localePath(locale, postHref(post))}
                    className="group border-t-2 border-border-strong pt-5 transition-colors duration-(--duration-fast) hover:border-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:col-span-2"
                  >
                    <p className="meta-mono flex flex-wrap items-center gap-2">
                      <span className="!text-accent">
                        {dict.home.featuredLabel}
                      </span>
                      <span aria-hidden>·</span>
                      <span className="!text-text-secondary">
                        {post.category.name}
                      </span>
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
                    className="group border-t border-border pt-4 transition-colors duration-(--duration-fast) hover:border-border-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <p className="meta-mono flex items-center gap-2">
                      <span className="!text-text-secondary">
                        {post.category.name}
                      </span>
                      <span aria-hidden>·</span>
                      <span>{post.date}</span>
                    </p>
                    <h2 className="mt-2.5 text-xl font-semibold leading-snug tracking-tight text-balance group-hover:text-accent">
                      {post.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
                      {post.description}
                    </p>
                    <p className="meta-mono mt-3.5 flex items-center justify-between">
                      <span>{post.readingMinutes} min</span>
                      <span className="group-hover:!text-accent">
                        {dict.home.readLink}
                      </span>
                    </p>
                  </Link>
                ),
              )}
            </div>
            <p className="mt-5">
              <Link
                href={localePath(locale, "/featured")}
                className="meta-mono hover:!text-foreground"
              >
                {dict.home.viewFeatured} →
              </Link>
            </p>
          </section>

          {/* § 02 出版时间线（B4）：全 kind 混排——日期 · 类型 · 标题 · 系列 · 标签 */}
          <section
            className="container-page pt-16"
            aria-labelledby="latest-heading"
          >
            <SectionLabel index="02">
              <span id="latest-heading" className="sr-only">
                {dict.home.latestSr}
              </span>
              {dict.home.timelineTitle}
            </SectionLabel>
            <ol className="mt-4 max-w-3xl border-t">
              {latest.map((post) => {
                const seriesInfo = post.seriesSlug
                  ? seriesBySlug.get(post.seriesSlug)
                  : undefined;
                const kindLabel =
                  post.kind === "devlog"
                    ? dict.home.kindDevlog
                    : post.kind === "note"
                      ? dict.home.kindNote
                      : dict.home.kindArticle;
                return (
                  <li
                    key={`${post.kind}-${post.slug}`}
                    className="border-b py-3.5"
                  >
                    <Link
                      href={localePath(locale, postHref(post))}
                      className="group flex flex-wrap items-baseline gap-x-3 gap-y-1"
                    >
                      <span className="meta-mono w-16 shrink-0 !text-muted-foreground">
                        {formatDay(post.date)}
                      </span>
                      <span className="meta-mono w-16 shrink-0 !text-accent">
                        {kindLabel}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium group-hover:text-accent">
                        {post.title}
                      </span>
                      <span className="meta-mono flex shrink-0 items-baseline gap-x-2 !text-muted-foreground">
                        {seriesInfo && <span>{seriesInfo.title}</span>}
                        {post.tags.slice(0, 2).map((tag) => (
                          <span key={tag.slug}>{tag.name}</span>
                        ))}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            <div className="mt-4 flex justify-end">
              <Link
                href={localePath(locale, "/archive")}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {dict.nav.archive}
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </section>

          {/* § 03 Series */}
          {series.length > 0 && (
            <section
              className="container-page pt-16"
              aria-labelledby="series-heading"
            >
              <SectionLabel index="03">
                <span id="series-heading" className="sr-only">
                  {dict.home.seriesSr}
                </span>
                {dict.home.seriesLabel}
              </SectionLabel>
              <div className="mt-8 grid max-w-4xl gap-5 sm:grid-cols-2">
                {series.map((s) => {
                  const percent = Math.round(
                    (s.publishedCount / s.totalCount) * 100,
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
                          s.totalCount,
                        )}
                      >
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <p className="meta-mono mt-2">
                        {dict.home.seriesPublished(
                          s.publishedCount,
                          s.totalCount,
                        )}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* § 04 Topics */}
          {(categories.length > 0 || tags.length > 0) && (
            <section
              className="container-page pt-16"
              aria-labelledby="topics-heading"
            >
              <SectionLabel index="04">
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
                    <span className="!text-muted-foreground">
                      {topic.count}
                    </span>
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

          {/* § 05 Currently Building */}
          {projects.length > 0 && (
            <section
              className="container-page pt-16"
              aria-labelledby="building-heading"
            >
              <SectionLabel index="05">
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
                    <span className="text-sm text-text-secondary">
                      {project.tagline}
                    </span>
                    <span className="meta-mono !text-success">
                      {project.status}
                    </span>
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
