import type { Metadata } from "next";

import { AuthorCard } from "@/components/article/author-card";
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

/** About（Phase 6.3.3 深化）：定位段落 → 写作方向 → 更新方式 → 作者 → 联系 */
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

      <section aria-labelledby="about-directions" className="mt-12">
        <h2 id="about-directions" className="meta-mono uppercase after:h-px">
          {dict.aboutPage.directionTitle}
        </h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {dict.aboutPage.directions.map((direction) => (
            <li key={direction.label} className="rounded-lg border p-4">
              <p className="text-sm font-semibold">{direction.label}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                {direction.desc}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-cadence" className="mt-12">
        <h2 id="about-cadence" className="meta-mono uppercase">
          {dict.aboutPage.cadenceTitle}
        </h2>
        <ul className="prose-article mt-5 list-disc space-y-2 pl-5">
          {dict.aboutPage.cadence.map((line) => (
            <li key={line.slice(0, 24)}>{line}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-author" className="mt-12">
        <h2 id="about-author" className="meta-mono uppercase">
          {dict.authorCard.label}
        </h2>
        <div className="mt-5">
          <AuthorCard locale={locale} dict={dict} />
        </div>
      </section>

      <section aria-labelledby="about-contact" className="mt-12">
        <h2 id="about-contact" className="meta-mono uppercase">
          {dict.aboutPage.contactTitle}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-text-secondary">
          {dict.aboutPage.contactPending}
        </p>
        <p className="meta-mono mt-4">
          <a
            href={siteConfig.author.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            {siteConfig.author.github.replace(/^https?:\/\//, "")} ↗
          </a>
        </p>
      </section>
    </div>
  );
}
