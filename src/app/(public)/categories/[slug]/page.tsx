import { buildCategoryDetailMetadata, CategoryDetailView } from "@/features/pages/categories";
import { taxonomySlugs } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return taxonomySlugs("zh-CN", "categories");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildCategoryDetailMetadata("zh-CN", (await params).slug);
}

export default async function CategoryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <CategoryDetailView locale="zh-CN" slug={slug} />;
}
