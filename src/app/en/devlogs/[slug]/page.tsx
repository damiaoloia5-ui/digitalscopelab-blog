import { buildPostMetadata, PostDetailView } from "@/features/pages/post-detail";
import { postSlugsByKind } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return postSlugsByKind("en-US", "devlog");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildPostMetadata("en-US", (await params).slug, "devlog");
}

export default async function EnDevlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <PostDetailView locale="en-US" slug={slug} kind="devlog" />;
}
