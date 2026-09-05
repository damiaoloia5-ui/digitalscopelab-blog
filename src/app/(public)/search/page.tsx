import { Suspense } from "react";
import { SectionLabel } from "@/components/common/section-label";
import { SearchResults } from "@/features/search/search-results";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search",
  description: "搜索 DigitalScope Blog 的文章、系列与标签。",
  alternates: { canonical: "/search" },
  robots: { index: false },
};

export default function SearchPage() {
  return (
    <div className="container-page py-14 md:py-16">
      <SectionLabel>Search</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">搜索</h1>

      <Suspense fallback={null}>
        <SearchResults />
      </Suspense>
    </div>
  );
}
