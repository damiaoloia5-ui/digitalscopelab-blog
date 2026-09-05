import type { ReactNode } from "react";
import { cn } from "cn";

interface SectionLabelProps {
  index?: string;
  children: ReactNode;
  className?: string;
}

/** `§ 01 · LATEST` 区块标签 —— 品牌母题「Scope 刻度」之一 */
export function SectionLabel({
  index,
  children,
  className,
}: SectionLabelProps) {
  return (
    <div
      className={cn(
        "meta-mono flex items-center gap-2 uppercase",
        "after:h-px after:flex-1 after:bg-border",
        className
      )}
    >
      {index && <span className="text-accent">§ {index}</span>}
      <span>{children}</span>
    </div>
  );
}
