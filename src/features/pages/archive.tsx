import Link from "next/link";
import type { Metadata } from "next";

import { EmptyState } from "@/components/common/empty-state";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath, ogLocale, uiAlternates } from "@/lib/i18n/routing";
import { postHref } from "@/types/content";

import { localeEmptyAction } from "./locale-empty-action";

export function buildArchiveMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.archivePage.label,
    description: dict.archivePage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/archive"),
  };
}

export async function ArchiveView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const archive = await getContentRepository(locale).getArchive();
  const total = archive.reduce((n, y) => n + y.count, 0);

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>{dict.archivePage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{dict.archivePage.title}</h1>
      <p className="meta-mono mt-2">
        {dict.archivePage.postsCount(total)} ·{" "}
        {archive.map((y) => y.year).join(" / ")}
      </p>

      {archive.length === 0 ? (
        <EmptyState
          title={dict.empty.title}
          description={dict.empty.description}
          action={localeEmptyAction(locale, dict, "/archive")}
        />
      ) : (
        <>
          {/* 年份跳转（Phase 6.3.5）：多年归档的纵向快速定位 */}
          {archive.length > 1 && (
            <nav
              aria-label={dict.archivePage.yearsNavAria}
              className="mt-6 flex flex-wrap gap-2"
            >
              {archive.map((year) => (
                <a
                  key={year.year}
                  href={`#year-${year.year}`}
                  className="rounded-md border px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
                >
                  {year.year} · {year.count}
                </a>
              ))}
            </nav>
          )}

          <div className="mt-10 space-y-10">
            {archive.map((year) => (
              <section
                key={year.year}
                id={`year-${year.year}`}
                aria-label={dict.archivePage.yearAria(year.year)}
                className="scroll-mt-24"
              >
                <h2 className="flex items-baseline gap-3">
                  <span className="text-2xl font-bold tracking-tight">{year.year}</span>
                  <span className="meta-mono">{year.count}</span>
                </h2>
                <div className="mt-4 space-y-6">
                  {year.months.map((month) => (
                    <div key={month.month}>
                      <h3 className="meta-mono uppercase">{month.month}</h3>
                      <ul className="mt-1 divide-y">
                        {month.posts.map((post) => (
                          <li key={post.slug}>
                            <Link
                              href={localePath(locale, postHref(post))}
                              className="-mx-3 flex items-baseline gap-3 rounded-sm px-3 py-2 transition-colors hover:bg-accent-subtle"
                            >
                              <span className="meta-mono shrink-0">
                                {post.date.slice(5).replace("-", ".")}
                              </span>
                              <span className="min-w-0 flex-1 truncate text-sm font-medium">
                                {post.title}
                              </span>
                              <span className="meta-mono shrink-0">
                                {post.category.name} · {post.readingMinutes} min
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
