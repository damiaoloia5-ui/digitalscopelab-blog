"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ArticleRow } from "@/components/article/article-row";
import { EmptyState } from "@/components/common/empty-state";
import { Input } from "@/components/ui/input";
import { samplePosts } from "@/lib/sample-content";
import type { PostSummary } from "@/types/content";

/**
 * 临时实现：直接检索示例内容。
 * Phase 3/4 接入 ContentRepository / SearchProvider 后替换数据源，UI 结构不变。
 */
function searchPosts(query: string): PostSummary[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return samplePosts.filter((post) => {
    const haystack = [
      post.title,
      post.description,
      post.category.name,
      ...post.tags.map((t) => t.name),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";

  const results = useMemo(() => searchPosts(query), [query]);

  return (
    <div className="mt-10 max-w-3xl">
      <form action="/search" role="search" className="flex gap-2.5">
        <Input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="输入关键词，如 nginx、系列、部署…"
          aria-label="搜索文章"
          autoFocus
          className="h-11 flex-1 text-base"
        />
      </form>

      {query.trim() === "" ? (
        <EmptyState
          title="输入关键词开始搜索"
          description="支持标题、摘要、分类与标签匹配；正式搜索引擎将在后续阶段接入。"
        />
      ) : results.length === 0 ? (
        <EmptyState
          title={`没有找到「${query}」`}
          description="换个关键词试试，或浏览全部文章。"
        />
      ) : (
        <>
          <p className="meta-mono mt-8">
            {results.length} 篇结果 · “{query}”
          </p>
          <div className="mt-3 divide-y">
            {results.map((post) => (
              <ArticleRow key={post.slug} post={post} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export { SearchResults };
