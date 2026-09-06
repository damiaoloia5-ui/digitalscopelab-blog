"use client";

import { Search } from "lucide-react";
import { useCallback } from "react";
import { Kbd } from "@/components/common/kbd";
import { OPEN_PALETTE_EVENT } from "@/components/common/command-palette";
import { cn } from "cn";

interface SearchTriggerProps {
  variant?: "header" | "hero" | "icon";
  className?: string;
  /** 无障碍标签（词典化，Phase 8B） */
  ariaLabel: string;
  /** 可见文案（icon 变体不渲染） */
  label: string;
}

/** 搜索入口（Header / Hero / 移动图标）：打开 ⌘K Command Palette */
export function SearchTrigger({
  variant = "header",
  className,
  ariaLabel,
  label,
}: SearchTriggerProps) {
  const open = useCallback(() => {
    window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
  }, []);

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={open}
        aria-label={ariaLabel}
        className="inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground"
      >
        <Search className="size-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={open}
      aria-label={ariaLabel}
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
      <span className="flex-1 truncate text-left">{label}</span>
      <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
    </button>
  );
}
