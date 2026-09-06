import { buildProjectDetailMetadata, ProjectDetailView } from "@/features/pages/project-detail";
import { projectSlugs } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return projectSlugs("zh-CN");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildProjectDetailMetadata("zh-CN", (await params).slug);
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <ProjectDetailView locale="zh-CN" slug={slug} />;
}
