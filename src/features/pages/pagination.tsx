import Link from "next/link";

import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { localePath } from "@/lib/i18n/routing";

/**
 * SSG 列表分页（Phase 6.3.6）。
 *
 * 设计约束：
 * - 每页 PAGE_SIZE 条；页 1 永远是无后缀的基础路由（/articles），
 *   /articles/page/N 仅在内容超出时由 generateStaticParams 生成；
 * - 当前内容量（9 篇）不足一页时 UI 完全不渲染分页导航——少量内容零影响；
 * - dynamicParams=false：未生成的页码一律 404，不产生半成品页。
 */
export const PAGE_SIZE = 10;

export interface Paginated<T> {
  slice: T[];
  page: number;
  totalPages: number;
}

export function paginate<T>(list: readonly T[], page: number): Paginated<T> {
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);
  return {
    slice: list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
    page: current,
    totalPages,
  };
}

/** 页码路由参数 → 合法页码（越界/非数字返回 null，由调用方 notFound） */
export function parsePageParam(raw: string): number | null {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 2 || n > 999) return null;
  return n;
}

export function totalPagesOf(count: number): number {
  return Math.max(1, Math.ceil(count / PAGE_SIZE));
}

/** 生成分页路由静态参数（仅 ≥2 的页；页 1 是基础路由） */
export function pageParams(count: number): { page: string }[] {
  const total = totalPagesOf(count);
  const params: { page: string }[] = [];
  for (let n = 2; n <= total; n += 1) params.push({ page: String(n) });
  return params;
}

export function PaginationNav({
  page,
  totalPages,
  basePath,
  locale,
  dict,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  locale: Locale;
  dict: Dictionary;
}) {
  if (totalPages <= 1) return null;

  const href = (n: number) => (n === 1 ? basePath : `${basePath}/page/${n}`);
  const link =
    "rounded-md border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground";

  return (
    <nav
      aria-label={dict.pagination.aria}
      className="mt-12 flex items-center justify-between gap-3 border-t pt-6"
    >
      {page > 1 ? (
        <Link href={localePath(locale, href(page - 1))} className={link} rel="prev">
          ← {dict.pagination.prev}
        </Link>
      ) : (
        <span />
      )}
      <span className="meta-mono">
        {dict.pagination.page(page)} / {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={localePath(locale, href(page + 1))} className={link} rel="next">
          {dict.pagination.next} →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
