import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PostView } from "@/components/article/post-view";
import { getContentRepository } from "@/lib/content-repository";
import { siteConfig } from "@/lib/config";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getContentRepository().getAllPosts();
  return posts
    .filter((p) => p.kind === "article")
    .map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getContentRepository().getPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/articles/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `${siteConfig.url}/articles/${post.slug}`,
      publishedTime: post.date,
      modifiedTime: post.updatedDate,
      authors: [siteConfig.author.name],
      tags: post.tags.map((t) => t.name),
    },
  };
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getContentRepository().getPostBySlug(slug);
  if (!post || post.kind !== "article") notFound();

  return <PostView post={post} section={{ label: "文章", href: "/articles" }} />;
}
