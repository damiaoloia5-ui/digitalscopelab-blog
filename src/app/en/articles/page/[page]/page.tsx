import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { ArticlesView, buildArticlesMetadata } from "@/features/pages/articles";
import { getContentRepository } from "@/lib/content-repository";
import { parsePageParam, pageParams } from "@/features/pages/pagination";

interface PageProps {
  params: Promise<{ page: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const count = (await getContentRepository("en-US").getPostsByKind("article")).length;
  return pageParams(count);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { page } = await params;
  const n = parsePageParam(page);
  if (n === null) return {};
  const base = buildArticlesMetadata("en-US");
  return { ...base, title: `Articles · ${n}` };
}

export default async function EnArticlesPaginatedPage({ params }: PageProps) {
  const { page } = await params;
  const n = parsePageParam(page);
  if (n === null) notFound();
  return <ArticlesView locale="en-US" page={n} />;
}
