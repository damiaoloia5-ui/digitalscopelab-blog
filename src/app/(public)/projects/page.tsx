import { ProjectsView, buildProjectsMetadata } from "@/features/pages/projects";

export const metadata = buildProjectsMetadata("zh-CN");

export default function ProjectsPage() {
  return <ProjectsView locale="zh-CN" />;
}
