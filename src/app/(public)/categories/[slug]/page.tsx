import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArticleRow } from "@/components/article/article-row";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const categories = await getContentRepository().getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getContentRepository().getPostsByCategory(slug);
  if (!category) return {};
  return {
    title: `分类：${category.name}`,
    description: category.description || `分类 ${category.name} 下的全部内容。`,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const category = await getContentRepository().getPostsByCategory(slug);
  if (!category) notFound();

  return (
    <div className="container-page py-14 md:py-16">
      <SectionLabel>Category</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{category.name}</h1>
      {category.description && (
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
          {category.description}
        </p>
      )}
      <p className="meta-mono mt-2">{category.count} posts</p>

      <div className="mt-10 max-w-3xl divide-y">
        {category.posts.map((post) => (
          <ArticleRow key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}
