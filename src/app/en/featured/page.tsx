import { FeaturedView, buildFeaturedMetadata } from "@/features/pages/featured";

export const metadata = buildFeaturedMetadata("en-US");

export default function EnFeaturedPage() {
  return <FeaturedView locale="en-US" />;
}
