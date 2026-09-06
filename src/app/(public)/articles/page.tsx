import { ArticlesView, buildArticlesMetadata } from "@/features/pages/articles";

export const metadata = buildArticlesMetadata("zh-CN");

export default function ArticlesPage() {
  return <ArticlesView locale="zh-CN" />;
}
