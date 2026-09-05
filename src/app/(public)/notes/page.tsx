import Link from "next/link";
import { Pin } from "lucide-react";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notes",
  description: "轻量笔记：踩坑、命令与快知识。",
  alternates: { canonical: "/notes" },
};

export default async function NotesPage() {
  const notes = await getContentRepository().getPostsByKind("note");
  const pinned = notes.filter((n) => n.pinned);
  const rest = notes.filter((n) => !n.pinned);

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>Notes</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">笔记</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
        比正式文章更轻：踩坑记录、命令速查与短知识。
      </p>

      <ul className="mt-10 divide-y border-t">
        {[...pinned, ...rest].map((note) => (
          <li key={note.slug}>
            <Link
              href={`/notes/${note.slug}`}
              className="-mx-4 flex items-baseline justify-between gap-4 rounded-md px-4 py-3.5 transition-colors hover:bg-accent-subtle"
            >
              <span className="flex min-w-0 items-center gap-2">
                {note.pinned && (
                  <Pin aria-label="置顶" className="size-3.5 shrink-0 text-accent" />
                )}
                <span className="truncate font-medium">{note.title}</span>
              </span>
              <span className="meta-mono shrink-0">
                {note.date} · {note.readingMinutes} min
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
