import {
  CircleAlert,
  Info,
  Lightbulb,
  OctagonAlert,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "cn";

type CalloutVariant = "note" | "tip" | "important" | "warning" | "caution";

const VARIANT_META: Record<
  CalloutVariant,
  { icon: LucideIcon; label: string; className: string }
> = {
  note: {
    icon: Info,
    label: "Note",
    className: "[--callout-fg:var(--info)]",
  },
  tip: {
    icon: Lightbulb,
    label: "Tip",
    className: "[--callout-fg:var(--success)]",
  },
  important: {
    icon: CircleAlert,
    label: "Important",
    className: "[--callout-fg:var(--important)]",
  },
  warning: {
    icon: TriangleAlert,
    label: "Warning",
    className: "[--callout-fg:var(--warning)]",
  },
  caution: {
    icon: OctagonAlert,
    label: "Caution",
    className: "[--callout-fg:var(--danger)]",
  },
};

interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
}

/** 五档语义 Callout，样式统一（READING_EXPERIENCE §3.9） */
export function Callout({
  variant = "note",
  title,
  children,
}: CalloutProps) {
  const meta = VARIANT_META[variant];
  const Icon = meta.icon;

  return (
    <aside
      role="note"
      className={cn(
        "not-prose my-6 flex gap-3 rounded-lg border-l-[3px] border-(--callout-fg) bg-surface p-4",
        meta.className
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-(--callout-fg)" />
      <div className="min-w-0 text-sm leading-relaxed">
        <p
          className="meta-mono uppercase !text-(--callout-fg)"
          style={{ fontSize: "0.7rem" }}
        >
          {title ?? meta.label}
        </p>
        <div className="mt-1.5 text-text-secondary [&_code]:text-foreground">
          {children}
        </div>
      </div>
    </aside>
  );
}
