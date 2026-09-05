import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArticleRow } from "@/components/article/article-row";

import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const tags = await getContentRepository().getTags();
  return tags.map((t) => ({ slug: t.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tag = await getContentRepository().getPostsByTag(slug);
  if (!tag) return {};
  return {
    title: `标签：${tag.name}`,
    description: tag.description || `标签 ${tag.name} 下的全部内容。`,
    alternates: { canonical: `/tags/${tag.slug}` },
  };
}

export default async function TagDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const tag = await getContentRepository().getPostsByTag(slug);
  if (!tag) notFound();

  return (
    <div className="container-page py-14 md:py-16">
      <SectionLabel>Tag</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">#{tag.name}</h1>
      {tag.description && (
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
          {tag.description}
        </p>
      )}
      <p className="meta-mono mt-2">{tag.count} posts</p>

      <div className="mt-10 max-w-3xl divide-y">
        {tag.posts.map((post) => (
          <ArticleRow key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}
