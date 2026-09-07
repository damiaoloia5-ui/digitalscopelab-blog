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
  const series = await getContentRepository(locale).getSeriesBySlug(slug);
  if (!series) notFound();

  const percent = Math.round((series.publishedCount / series.totalCount) * 100);
  const firstPublished = series.items.find((i) => i.published && i.post);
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

      <div className="mt-6 flex items-center gap-4">
        <div
          className="h-1 max-w-xs flex-1 overflow-hidden rounded-full bg-muted"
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
    </div>
  );
}
