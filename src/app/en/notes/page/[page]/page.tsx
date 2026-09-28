import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { NotesView, buildNotesMetadata } from "@/features/pages/notes";
import { getContentRepository } from "@/lib/content-repository";
import { parsePageParam, pageParams } from "@/features/pages/pagination";

interface PageProps {
  params: Promise<{ page: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const count = (await getContentRepository("en-US").getPostsByKind("note")).length;
  return pageParams(count);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { page } = await params;
  const n = parsePageParam(page);
  if (n === null) return {};
  const base = buildNotesMetadata("en-US");
  return { ...base, title: `Notes · ${n}` };
}

export default async function EnNotesPaginatedPage({ params }: PageProps) {
  const { page } = await params;
  const n = parsePageParam(page);
  if (n === null) notFound();
  return <NotesView locale="en-US" page={n} />;
}
