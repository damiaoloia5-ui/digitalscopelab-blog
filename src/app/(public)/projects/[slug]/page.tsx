import { ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = await getContentRepository().getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getContentRepository().getProjectBySlug(slug);
  if (!project) return {};
  return {
    title: project.name,
    description: project.tagline,
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getContentRepository().getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>Project</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{project.name}</h1>
      <p className="mt-3 text-lg leading-relaxed text-text-secondary">
        {project.tagline}
      </p>

      <p className="meta-mono mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="!text-success">{project.status}</span>
        {project.startedAt && <span>始于 {project.startedAt}</span>}
        <span>{project.devlogCount} devlogs</span>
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
        <SectionLabel>Devlog Timeline</SectionLabel>
        {project.devlogs.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">尚未发布开发日志。</p>
        ) : (
          <ol className="mt-4 divide-y border-t">
            {project.devlogs.map((log) => (
              <li key={log.slug}>
                <Link
                  href={`/devlogs/${log.slug}`}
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
