import { AboutView, buildAboutMetadata } from "@/features/pages/about";

export const metadata = buildAboutMetadata("zh-CN");

export default function AboutPage() {
  return <AboutView locale="zh-CN" />;
}
