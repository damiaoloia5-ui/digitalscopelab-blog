import type { Metadata } from "next";

import type { Locale } from "./dictionaries";

/**
 * Locale 路由（Ecosystem v1 / Phase 8B）：
 * - zh-CN 树：现有 (public) 路由，URL 无前缀（默认语言，x-default）；
 * - en-US 树：/en/... 镜像路由（src/app/en/，纯 SSG，dynamicParams=false）。
 */

/** locale 路由前缀：en-US 挂 /en，zh-CN 保持无前缀 */
export function localePath(locale: Locale, path: string): string {
  if (locale === "en-US") return path === "/" ? "/en" : `/en${path}`;
  return path;
}

/** og:locale 用下划线格式（zh_CN / en_US） */
export function ogLocale(locale: Locale): string {
  return locale.replace("-", "_");
}

/** 对侧语言（zh-CN ↔ en-US） */
export function otherLocale(locale: Locale): Locale {
  return locale === "zh-CN" ? "en-US" : "zh-CN";
}

/** 详情路由分段（语言切换回退判定用） */
const DETAIL_RE = /^\/(articles|notes|devlogs|series|projects|tags|categories)\/[^/]+/;

/**
 * 语言切换目标路径（路由保持，Reader Polish v1.0）：
 * 1. 详情页且存在真实对照内容 → 精确互跳（switchMap，构建期已验证双侧存在）；
 * 2. 详情页但无对照内容 → 对侧语言的分区列表页（不 404、不跳首页）；
 * 3. UI 页（列表/About/Search/…）→ 前缀映射（两棵树必然同时存在）。
 */
export function switchTarget(
  pathname: string,
  locale: Locale,
  switchMap: Record<string, string>,
): string {
  const exact = switchMap[pathname];
  if (exact) return exact;

  const other = otherLocale(locale);
  const base = locale === "en-US" ? pathname.replace(/^\/en(?=\/|$)/, "") : pathname;
  const detail = base.match(DETAIL_RE);
  if (detail) return localePath(other, `/${detail[1]}`);
  return localePath(other, base === "" ? "/" : base);
}

/**
 * 站点级 UI 页（列表 / about / search / archive 等）的 canonical + hreflang：
 * zh-CN / en-US / x-default 指向对应树（两棵树必然同时存在）。
 */
export function uiAlternates(
  locale: Locale,
  path: string,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: localePath(locale, path),
    languages: {
      "zh-CN": localePath("zh-CN", path),
      "en-US": localePath("en-US", path),
      "x-default": localePath("zh-CN", path),
    },
  };
}

/**
 * 内容详情页（[slug]）的 canonical + hreflang：
 * 对侧语言的等价页面**仅在存在真实对应内容时**输出（内容级 locale 独立，
 * 不做机器假翻译）；x-default 始终指向 zh-CN 树（默认语言）。
 */
export function contentAlternates(
  locale: Locale,
  path: string,
  hasCounterpart: boolean,
): NonNullable<Metadata["alternates"]> {
  const languages: Record<string, string> = {};
  // 自身语言必然存在
  languages[locale] = localePath(locale, path);
  // 对侧语言仅在存在真实对应内容时输出（不输出机器假翻译的等价页）
  const other = otherLocale(locale);
  if (hasCounterpart) {
    languages[other] = localePath(other, path);
  }
  // x-default 指向默认语言树（zh-CN）
  languages["x-default"] = localePath("zh-CN", path);
  return { canonical: localePath(locale, path), languages };
}
