"use client";

import { Globe } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n/dictionaries";
import { switchTarget } from "@/lib/i18n/routing";
import { cn } from "cn";

interface LanguageSwitcherProps {
  locale: Locale;
  /** 构建期计算的同名 slug 对照表（lib/i18n/counterparts） */
  switchMap: Record<string, string>;
  /** 目标语言展示名与无障碍标签（词典化） */
  targetLabel: string;
  ariaLabel: string;
  variant?: "header" | "menu";
}

/** Header 语言切换（Reader Polish v1.0：全站唯一的中/EN 发现入口；路由保持见 lib/i18n/routing） */
export function LanguageSwitcher({
  locale,
  switchMap,
  targetLabel,
  ariaLabel,
  variant = "header",
}: LanguageSwitcherProps) {
  const pathname = usePathname();
  const href = switchTarget(pathname, locale, switchMap);

  if (variant === "menu") {
    return (
      <Link
        href={href}
        aria-label={ariaLabel}
        lang={locale === "zh-CN" ? "en" : "zh-CN"}
        className="flex items-center gap-3 rounded-md px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground"
      >
        <Globe aria-hidden className="size-4" />
        {targetLabel}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      lang={locale === "zh-CN" ? "en" : "zh-CN"}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-sm px-2 text-muted-foreground",
        "transition-colors duration-(--duration-fast) hover:bg-accent-subtle hover:text-foreground",
        "focus-visible:outline-2 focus-visible:outline-ring"
      )}
    >
      <Globe aria-hidden className="size-3.5" />
      <span className="text-xs font-medium">{targetLabel}</span>
    </Link>
  );
}
