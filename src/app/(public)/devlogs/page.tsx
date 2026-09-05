import Link from "next/link";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Devlogs",
  description: "项目开发日志：按项目分组的时间线。",
  alternates: { canonical: "/devlogs" },
};

export default async function DevlogsPage() {
  const [devlogs, projects] = await Promise.all([
    getContentRepository().getPostsByKind("devlog"),
    getContentRepository().getProjects(),
  ]);

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>Devlogs</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">开发日志</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
        记录每个项目的构建过程：做了什么、为什么、下一步。
      </p>

      {projects
        .filter((p) => devlogs.some((d) => d.projectSlug === p.slug))
        .map((project) => (
          <section key={project.slug} className="mt-12">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-semibold tracking-tight">
                <Link
                  href={`/projects/${project.slug}`}
                  className="transition-colors hover:text-accent"
                >
                  {project.name}
                </Link>
              </h2>
              <p className="meta-mono !text-success">{project.status}</p>
            </div>
            <ol className="mt-4 divide-y border-l-2 border-border pl-5">
              {devlogs
                .filter((d) => d.projectSlug === project.slug)
                .map((log) => (
                  <li key={log.slug} className="relative py-4">
                    <span
                      aria-hidden
                      className="absolute top-6.5 -left-[27px] size-2.5 rounded-full border-2 border-background bg-accent"
                    />
                    <Link
                      href={`/devlogs/${log.slug}`}
                      className="group -mx-2 block rounded-md px-2 py-1 transition-colors hover:bg-accent-subtle"
                    >
                      <p className="font-medium transition-colors group-hover:text-accent">
                        {log.title}
                      </p>
                      <p className="meta-mono mt-1 flex flex-wrap gap-x-2">
                        {log.version && <span className="!text-accent">{log.version}</span>}
                        {log.milestone && <span>{log.milestone}</span>}
                        <span>{log.date}</span>
                      </p>
                    </Link>
                  </li>
                ))}
            </ol>
          </section>
        ))}
    </div>
  );
}
