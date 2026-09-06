import type { Locale } from "@/lib/i18n/dictionaries";

import { createDbRepository } from "./db";
import { createFixturesRepository } from "./fixtures";
import type { ContentRepository } from "./types";

/**
 * 内容仓库入口（ADR-7 / Ecosystem v1 Phase 3）。
 *
 * 数据源选择（CONTENT_SOURCE 环境变量）：
 * - "markdown"（默认）：content/ 目录 Markdown —— 开发 fallback 与 Git 内容备份；
 * - "db"：MySQL dsl_blog 只读（DigitalScope Admin 写入，生产 Source of Truth）。
 * 两种实现共用 store.ts 派生核心，页面零感知。
 *
 * Locale 分库（Phase 8B）：getContentRepository(locale) 按语言返回独立仓库——
 * markdown 源目前全为中文（en-US 返回空库），db 源按 post.locale 过滤。
 * **内容级 locale 独立，绝不机器假翻译**；英文内容出现前 en 列表为空，
 * 页面渲染词典化空态并提供中文树回链。
 */
const repositories = new Map<Locale, ContentRepository>();

export function getContentRepository(locale: Locale = "zh-CN"): ContentRepository {
  let repository = repositories.get(locale);
  if (repository === undefined) {
    repository = createRepository(locale);
    repositories.set(locale, repository);
  }
  return repository;
}

function createRepository(locale: Locale): ContentRepository {
  const source = process.env.CONTENT_SOURCE ?? "markdown";
  if (source === "db") {
    if (process.env.DATABASE_URL === undefined || process.env.DATABASE_URL.length === 0) {
      throw new Error("CONTENT_SOURCE=db 需要 DATABASE_URL（MySQL dsl_blog）");
    }
    return createDbRepository(locale);
  }
  return createFixturesRepository(locale);
}

export type { ContentRepository } from "./types";
