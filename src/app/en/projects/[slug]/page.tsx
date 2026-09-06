import { buildProjectDetailMetadata, ProjectDetailView } from "@/features/pages/project-detail";
import { projectSlugs } from "@/features/pages/static-params";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return projectSlugs("en-US");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  return buildProjectDetailMetadata("en-US", (await params).slug);
}

export default async function EnProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <ProjectDetailView locale="en-US" slug={slug} />;
}
