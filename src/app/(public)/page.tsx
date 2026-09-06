import { HomeView, buildHomeMetadata } from "@/features/pages/home";

export const metadata = buildHomeMetadata("zh-CN");

export default function HomePage() {
  return <HomeView locale="zh-CN" />;
}
