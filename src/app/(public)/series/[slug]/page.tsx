import { buildSeriesDetailMetadata, SeriesDetailView } from "@/features/pages/series-detail";
import { seriesSlugs } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return seriesSlugs("zh-CN");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildSeriesDetailMetadata("zh-CN", (await params).slug);
}

export default async function SeriesDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <SeriesDetailView locale="zh-CN" slug={slug} />;
}
