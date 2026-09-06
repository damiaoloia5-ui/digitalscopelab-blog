import { ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import {
  contentAlternates,
  localePath,
  ogLocale,
  otherLocale,
} from "@/lib/i18n/routing";

export async function buildProjectDetailMetadata(
  locale: Locale,
  slug: string,
): Promise<Metadata> {
  const project = await getContentRepository(locale).getProjectBySlug(slug);
  if (!project) return {};

  const path = localePath(locale, `/projects/${project.slug}`);
  const counterpart = await getContentRepository(otherLocale(locale)).getProjectBySlug(slug);
  return {
    title: project.name,
    description: project.tagline,
    openGraph: { locale: ogLocale(locale) },
    alternates: contentAlternates(locale, path, counterpart !== null),
  };
}

export async function ProjectDetailView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const dict = getDictionary(locale);
  const project = await getContentRepository(locale).getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>{dict.projectDetail.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{project.name}</h1>
      <p className="mt-3 text-lg leading-relaxed text-text-secondary">
        {project.tagline}
      </p>

      <p className="meta-mono mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="!text-success">{project.status}</span>
        {project.startedAt && <span>{dict.projectDetail.startedAt(project.startedAt)}</span>}
        <span>{dict.projectDetail.devlogCount(project.devlogCount)}</span>
        {project.repoUrl && (
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:!text-foreground"
          >
            Repository <ExternalLink className="size-3" />
          </a>
        )}
      </p>

      {project.description && (
        <div className="prose-article mt-8">
          <p>{project.description}</p>
        </div>
      )}

      <section className="mt-12">
        <SectionLabel>{dict.projectDetail.devlogTimeline}</SectionLabel>
        {project.devlogs.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            {dict.projectDetail.noDevlogs}
          </p>
        ) : (
          <ol className="mt-4 divide-y border-t">
            {project.devlogs.map((log) => (
              <li key={log.slug}>
                <Link
                  href={localePath(locale, `/devlogs/${log.slug}`)}
                  className="-mx-4 flex items-baseline justify-between gap-4 rounded-md px-4 py-4 transition-colors hover:bg-accent-subtle"
                >
                  <span className="min-w-0">
                    <span className="block font-medium">{log.title}</span>
                    <span className="meta-mono mt-1 block">
                      {log.version && <span className="!text-accent">{log.version} · </span>}
                      {log.date}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="size-4 shrink-0 self-center text-muted-foreground"
                  />
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
