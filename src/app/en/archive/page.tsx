import { ArchiveView, buildArchiveMetadata } from "@/features/pages/archive";

export const metadata = buildArchiveMetadata("en-US");

export default function EnArchivePage() {
  return <ArchiveView locale="en-US" />;
}
