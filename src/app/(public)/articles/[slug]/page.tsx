import { buildPostMetadata, PostDetailView } from "@/features/pages/post-detail";
import { postSlugsByKind } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return postSlugsByKind("zh-CN", "article");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildPostMetadata("zh-CN", (await params).slug, "article");
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <PostDetailView locale="zh-CN" slug={slug} kind="article" />;
}
