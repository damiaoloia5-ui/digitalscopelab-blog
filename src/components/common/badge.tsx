import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "cn";

interface BadgeProps {
  children: ReactNode;
  /** 提供后渲染为链接（标签/分类页上线后使用） */
  href?: string;
  className?: string;
}

/** 标签胶囊：mono 小字 + 细边框（DESIGN_SYSTEM §10 Badge/Tag） */
export function Badge({ children, href, className }: BadgeProps) {
  const classes = cn(
    "meta-mono inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1",
    "!text-text-secondary transition-colors duration-(--duration-fast)",
    href && "hover:border-border-strong hover:bg-accent-subtle focus-visible:outline-2 focus-visible:outline-ring",
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return <span className={classes}>{children}</span>;
}
