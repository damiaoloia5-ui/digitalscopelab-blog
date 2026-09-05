import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Series",
  description: "体系化系列教程：按章节连续阅读。",
  alternates: { canonical: "/series" },
};

export default async function SeriesPage() {
  const series = await getContentRepository().getSeries();

  return (
    <div className="container-page py-14 md:py-16">
      <SectionLabel>Series</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">系列</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
        像读一本书一样连续阅读——每个系列围绕一个主题循序渐进。
      </p>

      <div className="mt-10 grid max-w-4xl gap-5 sm:grid-cols-2">
        {series.map((s) => {
          const percent = Math.round((s.publishedCount / s.totalCount) * 100);
          return (
            <Link
              key={s.slug}
              href={`/series/${s.slug}`}
              className="group rounded-lg border bg-surface p-5 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              <h2 className="font-semibold tracking-tight group-hover:text-accent">
                {s.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                {s.description}
              </p>
              <div
                className="mt-4 h-1 overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-valuenow={s.publishedCount}
                aria-valuemin={0}
                aria-valuemax={s.totalCount}
                aria-label={`${s.title}：已发布 ${s.publishedCount} / ${s.totalCount} 章`}
              >
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="meta-mono mt-2 flex items-center justify-between">
                <span>
                  {s.publishedCount}/{s.totalCount} 已发布
                </span>
                <span className="inline-flex items-center gap-1 group-hover:!text-foreground">
                  阅读 <ArrowRight className="size-3" />
                </span>
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
