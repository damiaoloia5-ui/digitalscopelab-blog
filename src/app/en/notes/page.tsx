import { NotesView, buildNotesMetadata } from "@/features/pages/notes";

export const metadata = buildNotesMetadata("en-US");

export default function EnNotesPage() {
  return <NotesView locale="en-US" />;
}
