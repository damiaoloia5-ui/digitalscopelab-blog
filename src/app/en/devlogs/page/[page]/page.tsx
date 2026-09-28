import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { DevlogsView, buildDevlogsMetadata } from "@/features/pages/devlogs";
import { getContentRepository } from "@/lib/content-repository";
import { parsePageParam, pageParams } from "@/features/pages/pagination";

interface PageProps {
  params: Promise<{ page: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const count = (await getContentRepository("en-US").getPostsByKind("devlog")).length;
  return pageParams(count);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { page } = await params;
  const n = parsePageParam(page);
  if (n === null) return {};
  const base = buildDevlogsMetadata("en-US");
  return { ...base, title: `Devlogs · ${n}` };
}

export default async function EnDevlogsPaginatedPage({ params }: PageProps) {
  const { page } = await params;
  const n = parsePageParam(page);
  if (n === null) notFound();
  return <DevlogsView locale="en-US" page={n} />;
}
