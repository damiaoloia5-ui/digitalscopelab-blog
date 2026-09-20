import Link from "next/link";
import type { Metadata } from "next";

import { EmptyState } from "@/components/common/empty-state";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath, ogLocale, uiAlternates } from "@/lib/i18n/routing";

import { localeEmptyAction } from "./locale-empty-action";
import { PaginationNav, paginate } from "./pagination";

export function buildDevlogsMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.devlogsPage.label,
    description: dict.devlogsPage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/devlogs"),
  };
}

export async function DevlogsView({
  locale,
  page = 1,
}: {
  locale: Locale;
  page?: number;
}) {
  const dict = getDictionary(locale);
  const repo = getContentRepository(locale);
  const [allDevlogs, projects] = await Promise.all([
    repo.getPostsByKind("devlog"),
    repo.getProjects(),
  ]);
  const { slice: devlogs, page: current, totalPages } = paginate(allDevlogs, page);
  const grouped = projects.filter((p) =>
    devlogs.some((d) => d.projectSlug === p.slug),
  );

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>{dict.devlogsPage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{dict.devlogsPage.title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
        {dict.devlogsPage.intro}
      </p>

      {devlogs.length === 0 ? (
        <EmptyState
          title={dict.empty.title}
          description={dict.empty.description}
          action={localeEmptyAction(locale, dict, "/devlogs")}
        />
      ) : (
        grouped.map((project) => (
          <section key={project.slug} className="mt-12">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-semibold tracking-tight">
                <Link
                  href={localePath(locale, `/projects/${project.slug}`)}
                  className="transition-colors hover:text-accent"
                >
                  {project.name}
                </Link>
              </h2>
              <p className="meta-mono !text-success">{project.status}</p>
            </div>
            <ol className="mt-4 divide-y border-l-2 border-border-strong pl-6">
              {devlogs
                .filter((d) => d.projectSlug === project.slug)
                .map((log) => (
                  <li key={log.slug} className="relative py-4">
                    <span
                      aria-hidden
                      className="absolute top-[1.65rem] -left-[1.72rem] size-2.5 rounded-full border-2 border-background bg-accent"
                    />
                    <Link
                      href={localePath(locale, `/devlogs/${log.slug}`)}
                      className="group -mx-2 block rounded-md px-2 py-1 transition-colors hover:bg-accent-subtle"
                    >
                      <p className="font-medium transition-colors group-hover:text-accent">
                        {log.title}
                      </p>
                      <p className="meta-mono mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {log.version && (
                          <span className="rounded-sm border border-border-strong px-1.5 py-px !text-accent">
                            {log.version}
                          </span>
                        )}
                        {log.milestone && <span>{log.milestone}</span>}
                        {log.milestone && <span aria-hidden>·</span>}
                        <span>{log.date}</span>
                      </p>
                    </Link>
                  </li>
                ))}
            </ol>
          </section>
        ))
      )}

      <PaginationNav
        page={current}
        totalPages={totalPages}
        basePath="/devlogs"
        locale={locale}
        dict={dict}
      />
    </div>
  );
}
