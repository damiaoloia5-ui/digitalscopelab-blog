import type { PostKind } from "@/types/content";

/**
 * Front matter 内容校验（Phase 6.3.1 / P0-1）。
 *
 * 背景：`title: Devlog #07 · …` 这类**未加引号且含 `#`** 的 YAML 值，
 * `#` 后内容会被当作注释丢弃，gray-matter 解析结果退化为 "Devlog"——
 * 污染页面 title / og:title / H1 / RSS / sitemap / JSON-LD，且会经
 * import-markdown upsert 进 MySQL。
 *
 * 本模块是唯一校验实现；`scripts/import-markdown.mjs` 内联同一份逻辑
 * （脚本无法直接 import TS，两处以用例 frontmatter.test.ts 对齐）。
 */

const KIND_NAMES: Record<PostKind, string> = {
  article: "article",
  note: "note",
  devlog: "devlog",
};

/** 原始文件中「未加引号且含 # 的 title 行」——注释截断的直接证据 */
const UNQUOTED_HASH_TITLE = /^title:[ \t]+(?!"|')[^\n]*#/m;

export function hasUnquotedHashTitle(raw: string): boolean {
  return UNQUOTED_HASH_TITLE.test(raw);
}

/**
 * 校验解析后的 title；违规抛错（context 用于定位文件）。
 * 规则：非空 → 不过短 → 不等于 kind 名（YAML 截断的典型残留）。
 */
export function validatePostTitle(
  title: string,
  kind: PostKind,
  context: string,
): void {
  const trimmed = title.trim();
  if (trimmed.length === 0) {
    throw new Error(`[${context}] frontmatter title 为空`);
  }
  if (trimmed.length < 4) {
    throw new Error(
      `[${context}] frontmatter title 过短（"${trimmed}"，<4 字符）——疑似解析异常`,
    );
  }
  if (trimmed.toLowerCase() === KIND_NAMES[kind]) {
    throw new Error(
      `[${context}] frontmatter title 等于 kind 名 "${trimmed}"——` +
        `疑似未加引号的 # 触发 YAML 注释截断（title 含 # 时必须加引号）`,
    );
  }
}

/** 组合入口：原始文本 + 解析结果双重校验（fixtures / import 共用语义） */
export function validatePostFrontmatter(
  raw: string,
  title: string,
  kind: PostKind,
  context: string,
): void {
  if (hasUnquotedHashTitle(raw)) {
    throw new Error(
      `[${context}] title 行未加引号且含 "#"——YAML 会把 # 后内容当注释丢弃，` +
        `请写成 title: "完整标题"`,
    );
  }
  validatePostTitle(title, kind, context);
}
