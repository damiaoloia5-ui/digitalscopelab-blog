import { ArticlesView, buildArticlesMetadata } from "@/features/pages/articles";

export const metadata = buildArticlesMetadata("en-US");

export default function EnArticlesPage() {
  return <ArticlesView locale="en-US" />;
}
