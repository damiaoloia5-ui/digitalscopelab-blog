import { FeaturedView, buildFeaturedMetadata } from "@/features/pages/featured";

export const metadata = buildFeaturedMetadata("zh-CN");

export default function FeaturedPage() {
  return <FeaturedView locale="zh-CN" />;
}
