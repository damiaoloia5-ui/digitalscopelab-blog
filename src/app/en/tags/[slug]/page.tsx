import { buildTagDetailMetadata, TagDetailView } from "@/features/pages/tags";
import { taxonomySlugs } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return taxonomySlugs("en-US", "tags");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildTagDetailMetadata("en-US", (await params).slug);
}

export default async function EnTagDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <TagDetailView locale="en-US" slug={slug} />;
}
