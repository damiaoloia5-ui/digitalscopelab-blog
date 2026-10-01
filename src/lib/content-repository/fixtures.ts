import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { calculateReadingMinutes } from "@/lib/content/markdown";
import { validatePostFrontmatter } from "@/lib/content/frontmatter";
import type { Locale } from "@/lib/i18n/dictionaries";
import type { PostKind, PostSummary, ProjectSummary } from "@/types/content";

import { ContentStore, createStoreRepository } from "./store";
import type { ContentRepository } from "./types";

/**
 * Fixtures 适配器：从 content/ 目录读取 Markdown + Front Matter（内容交换格式，
 * CONTENT_MODEL §6）。作为开发 fallback 与 Git 内容备份长期保留（ADR-022）；
 * 派生逻辑与 DB 适配器共用 store.ts。
 *
 * Locale（Phase 8B）：content/ 的 Markdown 目前**全部为中文**（无 locale
 * front matter），因此 en-US 返回空库——系列/项目/标签/分类/归档随之为空。
 * 绝不把中文内容机器假翻译成英文；未来引入英文 Markdown 后，
 * 可按 front matter locale 或子目录在此分流。
 */

/** gray-matter 会把 YAML 日期解析为 Date 对象，统一归一化为 YYYY-MM-DD */
function toDateStr(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? "1970-01-01").slice(0, 10);
}

/**
 * 更新时间解析：规范字段为 updatedDate；updated 是旧数据的兼容别名，
 * 读取侧长期接受（CONTENT_MODEL §6），新内容一律使用 updatedDate。
 */
export function resolveUpdatedDate(
  fm: Record<string, unknown>,
): string | undefined {
  const raw = fm.updatedDate ?? fm.updated;
  return raw ? toDateStr(raw) : undefined;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const CONTENT_DIR = path.join(process.cwd(), "content");

const storePromises = new Map<Locale, Promise<ContentStore>>();

async function loadStore(): Promise<ContentStore> {
  const store = new ContentStore();

  const postsDir = path.join(CONTENT_DIR, "posts");
  for (const file of await fs.readdir(postsDir)) {
    if (!file.endsWith(".md")) continue;
    const raw = await fs.readFile(path.join(postsDir, file), "utf8");
    const { data, content } = matter(raw);
    const fm = data as Record<string, unknown>;

    const kind = (
      ["article", "note", "devlog"].includes(String(fm.kind))
        ? fm.kind
        : "article"
    ) as PostKind;

    // Phase 6.3.1 / P0-1：坏标题在加载期拒绝（YAML # 截断 / 空 / 过短 / 等于 kind）
    validatePostFrontmatter(raw, String(fm.title ?? ""), kind, `posts/${file}`);

    const categoryName = String(fm.category ?? "Notes");
    const tags = Array.isArray(fm.tags) ? fm.tags.map(String) : [];

    // 列表统计：正则估算（与 renderMarkdown 内部同函数，数字一致）——
    // 服务器内存优化轮：不在加载期跑完整渲染管线，正文按需渲染
    const stats = calculateReadingMinutes(content);

    const summary: PostSummary = {
      slug: String(fm.slug ?? file.replace(/\.md$/, "")),
      title: String(fm.title ?? "Untitled"),
      description: String(fm.description ?? ""),
      kind,
      date: toDateStr(fm.date),
      updatedDate: resolveUpdatedDate(fm),
      readingMinutes: stats.minutes,
      wordCount: stats.wordCount,
      category: { name: categoryName, slug: slugify(categoryName) },
      tags: tags.map((t) => ({ name: t, slug: slugify(t) })),
      featured: Boolean(fm.featured),
      pinned: Boolean(fm.pinned),
      seriesSlug: fm.series ? String(fm.series) : undefined,
      seriesOrder: fm.seriesOrder ? Number(fm.seriesOrder) : undefined,
      projectSlug: fm.project ? String(fm.project) : undefined,
      version: fm.version ? String(fm.version) : undefined,
      milestone: fm.milestone ? String(fm.milestone) : undefined,
      releaseUrl: fm.releaseUrl ? String(fm.releaseUrl) : undefined,
    };

    store.posts.push({ summary, markdown: content });
  }

  const seriesDir = path.join(CONTENT_DIR, "series");
  for (const file of await fs.readdir(seriesDir)) {
    if (!file.endsWith(".md")) continue;
    const { data } = matter(
      await fs.readFile(path.join(seriesDir, file), "utf8"),
    );
    const fm = data as Record<string, unknown>;
    store.series.push({
      slug: String(fm.slug ?? file.replace(/\.md$/, "")),
      title: String(fm.title ?? "Untitled"),
      description: String(fm.description ?? ""),
      total: Number(fm.total ?? 0),
    });
  }

  const projectsDir = path.join(CONTENT_DIR, "projects");
  for (const file of await fs.readdir(projectsDir)) {
    if (!file.endsWith(".md")) continue;
    const { data } = matter(
      await fs.readFile(path.join(projectsDir, file), "utf8"),
    );
    const fm = data as Record<string, unknown>;
    store.projects.push({
      slug: String(fm.slug ?? file.replace(/\.md$/, "")),
      name: String(fm.name ?? "Untitled"),
      tagline: String(fm.tagline ?? ""),
      description: String(fm.description ?? ""),
      repoUrl: fm.repoUrl ? String(fm.repoUrl) : undefined,
      status: (["ACTIVE", "PAUSED", "COMPLETED"].includes(String(fm.status))
        ? fm.status
        : "ACTIVE") as ProjectSummary["status"],
      startedAt: fm.startedAt ? toDateStr(fm.startedAt) : undefined,
    });
  }

  return store;
}

function getStore(locale: Locale): Promise<ContentStore> {
  let storePromise = storePromises.get(locale);
  if (storePromise === undefined) {
    // en-US：content/ 无英文内容，返回空库（空态由 UI 层词典化呈现）
    storePromise =
      locale === "zh-CN" ? loadStore() : Promise.resolve(new ContentStore());
    storePromises.set(locale, storePromise);
  }
  return storePromise;
}

export function createFixturesRepository(
  locale: Locale = "zh-CN",
): ContentRepository {
  return createStoreRepository(() => getStore(locale));
}
