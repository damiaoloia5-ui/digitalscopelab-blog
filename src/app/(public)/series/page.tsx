import { SeriesView, buildSeriesListMetadata } from "@/features/pages/series";

export const metadata = buildSeriesListMetadata("zh-CN");

export default function SeriesPage() {
  return <SeriesView locale="zh-CN" />;
}
