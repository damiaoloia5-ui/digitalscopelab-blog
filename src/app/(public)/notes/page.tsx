import { NotesView, buildNotesMetadata } from "@/features/pages/notes";

export const metadata = buildNotesMetadata("zh-CN");

export default function NotesPage() {
  return <NotesView locale="zh-CN" />;
}
