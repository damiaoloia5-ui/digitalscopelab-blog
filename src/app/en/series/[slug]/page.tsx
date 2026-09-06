import { buildSeriesDetailMetadata, SeriesDetailView } from "@/features/pages/series-detail";
import { seriesSlugs } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return seriesSlugs("en-US");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildSeriesDetailMetadata("en-US", (await params).slug);
}

export default async function EnSeriesDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <SeriesDetailView locale="en-US" slug={slug} />;
}
