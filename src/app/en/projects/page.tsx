import { ProjectsView, buildProjectsMetadata } from "@/features/pages/projects";

export const metadata = buildProjectsMetadata("en-US");

export default function EnProjectsPage() {
  return <ProjectsView locale="en-US" />;
}
