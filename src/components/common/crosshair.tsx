import { cn } from "cn";

/** 品牌母题「Scope 准星」：仅 Hero / Section Label / 404 使用（DESIGN_SYSTEM §2） */
export function Crosshair({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 12"
      className={cn("size-3 text-accent", className)}
    >
      <path
        d="M6 0v3.5M6 8.5V12M0 6h3.5M8.5 6H12"
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
      />
    </svg>
  );
}
