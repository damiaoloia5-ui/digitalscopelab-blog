import { buildCategoriesMetadata, CategoriesView } from "@/features/pages/categories";

export const metadata = buildCategoriesMetadata("zh-CN");

export default function CategoriesPage() {
  return <CategoriesView locale="zh-CN" />;
}
