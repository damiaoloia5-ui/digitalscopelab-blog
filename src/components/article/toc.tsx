import type { TableOfContentsItem } from "@/types/content";
import { cn } from "cn";

export interface TocLabels {
  /** nav 的 aria-label（词典化，Phase 8B） */
  navAria: string;
  /** 移动端折叠 summary 文案 */
  toggle: (sections: number) => string;
}

interface TocListProps {
  items: TableOfContentsItem[];
  labels: TocLabels;
  className?: string;
}

export function TocList({ items, labels, className }: TocListProps) {
  return (
    <nav aria-label={labels.navAria} className={className}>
      <p className="meta-mono uppercase">On this page</p>
      <ul className="mt-3 space-y-0.5 text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={cn(
                "toc-link block rounded-xs px-2 py-1.5 leading-snug text-muted-foreground",
                "transition-colors duration-(--duration-fast) hover:bg-accent-subtle hover:text-foreground",
                "focus-visible:outline-2 focus-visible:outline-ring",
                item.level === 3 && "pl-4 text-[0.8125rem]"
              )}
            >
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface TocCollapsibleProps {
  items: TableOfContentsItem[];
  labels: TocLabels;
}

/** 移动端目录：原生 details 折叠，零 JS（滚动同步由 TocSync 驱动） */
export function TocCollapsible({ items, labels }: TocCollapsibleProps) {
  if (items.length === 0) return null;
  return (
    <details className="not-prose -mx-4 rounded-md border px-4 py-3 xl:hidden">
      <summary className="meta-mono cursor-pointer list-none uppercase select-none hover:text-foreground">
        {labels.toggle(items.length)}
      </summary>
      <div className="mt-3">
        <TocList items={items} labels={labels} />
      </div>
    </details>
  );
}
