import Link from "next/link";
import { Badge } from "@/components/common/badge";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Categories",
  description: "全部分类。",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const categories = await getContentRepository().getCategories();

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>Categories</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">分类</h1>

      <div className="mt-8 flex flex-wrap gap-2.5">
        {categories.map((c) => (
          <Badge key={c.slug} href={`/categories/${c.slug}`} className="px-3.5 py-1.5">
            {c.name}
            <span className="!text-muted-foreground">{c.count}</span>
          </Badge>
        ))}
      </div>

      <p className="mt-10 text-sm text-muted-foreground">
        查看标签索引请访问{" "}
        <Link href="/tags" className="text-accent underline underline-offset-4">
          /tags
        </Link>
        。
      </p>
    </div>
  );
}
