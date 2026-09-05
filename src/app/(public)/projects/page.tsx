
import Link from "next/link";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description: "正在构建的项目。",
  alternates: { canonical: "/projects" },
};

const STATUS_LABEL = {
  ACTIVE: "进行中",
  PAUSED: "暂停",
  COMPLETED: "已完成",
} as const;

export default async function ProjectsPage() {
  const projects = await getContentRepository().getProjects();

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>Projects</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">项目</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
        Currently building——每个项目都有对应的 Devlog 时间线。
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {projects.map((project) => (
          <Link
            key={project.slug}
            href={`/projects/${project.slug}`}
            className="group rounded-lg border bg-surface p-5 transition-colors hover:border-border-strong"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-semibold tracking-tight group-hover:text-accent">
                {project.name}
              </h2>
              <span className="meta-mono shrink-0 !text-success">
                {STATUS_LABEL[project.status]}
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
              {project.tagline}
            </p>
            {project.devlogCount > 0 && (
              <p className="meta-mono mt-3.5">
                {project.devlogCount} devlogs
                {project.latestDevlogDate && ` · 最近 ${project.latestDevlogDate}`}
              </p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
