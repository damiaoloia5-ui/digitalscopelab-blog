import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

import { EmptyState } from "@/components/common/empty-state";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath, ogLocale, uiAlternates } from "@/lib/i18n/routing";

import { localeEmptyAction } from "./locale-empty-action";

export function buildSeriesListMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.seriesPage.label,
    description: dict.seriesPage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/series"),
  };
}

export async function SeriesView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const series = await getContentRepository(locale).getSeries();

  return (
    <div className="container-page py-14 md:py-16">
      <SectionLabel>{dict.seriesPage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{dict.seriesPage.title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
        {dict.seriesPage.intro}
      </p>

      {series.length === 0 ? (
        <EmptyState
          title={dict.empty.title}
          description={dict.empty.description}
          action={localeEmptyAction(locale, dict, "/series")}
        />
      ) : (
        <div className="mt-10 grid max-w-4xl gap-5 sm:grid-cols-2">
          {series.map((s) => {
            const percent = Math.round((s.publishedCount / s.totalCount) * 100);
            return (
              <Link
                key={s.slug}
                href={localePath(locale, `/series/${s.slug}`)}
                className="group rounded-lg border bg-surface p-5 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <h2 className="font-semibold tracking-tight group-hover:text-accent">
                  {s.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                  {s.description}
                </p>
                <div
                  className="mt-4 h-1 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-valuenow={s.publishedCount}
                  aria-valuemin={0}
                  aria-valuemax={s.totalCount}
                  aria-label={dict.seriesPage.seriesProgressAria(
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
                <p className="meta-mono mt-2 flex items-center justify-between">
                  <span>
                    {dict.seriesPage.seriesPublished(s.publishedCount, s.totalCount)}
                  </span>
                  <span className="inline-flex items-center gap-1 group-hover:!text-foreground">
                    {dict.seriesPage.readLink} <ArrowRight className="size-3" />
                  </span>
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
