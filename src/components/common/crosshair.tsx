import { cn } from "cn";

/** 品牌母题「Scope 准星」：仅 Hero / Section Label / 404 使用（DESIGN_SYSTEM §2） */
export function Crosshair({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 12"
      className={cn("size-3.5 text-accent", className)}
    >
      <path
        d="M6 0.5v3M6 8.5v3M0.5 6h3M8.5 6h3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="6" cy="6" r="0.9" fill="currentColor" />
    </svg>
  );
}
