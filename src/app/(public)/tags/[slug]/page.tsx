import { buildTagDetailMetadata, TagDetailView } from "@/features/pages/tags";
import { taxonomySlugs } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return taxonomySlugs("zh-CN", "tags");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildTagDetailMetadata("zh-CN", (await params).slug);
}

export default async function TagDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <TagDetailView locale="zh-CN" slug={slug} />;
}
