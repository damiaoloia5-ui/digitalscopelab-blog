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
 */
let repository: ContentRepository | null = null;

export function getContentRepository(): ContentRepository {
  repository ??= createRepository();
  return repository;
}

function createRepository(): ContentRepository {
  const source = process.env.CONTENT_SOURCE ?? "markdown";
  if (source === "db") {
    if (process.env.DATABASE_URL === undefined || process.env.DATABASE_URL.length === 0) {
      throw new Error("CONTENT_SOURCE=db 需要 DATABASE_URL（MySQL dsl_blog）");
    }
    return createDbRepository();
  }
  return createFixturesRepository();
}

export type { ContentRepository } from "./types";
