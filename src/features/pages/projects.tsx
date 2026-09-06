import Link from "next/link";
import type { Metadata } from "next";

import { EmptyState } from "@/components/common/empty-state";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath, ogLocale, uiAlternates } from "@/lib/i18n/routing";
import type { ProjectSummary } from "@/types/content";

import { localeEmptyAction } from "./locale-empty-action";

export function buildProjectsMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.projectsPage.label,
    description: dict.projectsPage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/projects"),
  };
}

export async function ProjectsView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const projects = await getContentRepository(locale).getProjects();

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>{dict.projectsPage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{dict.projectsPage.title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
        {dict.projectsPage.intro}
      </p>

      {projects.length === 0 ? (
        <EmptyState
          title={dict.empty.title}
          description={dict.empty.description}
          action={localeEmptyAction(locale, dict, "/projects")}
        />
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  locale,
}: {
  project: ProjectSummary;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  return (
    <Link
      href={localePath(locale, `/projects/${project.slug}`)}
      className="group rounded-lg border bg-surface p-5 transition-colors hover:border-border-strong"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold tracking-tight group-hover:text-accent">
          {project.name}
        </h2>
        <span className="meta-mono shrink-0 !text-success">
          {dict.projectsPage.status[project.status]}
        </span>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
        {project.tagline}
      </p>
      {project.devlogCount > 0 && (
        <p className="meta-mono mt-3.5">
          {dict.projectsPage.devlogCount(project.devlogCount)}
          {project.latestDevlogDate &&
            ` · ${dict.projectsPage.latestPrefix} ${project.latestDevlogDate}`}
        </p>
      )}
    </Link>
  );
}
