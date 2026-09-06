import Link from "next/link";
import type { ReactNode } from "react";

import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";

/**
 * en-US 列表为空时的中文树回链（Phase 8B：诚实空态，不做机器假翻译）；
 * zh-CN 为空时不渲染（当前 fixtures 始终有内容）。
 */
export function localeEmptyAction(
  locale: Locale,
  dict: Dictionary,
  zhPath: string,
): ReactNode {
  if (locale !== "en-US") return undefined;
  return (
    <Link
      href={zhPath}
      className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent-hover"
    >
      {dict.empty.viewChinese}
    </Link>
  );
}
