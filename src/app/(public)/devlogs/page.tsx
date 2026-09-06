import { DevlogsView, buildDevlogsMetadata } from "@/features/pages/devlogs";

export const metadata = buildDevlogsMetadata("zh-CN");

export default function DevlogsPage() {
  return <DevlogsView locale="zh-CN" />;
}
