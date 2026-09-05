import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { siteConfig } from "@/lib/config";
import { breadcrumbJsonLd, jsonLdScript, seriesJsonLd } from "@/lib/seo/json-ld";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const series = await getContentRepository().getSeries();
  return series.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const series = await getContentRepository().getSeriesBySlug(slug);
  if (!series) return {};
  return {
    title: `${series.title}（系列）`,
    description: series.description,
    alternates: { canonical: `/series/${series.slug}` },
  };
}

export default async function SeriesDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const repo = getContentRepository();
  const series = await repo.getSeriesBySlug(slug);
  if (!series) notFound();

  const percent = Math.round((series.publishedCount / series.totalCount) * 100);
  const firstPublished = series.items.find((i) => i.published && i.post);

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(seriesJsonLd(series))}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(
          breadcrumbJsonLd([
            { name: "首页", href: "/" },
            { name: "系列", href: "/series" },
            { name: series.title, href: `${siteConfig.url}/series/${series.slug}` },
          ])
        )}
      />

      <SectionLabel>Series · {series.totalCount} PARTS</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance md:text-4xl">
        {series.title}
      </h1>
      <p className="mt-4 leading-relaxed text-text-secondary">{series.description}</p>

      <div className="mt-6 flex items-center gap-4">
        <div
          className="h-1 max-w-xs flex-1 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={series.publishedCount}
          aria-valuemin={0}
          aria-valuemax={series.totalCount}
          aria-label={`已发布 ${series.publishedCount} / ${series.totalCount}`}
        >
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="meta-mono shrink-0">
          {series.publishedCount}/{series.totalCount} 已发布
        </p>
        {firstPublished?.post && (
          <Link
            href={`/articles/${firstPublished.post.slug}`}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent-hover"
          >
            {series.publishedCount === 1 ? "开始阅读" : "从头读起"}{" "}
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>

      <ol className="mt-10 divide-y border-t">
        {series.items.map((item) => (
          <li key={item.order}>
            {item.published && item.post ? (
              <Link
                href={`/articles/${item.post.slug}`}
                className="-mx-4 flex items-baseline gap-4 rounded-md px-4 py-4 transition-colors hover:bg-accent-subtle"
              >
                <span className="meta-mono w-8 shrink-0 !text-accent">
                  {String(item.order).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{item.post.title}</span>
                  <span className="meta-mono mt-1 block">
                    {item.post.date} · {item.post.readingMinutes} min
                  </span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 self-center text-muted-foreground"
                />
              </Link>
            ) : (
              <div className="-mx-4 flex items-baseline gap-4 px-4 py-4 opacity-60">
                <span className="meta-mono w-8 shrink-0">{String(item.order).padStart(2, "0")}</span>
                <span className="text-sm text-muted-foreground">即将推出</span>
              </div>
            )}
          </li>
        ))}
      </ol>

      {series.publishedCount === series.totalCount && (
        <p className="meta-mono mt-8 flex items-center gap-2 !text-success">
          <Check className="size-4" /> 系列已完结
        </p>
      )}
    </div>
  );
}
