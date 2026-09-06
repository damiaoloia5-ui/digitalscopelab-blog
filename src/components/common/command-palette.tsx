"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Kbd } from "@/components/common/kbd";
import type { SearchHit } from "@/types/content";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath } from "@/lib/i18n/routing";
import { cn } from "cn";

export const OPEN_PALETTE_EVENT = "ds:open-palette";

const KIND_LABEL: Record<SearchHit["kind"], string> = {
  article: "Articles",
  devlog: "Devlogs",
  note: "Notes",
  series: "Series",
};

const KIND_ORDER: SearchHit["kind"][] = ["article", "devlog", "note", "series"];

interface CommandPaletteProps {
  locale: Locale;
}

/**
 * ⌘K Command Palette（READING_EXPERIENCE §3 一级搜索入口）。
 * 数据来自 /api/search（ContentRepository → 未来可换 Meilisearch，UI 不变）。
 * /api/search 搜索的是**内容**（当前全部为中文），结果链接指向中文树页面，
 * 不做机器假翻译（Phase 8B）；界面文案与「查看全部」入口按 locale 词典化
 * （词典含模板函数，不可跨 Server→Client 传参，故组件内按 locale 解析）。
 */
export function CommandPalette({ locale }: CommandPaletteProps) {
  const dict = getDictionary(locale);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => setOpen(false), []);

  const openPalette = useCallback(() => {
    setOpen(true);
    setQuery("");
    setResults([]);
    setActiveIdx(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
        if (!open) {
          setQuery("");
          setResults([]);
          setActiveIdx(0);
        }
      }
      if (e.key === "Escape") close();
    };
    const onOpen = () => openPalette();
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
    };
  }, [open, close, openPalette]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const timer = setTimeout(
      async () => {
        if (!open || query.trim() === "") {
          setResults([]);
          setLoading(false);
          return;
        }
        setLoading(true);
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=8`);
          const data = (await res.json()) as { results: SearchHit[] };
          setResults(data.results);
          setActiveIdx(0);
        } catch {
          setResults([]);
        } finally {
          setLoading(false);
        }
      },
      query.trim() === "" ? 0 : 150
    );
    return () => clearTimeout(timer);
  }, [query, open]);

  const go = useCallback(
    (hit: SearchHit) => {
      close();
      router.push(hit.url);
    },
    [close, router]
  );

  if (!open) return null;

  const grouped = KIND_ORDER.map((kind) => ({
    kind,
    hits: results.filter((r) => r.kind === kind),
  })).filter((g) => g.hits.length > 0);

  const searchPageHref = (q: string) =>
    `${localePath(locale, "/search")}?q=${encodeURIComponent(q)}`;

  return (
    <div
      className="fixed inset-0 z-100 flex items-start justify-center bg-black/50 pt-[12vh] backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={dict.searchUi.dialogAria}
        className="mx-4 w-full max-w-xl overflow-hidden rounded-xl border bg-surface-elevated shadow-lg"
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIdx((i) => Math.min(i + 1, results.length - 1));
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIdx((i) => Math.max(i - 1, 0));
          }
          if (e.key === "Enter" && results[activeIdx]) {
            e.preventDefault();
            go(results[activeIdx]);
          }
          if (e.key === "Tab") e.preventDefault();
        }}
      >
        <div className="flex items-center gap-2.5 border-b px-4">
          <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.searchUi.placeholder}
            aria-label={dict.searchUi.inputAria}
            className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
          {loading && (
            <span className="meta-mono animate-pulse">…</span>
          )}
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-2">
          {query.trim() === "" ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              {dict.searchUi.typeToSearch} · <Kbd>↑</Kbd> <Kbd>↓</Kbd>{" "}
              {dict.searchUi.selectHint} · <Kbd>↵</Kbd> {dict.searchUi.openHint}
            </p>
          ) : !loading && results.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <p className="text-sm font-medium">
                {dict.searchUi.noResults(query)}
              </p>
              <a
                href={searchPageHref(query)}
                className="mt-2 inline-block text-sm text-accent underline underline-offset-4"
                onClick={close}
              >
                {dict.searchUi.paletteViewAll}
              </a>
            </div>
          ) : (
            grouped.map((group) => (
              <div key={group.kind} className="mb-1">
                <p className="meta-mono px-3 pt-2 pb-1 uppercase">
                  {KIND_LABEL[group.kind]}
                </p>
                {group.hits.map((hit) => {
                  const idx = results.indexOf(hit);
                  return (
                    <a
                      key={hit.url}
                      href={hit.url}
                      onClick={(e) => {
                        e.preventDefault();
                        go(hit);
                      }}
                      className={cn(
                        "flex items-baseline justify-between gap-3 rounded-md px-3 py-2.5",
                        idx === activeIdx
                          ? "bg-accent-subtle"
                          : "hover:bg-accent-subtle"
                      )}
                      onMouseEnter={() => setActiveIdx(idx)}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">
                          {hit.title}
                        </span>
                        <span className="meta-mono block truncate">
                          {hit.date}
                        </span>
                      </span>
                      {idx === activeIdx && (
                        <span className="meta-mono shrink-0">↵</span>
                      )}
                    </a>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="meta-mono flex items-center justify-between border-t px-4 py-2.5">
          <span className="flex items-center gap-2">
            <Kbd>↑</Kbd><Kbd>↓</Kbd> {dict.searchUi.selectHint}
            <Kbd>↵</Kbd> {dict.searchUi.openHint}
            <Kbd>esc</Kbd> {dict.searchUi.closeHint}
          </span>
          <a
            href={searchPageHref(query)}
            onClick={close}
            className="hover:!text-foreground"
          >
            {dict.searchUi.paletteAllResults}
          </a>
        </div>
      </div>
    </div>
  );
}
