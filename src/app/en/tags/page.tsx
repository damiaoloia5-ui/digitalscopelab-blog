import { buildTagsMetadata, TagsView } from "@/features/pages/tags";

export const metadata = buildTagsMetadata("en-US");

export default function EnTagsPage() {
  return <TagsView locale="en-US" />;
}
