import { ArchiveView, buildArchiveMetadata } from "@/features/pages/archive";

export const metadata = buildArchiveMetadata("zh-CN");

export default function ArchivePage() {
  return <ArchiveView locale="zh-CN" />;
}
