import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PostView } from "@/components/article/post-view";
import { getContentRepository } from "@/lib/content-repository";
import { siteConfig } from "@/lib/config";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const devlogs = await getContentRepository().getPostsByKind("devlog");
  return devlogs.map((d) => ({ slug: d.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getContentRepository().getPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/devlogs/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `${siteConfig.url}/devlogs/${post.slug}`,
      publishedTime: post.date,
    },
  };
}

export default async function DevlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getContentRepository().getPostBySlug(slug);
  if (!post || post.kind !== "devlog") notFound();

  return (
    <PostView
      post={post}
      section={{ label: "Devlogs", href: "/devlogs" }}
      crumbMiddle={
        post.projectSlug
          ? { name: post.milestone ?? "项目", href: `/projects/${post.projectSlug}` }
          : undefined
      }
    />
  );
}
