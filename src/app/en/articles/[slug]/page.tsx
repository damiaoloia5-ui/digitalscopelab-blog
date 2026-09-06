import { buildPostMetadata, PostDetailView } from "@/features/pages/post-detail";
import { postSlugsByKind } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** en 树参数来自 en locale 内容（当前为空 → 不生成页面；dynamicParams=false → 404） */
export async function generateStaticParams() {
  return postSlugsByKind("en-US", "article");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildPostMetadata("en-US", (await params).slug, "article");
}

export default async function EnArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <PostDetailView locale="en-US" slug={slug} kind="article" />;
}
