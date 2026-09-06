import { buildTagsMetadata, TagsView } from "@/features/pages/tags";

export const metadata = buildTagsMetadata("zh-CN");

export default function TagsPage() {
  return <TagsView locale="zh-CN" />;
}
