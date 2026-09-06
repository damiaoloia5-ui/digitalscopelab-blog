import { SearchView, buildSearchMetadata } from "@/features/pages/search";

export const metadata = buildSearchMetadata("en-US");

export default function EnSearchPage() {
  return <SearchView locale="en-US" />;
}
