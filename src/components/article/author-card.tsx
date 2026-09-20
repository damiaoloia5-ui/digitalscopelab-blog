import Link from "next/link";

import { siteConfig } from "@/lib/config";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { localePath } from "@/lib/i18n/routing";

/**
 * 作者署名区块（Phase 6.3.3）。
 * 头像为品牌首字母 monogram（SVG）——不虚构真人照片；身份信息全部来自
 * siteConfig（真实 GitHub org），与 Person JSON-LD 同源。
 */
export function AuthorCard({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const initials = siteConfig.author.name
    .split(/[\s-]+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside
      aria-label={dict.authorCard.label}
      className="not-prose flex flex-wrap items-center gap-4 rounded-lg border bg-surface p-5 sm:flex-nowrap"
    >
      <span
        aria-hidden
        className="flex size-12 shrink-0 items-center justify-center rounded-full border border-border-strong bg-accent-subtle font-mono text-sm font-bold tracking-widest text-accent"
      >
        {initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className="meta-mono uppercase">{dict.authorCard.label}</p>
        <p className="mt-0.5 font-semibold">{siteConfig.author.name}</p>
        <p className="mt-1 text-sm text-text-secondary">{siteConfig.author.bio}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3 text-sm">
        <Link
          href={localePath(locale, "/articles")}
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          {dict.authorCard.viewAll}
        </Link>
        <a
          href={siteConfig.author.github}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          GitHub ↗
        </a>
      </div>
    </aside>
  );
}
