import { Suspense } from "react";
import type { Metadata } from "next";

import { SectionLabel } from "@/components/common/section-label";
import { SearchResults } from "@/features/search/search-results";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { ogLocale, uiAlternates } from "@/lib/i18n/routing";

export function buildSearchMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.searchPage.label,
    description: dict.searchPage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/search"),
    robots: { index: false },
  };
}

export function SearchView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <div className="container-page py-14 md:py-16">
      <SectionLabel>{dict.searchPage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{dict.searchPage.title}</h1>

      <Suspense fallback={null}>
        <SearchResults locale={locale} />
      </Suspense>
    </div>
  );
}
