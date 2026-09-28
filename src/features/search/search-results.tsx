"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SectionLabel } from "@/components/common/section-label";
import { EmptyState } from "@/components/common/empty-state";
import { Input } from "@/components/ui/input";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath } from "@/lib/i18n/routing";
import type { SearchHit } from "@/types/content";

const KIND_LABEL: Record<SearchHit["kind"], string> = {
  article: "Articles",
  devlog: "Devlogs",
  note: "Notes",
  series: "Series",
};

interface SearchResultsProps {
  locale: Locale;
}

/**
 * 搜索结果（客户端调 /api/search）。
 * /api/search 搜索的是**内容**（当前全部为中文），命中项链接指向中文树；
 * 界面文案与「浏览全部」入口按 locale 词典化（Phase 8B，不做假翻译；
 * 词典含模板函数，不可跨 Server→Client 传参，故组件内按 locale 解析）。
 */
function SearchResults({ locale }: SearchResultsProps) {
  const dict = getDictionary(locale);
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const [results, setResults] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  // BLOG-SEARCH-ERR：请求失败与"无结果"分离——失败可重试，不再静默吞入空态
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const timer = setTimeout(
      async () => {
        if (!query.trim()) {
          setResults([]);
          setFailed(false);
          setLoading(false);
          return;
        }
        setLoading(true);
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=30`);
          if (!res.ok) throw new Error(`search http ${res.status}`);
          const data = (await res.json()) as { results: SearchHit[] };
          setResults(data.results);
          setFailed(false);
        } catch {
          setResults([]);
          setFailed(true);
        } finally {
          setLoading(false);
        }
      },
      query.trim() === "" ? 0 : 150
    );
    return () => clearTimeout(timer);
  }, [query, attempt]);

  const grouped = useMemo(() => {
    const kinds: SearchHit["kind"][] = ["article", "devlog", "note", "series"];
    return kinds
      .map((kind) => ({ kind, hits: results.filter((r) => r.kind === kind) }))
      .filter((g) => g.hits.length > 0);
  }, [results]);

  return (
    <div className="mt-10 max-w-3xl">
      <form action={localePath(locale, "/search")} role="search" className="flex gap-2.5">
        <Input
          type="search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={dict.searchUi.pagePlaceholder}
          aria-label={dict.searchUi.pageInputAria}
          autoFocus
          className="h-11 flex-1 text-base"
        />
      </form>

      {query.trim() === "" ? (
        <EmptyState
          title={dict.searchUi.initialTitle}
          description={dict.searchUi.initialDescription}
        />
      ) : loading ? (
        <div className="mt-8 space-y-4" aria-busy>
          {[0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-3 w-24 rounded bg-muted" />
              <div className="mt-2 h-5 w-3/4 rounded bg-muted" />
              <div className="mt-2 h-3 w-1/2 rounded bg-muted" />
            </div>
          ))}
        </div>
      ) : failed ? (
        <EmptyState
          title={dict.searchUi.searchErrorTitle}
          description={dict.searchUi.searchErrorDescription}
          action={
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent-hover"
            >
              {dict.searchUi.searchRetry}
            </button>
          }
        />
      ) : results.length === 0 ? (
        <EmptyState
          title={dict.searchUi.noResults(query)}
          description={dict.searchUi.noResultsDescription}
          action={
            <Link
              href={localePath(locale, "/articles")}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent-hover"
            >
              {dict.searchUi.browseAll}
            </Link>
          }
        />
      ) : (
        <>
          <p className="meta-mono mt-8">
            {dict.searchUi.resultsCount(results.length, query)}
          </p>
          {grouped.map((group) => (
            <section key={group.kind} className="mt-8">
              <SectionLabel>{KIND_LABEL[group.kind]}</SectionLabel>
              <ul className="mt-3 divide-y">
                {group.hits.map((hit) => (
                  <li key={hit.url}>
                    <Link
                      href={hit.url}
                      className="-mx-4 block rounded-md px-4 py-4 transition-colors hover:bg-accent-subtle"
                    >
                      <p className="font-medium">{hit.title}</p>
                      <p className="mt-1 line-clamp-1 text-sm text-text-secondary">
                        {hit.description}
                      </p>
                      <p className="meta-mono mt-1.5">{hit.date}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

export { SearchResults };
