import Link from "next/link";
import { Pin } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/common/empty-state";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath, ogLocale, uiAlternates } from "@/lib/i18n/routing";

import { localeEmptyAction } from "./locale-empty-action";

export function buildNotesMetadata(locale: Locale): Metadata {
  const dict = getDictionary(locale);
  return {
    title: dict.notesPage.label,
    description: dict.notesPage.description,
    openGraph: { locale: ogLocale(locale) },
    alternates: uiAlternates(locale, "/notes"),
  };
}

export async function NotesView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const notes = await getContentRepository(locale).getPostsByKind("note");
  const pinned = notes.filter((n) => n.pinned);
  const rest = notes.filter((n) => !n.pinned);

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>{dict.notesPage.label}</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{dict.notesPage.title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
        {dict.notesPage.intro}
      </p>

      {notes.length === 0 ? (
        <EmptyState
          title={dict.empty.title}
          description={dict.empty.description}
          action={localeEmptyAction(locale, dict, "/notes")}
        />
      ) : (
        <ul className="mt-10 divide-y border-t">
          {[...pinned, ...rest].map((note) => (
            <li key={note.slug}>
              <Link
                href={localePath(locale, `/notes/${note.slug}`)}
                className="-mx-4 flex items-baseline justify-between gap-4 rounded-md px-4 py-3.5 transition-colors hover:bg-accent-subtle"
              >
                <span className="flex min-w-0 items-center gap-2">
                  {note.pinned && (
                    <Pin
                      aria-label={dict.notesPage.pinnedAria}
                      className="size-3.5 shrink-0 text-accent"
                    />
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
      )}
    </div>
  );
}
