import type { Metadata } from "next";

import { SectionLabel } from "@/components/common/section-label";
import { siteConfig } from "@/lib/config";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { ogLocale, uiAlternates } from "@/lib/i18n/routing";

export function buildAboutMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.aboutPage.label,
    description: dict.aboutPage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/about"),
  };
}

export function AboutView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);

  return (
    <div className="container-page max-w-2xl py-14 md:py-16">
      <SectionLabel>{dict.aboutPage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{dict.aboutPage.title}</h1>

      <div className="prose-article mt-8">
        {dict.aboutPage.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
      </div>

      <p className="meta-mono mt-10">
        <a href={`mailto:${siteConfig.author.email}`} className="hover:text-foreground">
          {siteConfig.author.email}
        </a>
        {" / "}
        <a
          href={siteConfig.author.github}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground"
        >
          GitHub ↗
        </a>
      </p>
    </div>
  );
}
