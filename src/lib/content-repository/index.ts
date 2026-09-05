import { createFixturesRepository } from "./fixtures";
import type { ContentRepository } from "./types";

/**
 * 内容仓库入口（ADR-7）。当前实现：Fixtures（content/ 目录 Markdown + FM）。
 * 未来接入 Unified Admin 时：替换为 DB 只读 / Content Service 适配器，接口不变。
 */
let repository: ContentRepository | null = null;

export function getContentRepository(): ContentRepository {
  repository ??= createFixturesRepository();
  return repository;
}

export type { ContentRepository } from "./types";
