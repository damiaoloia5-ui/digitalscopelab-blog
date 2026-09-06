import { DevlogsView, buildDevlogsMetadata } from "@/features/pages/devlogs";

export const metadata = buildDevlogsMetadata("en-US");

export default function EnDevlogsPage() {
  return <DevlogsView locale="en-US" />;
}
