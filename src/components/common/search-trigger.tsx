import { Search } from "lucide-react";
import Link from "next/link";
import { Kbd } from "@/components/common/kbd";
import { cn } from "cn";

interface SearchTriggerProps {
  variant?: "header" | "hero";
  className?: string;
}

/**
 * 搜索入口（Header / Hero 共用）。当前跳转 /search 页；
 * Phase 4 替换为 ⌘K Command Palette 浮层（届时保留直达 /search 的降级路径）。
 */
export function SearchTrigger({ variant = "header", className }: SearchTriggerProps) {
  return (
    <Link
      href="/search"
      aria-label="搜索文章"
      className={cn(
        "flex items-center gap-2.5 rounded-md border bg-surface text-muted-foreground",
        "transition-colors duration-(--duration-fast) hover:border-border-strong hover:text-foreground",
        "focus-visible:outline-2 focus-visible:outline-ring",
        variant === "header" && "h-8 w-40 px-3 text-sm sm:flex sm:w-52 lg:w-64",
        variant === "hero" && "h-12 w-full max-w-md px-4 text-sm",
        className
      )}
    >
      <Search aria-hidden className="size-4 shrink-0" />
      <span className="flex-1 truncate text-left">搜索文章…</span>
      <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
    </Link>
  );
}
