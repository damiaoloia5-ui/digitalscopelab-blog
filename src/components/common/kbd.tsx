import type { ReactNode } from "react";
import { cn } from "cn";

/** 键位提示（⌘K 等）—— 等宽「仪表读数」气质的一部分 */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "meta-mono rounded-xs border bg-muted px-1.5 py-0.5 !text-[0.65rem] !text-muted-foreground",
        className
      )}
    >
      {children}
    </kbd>
  );
}
