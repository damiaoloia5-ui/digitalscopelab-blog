import { buildCategoryDetailMetadata, CategoryDetailView } from "@/features/pages/categories";
import { taxonomySlugs } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return taxonomySlugs("en-US", "categories");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildCategoryDetailMetadata("en-US", (await params).slug);
}

export default async function EnCategoryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <CategoryDetailView locale="en-US" slug={slug} />;
}
