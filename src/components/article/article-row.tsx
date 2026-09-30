import Link from "next/link";
import type { PostSummary } from "@/types/content";
import type { Locale } from "@/lib/i18n/dictionaries";
import { localePath } from "@/lib/i18n/routing";
import { postHref } from "@/types/content";
import { cn } from "cn";

interface ArticleRowProps {
  post: PostSummary;
  /** 链接前缀（Phase 8B）：en-US 树内容为空，默认 zh-CN 保持既有行为 */
  locale?: Locale;
  className?: string;
}

/** 高密度文章列表行：首页 Latest / 列表页 / 搜索结果共用（UI_SPECIFICATION §10） */
export function ArticleRow({
  post,
  locale = "zh-CN",
  className,
}: ArticleRowProps) {
  return (
    <Link
      href={localePath(locale, postHref(post))}
      className={cn(
        "article-row motion-in",
        "-mx-4 block rounded-md px-4 py-5",
        "transition-colors duration-(--duration-fast) hover:bg-accent-subtle",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-4">
        <p className="meta-mono">{post.date}</p>
        <p className="meta-mono shrink-0">{post.readingMinutes} min</p>
      </div>
      <h3 className="mt-1.5 text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-accent">
        {post.title}
      </h3>
      <p className="mt-1.5 line-clamp-1 text-sm leading-relaxed text-text-secondary">
        {post.description}
      </p>
      <p className="meta-mono mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="!text-text-secondary">{post.category.name}</span>
        {post.tags.length > 0 && (
          <>
            <span aria-hidden>·</span>
            {post.tags.map((tag) => (
              <span key={tag.slug}>{tag.name}</span>
            ))}
          </>
        )}
      </p>
    </Link>
  );
}
