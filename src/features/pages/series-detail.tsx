import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { siteConfig } from "@/lib/config";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import {
  contentAlternates,
  localePath,
  ogLocale,
  otherLocale,
} from "@/lib/i18n/routing";
import { breadcrumbJsonLd, jsonLdScript, seriesJsonLd } from "@/lib/seo/json-ld";

export async function buildSeriesDetailMetadata(
  locale: Locale,
  slug: string,
): Promise<Metadata> {
  const dict = getDictionary(locale);
  const series = await getContentRepository(locale).getSeriesBySlug(slug);
  if (!series) return {};

  const path = localePath(locale, `/series/${series.slug}`);
  const counterpart = await getContentRepository(otherLocale(locale)).getSeriesBySlug(slug);
  return {
    title: `${series.title}${dict.seriesDetail.titleSuffix}`,
    description: series.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: contentAlternates(locale, path, counterpart !== null),
  };
}

export async function SeriesDetailView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const dict = getDictionary(locale);
  const repo = getContentRepository(locale);
  const series = await repo.getSeriesBySlug(slug);
  if (!series) notFound();

  const allSeries = await repo.getSeries();
  // 跨系列推荐（Phase 6.3.5）：读完本系列的下一步——最新优先，取两个
  const otherSeries = allSeries.filter((s) => s.slug !== series.slug).slice(0, 2);

  const percent = Math.round((series.publishedCount / series.totalCount) * 100);
  const firstPublished = series.items.find((i) => i.published && i.post);
  /** B6：累计阅读 = 已发布章节 readingMinutes 真实聚合 */
  const totalReading = series.items.reduce(
    (sum, item) => sum + (item.published && item.post ? item.post.readingMinutes : 0),
    0,
  );
  const pathPrefix = locale === "en-US" ? "/en" : "";

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(seriesJsonLd(series, pathPrefix))}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(
          breadcrumbJsonLd([
            { name: dict.seriesDetail.crumbHome, href: localePath(locale, "/") },
            { name: dict.seriesDetail.crumbSeries, href: localePath(locale, "/series") },
            {
              name: series.title,
              href: `${siteConfig.url}${localePath(locale, `/series/${series.slug}`)}`,
            },
          ])
        )}
      />

      <SectionLabel>{dict.seriesDetail.partsLabel(series.totalCount)}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance md:text-4xl">
        {series.title}
      </h1>
      <p className="mt-4 leading-relaxed text-text-secondary">{series.description}</p>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div
          className="h-1 min-w-24 max-w-xs flex-1 basis-32 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={series.publishedCount}
          aria-valuemin={0}
          aria-valuemax={series.totalCount}
          aria-label={dict.seriesDetail.progressAria(
            series.publishedCount,
            series.totalCount
          )}
        >
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="meta-mono shrink-0">
          {dict.seriesDetail.published(series.publishedCount, series.totalCount)}
        </p>
        <p className="meta-mono shrink-0 !text-muted-foreground">
          {dict.seriesDetail.lastUpdatedLabel} {series.latestDate}
        </p>
        <p className="meta-mono shrink-0 !text-muted-foreground">
          {dict.seriesDetail.totalReadingLabel} {totalReading} min
        </p>
        {firstPublished?.post && (
          <Link
            href={localePath(locale, `/articles/${firstPublished.post.slug}`)}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent-hover"
          >
            {series.publishedCount === 1
              ? dict.seriesDetail.startReading
              : dict.seriesDetail.restart}{" "}
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>

      <ol className="mt-10 divide-y border-t">
        {series.items.map((item) => (
          <li key={item.order}>
            {item.published && item.post ? (
              <Link
                href={localePath(locale, `/articles/${item.post.slug}`)}
                className="-mx-4 flex items-baseline gap-4 rounded-md px-4 py-4 transition-colors hover:bg-accent-subtle"
              >
                <span className="meta-mono w-8 shrink-0 !text-accent">
                  {String(item.order).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{item.post.title}</span>
                  <span className="meta-mono mt-1 flex flex-wrap items-center gap-x-2">
                    <span className="!text-success">{dict.seriesDetail.chapterPublished}</span>
                    <span aria-hidden>·</span>
                    <span>{item.post.date}</span>
                    <span aria-hidden>·</span>
                    <span>{item.post.readingMinutes} min</span>
                  </span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 self-center text-muted-foreground"
                />
              </Link>
            ) : (
              <div className="-mx-4 flex items-baseline gap-4 px-4 py-4">
                <span className="meta-mono w-8 shrink-0 !text-muted-foreground">
                  {String(item.order).padStart(2, "0")}
                </span>
                <span className="meta-mono inline-flex items-center gap-2 !text-muted-foreground">
                  <span
                    aria-hidden
                    className="inline-block size-1.5 rounded-full border border-dashed border-muted-foreground"
                  />
                  {dict.seriesDetail.comingSoon}
                </span>
              </div>
            )}
          </li>
        ))}
      </ol>

      {series.publishedCount === series.totalCount && (
        <p className="meta-mono mt-8 flex items-center gap-2 !text-success">
          <Check className="size-4" /> {dict.seriesDetail.completed}
        </p>
      )}

      {otherSeries.length > 0 && (
        <section aria-label={dict.seriesDetail.nextSeriesLabel} className="mt-14 border-t pt-8">
          <h2 className="meta-mono uppercase">{dict.seriesDetail.nextSeriesLabel}</h2>
          <div className="mt-3 border-t">
            {otherSeries.map((other) => (
              <Link
                key={other.slug}
                href={localePath(locale, `/series/${other.slug}`)}
                className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b py-3.5 transition-colors hover:bg-accent-subtle"
              >
                <span className="font-semibold leading-snug group-hover:text-accent">
                  {other.title}
                </span>
                <span className="meta-mono !text-muted-foreground">
                  {dict.seriesPage.seriesPublished(other.publishedCount, other.totalCount)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
