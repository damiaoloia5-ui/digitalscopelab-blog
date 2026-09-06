import { SeriesView, buildSeriesListMetadata } from "@/features/pages/series";

export const metadata = buildSeriesListMetadata("en-US");

export default function EnSeriesPage() {
  return <SeriesView locale="en-US" />;
}
