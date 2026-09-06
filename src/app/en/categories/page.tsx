import { buildCategoriesMetadata, CategoriesView } from "@/features/pages/categories";

export const metadata = buildCategoriesMetadata("en-US");

export default function EnCategoriesPage() {
  return <CategoriesView locale="en-US" />;
}
