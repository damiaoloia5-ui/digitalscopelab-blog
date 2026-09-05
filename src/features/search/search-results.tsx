"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SectionLabel } from "@/components/common/section-label";
import { EmptyState } from "@/components/common/empty-state";
import { Input } from "@/components/ui/input";
import type { SearchHit } from "@/types/content";

const KIND_LABEL: Record<SearchHit["kind"], string> = {
  article: "Articles",
  devlog: "Devlogs",
  note: "Notes",
  series: "Series",
};

function SearchResults() {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const [results, setResults] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(
      async () => {
        if (!query.trim()) {
          setResults([]);
          setLoading(false);
          return;
        }
        setLoading(true);
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=30`);
          const data = (await res.json()) as { results: SearchHit[] };
          setResults(data.results);
        } catch {
          setResults([]);
        } finally {
          setLoading(false);
        }
      },
      query.trim() === "" ? 0 : 150
    );
    return () => clearTimeout(timer);
  }, [query]);

  const grouped = useMemo(() => {
    const kinds: SearchHit["kind"][] = ["article", "devlog", "note", "series"];
    return kinds
      .map((kind) => ({ kind, hits: results.filter((r) => r.kind === kind) }))
      .filter((g) => g.hits.length > 0);
  }, [results]);

  return (
    <div className="mt-10 max-w-3xl">
      <form action="/search" role="search" className="flex gap-2.5">
        <Input
          type="search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入关键词，如 nginx、系列、部署…"
          aria-label="搜索文章"
          autoFocus
          className="h-11 flex-1 text-base"
        />
      </form>

      {query.trim() === "" ? (
        <EmptyState
          title="输入关键词开始搜索"
          description="支持标题、摘要、正文、分类与标签匹配。也可以按 ⌘K 唤起快捷搜索。"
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
      ) : results.length === 0 ? (
        <EmptyState
          title={`没有找到「${query}」`}
          description="换个关键词试试，或浏览全部文章。"
          action={
            <Link
              href="/articles"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent-hover"
            >
              浏览全部文章
            </Link>
          }
        />
      ) : (
        <>
          <p className="meta-mono mt-8">
            {results.length} 条结果 · “{query}”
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
