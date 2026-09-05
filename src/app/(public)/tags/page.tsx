
import { Badge } from "@/components/common/badge";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tags",
  description: "全部标签索引。",
  alternates: { canonical: "/tags" },
};

export default async function TagsPage() {
  const tags = await getContentRepository().getTags();
  const categories = await getContentRepository().getCategories();

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>Topics & Tags</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">标签</h1>

      <h2 className="meta-mono mt-8 uppercase">Categories</h2>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {categories.map((c) => (
          <Badge key={c.slug} href={`/categories/${c.slug}`} className="px-3.5 py-1.5">
            {c.name}
            <span className="!text-muted-foreground">{c.count}</span>
          </Badge>
        ))}
      </div>

      <h2 className="meta-mono mt-8 uppercase">Tags</h2>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {tags.map((t) => (
          <Badge key={t.slug} href={`/tags/${t.slug}`} className="px-3.5 py-1.5">
            {t.name}
            <span className="!text-muted-foreground">{t.count}</span>
          </Badge>
        ))}
      </div>
    </div>
  );
}
