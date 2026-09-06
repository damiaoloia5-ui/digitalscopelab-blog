import { buildPostMetadata, PostDetailView } from "@/features/pages/post-detail";
import { postSlugsByKind } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return postSlugsByKind("en-US", "note");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildPostMetadata("en-US", (await params).slug, "note");
}

export default async function EnNoteDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <PostDetailView locale="en-US" slug={slug} kind="note" />;
}
