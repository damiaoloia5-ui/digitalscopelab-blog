import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PostView } from "@/components/article/post-view";
import { getContentRepository } from "@/lib/content-repository";
import { siteConfig } from "@/lib/config";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const notes = await getContentRepository().getPostsByKind("note");
  return notes.map((n) => ({ slug: n.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getContentRepository().getPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/notes/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `${siteConfig.url}/notes/${post.slug}`,
      publishedTime: post.date,
    },
  };
}

export default async function NoteDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getContentRepository().getPostBySlug(slug);
  if (!post || post.kind !== "note") notFound();

  return <PostView post={post} section={{ label: "Notes", href: "/notes" }} />;
}
