import { SearchView, buildSearchMetadata } from "@/features/pages/search";

export const metadata = buildSearchMetadata("zh-CN");

export default function SearchPage() {
  return <SearchView locale="zh-CN" />;
}
