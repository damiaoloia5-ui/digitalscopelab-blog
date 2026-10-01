import { PrismaClient } from "@prisma/client";

import { calculateReadingMinutes } from "@/lib/content/markdown";
import type { Locale } from "@/lib/i18n/dictionaries";
import type { PostKind, PostSummary } from "@/types/content";

import { ContentStore, createStoreRepository } from "./store";
import type { ContentRepository } from "./types";

/**
 * DB 适配器：从 MySQL dsl_blog 只读已发布内容（Ecosystem v1 / Phase 3，ADR-022）。
 *
 * - 写侧由 DigitalScope Admin 承担；本仓库只读（PUBLIC_READ_ROLE）；
 * - 公开端按 locale + status=PUBLISHED 过滤（默认 zh-CN，中文优先受众，D12；
 *   Phase 8B 起 getContentRepository(locale) 按语言分库，en-US 读 locale=en-US）；
 * - 派生逻辑与 Fixtures 共用 store.ts，保证两种来源输出一致；
 * - 内容更新随构建传播（发布 → 重建由部署管线触发）；
 * - 性能（服务器内存优化轮）：列表统计只用 calculateReadingMinutes 正则
 *   估算（与 renderMarkdown 内部同一函数，数字逐位一致），不再对每篇文章
 *   跑完整 remark/Shiki 渲染管线——启动从 O(N×全管线) 降到 O(N×正则)，
 *   正文 HTML 由详情页按需渲染（store.buildPostDetail）。
 */

const prisma = new PrismaClient();

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const KIND_MAP: Record<string, PostKind> = {
  ARTICLE: "article",
  NOTE: "note",
  DEVLOG: "devlog",
};

const storePromises = new Map<Locale, Promise<ContentStore>>();

async function loadStore(locale: Locale): Promise<ContentStore> {
  const store = new ContentStore();

  const [posts, seriesRows, projectRows] = await Promise.all([
    prisma.post.findMany({
      where: { status: "PUBLISHED", locale },
      include: {
        category: { select: { name: true, slug: true } },
        tags: {
          orderBy: { order: "asc" },
          include: { tag: { select: { name: true, slug: true } } },
        },
        seriesItems: {
          select: { order: true, series: { select: { slug: true } } },
        },
        project: { select: { slug: true } },
      },
    }),
    prisma.series.findMany(),
    prisma.project.findMany(),
  ]);

  for (const post of posts) {
    const stats = calculateReadingMinutes(post.content);
    const seriesEntry = post.seriesItems[0];

    const summary: PostSummary = {
      slug: post.slug,
      title: post.title,
      description: post.description ?? "",
      kind: KIND_MAP[post.kind] ?? "article",
      date: (post.publishedAt ?? post.createdAt).toISOString().slice(0, 10),
      updatedDate:
        post.editAt !== null
          ? post.editAt.toISOString().slice(0, 10)
          : undefined,
      readingMinutes: stats.minutes,
      wordCount: stats.wordCount,
      category: post.category ?? { name: "Notes", slug: slugify("Notes") },
      tags: post.tags.map((entry) => entry.tag),
      featured: post.featured,
      pinned: post.pinned,
      seriesSlug: seriesEntry?.series.slug,
      seriesOrder: seriesEntry?.order,
      projectSlug: post.project?.slug,
      version: post.version ?? undefined,
      milestone: post.milestone ?? undefined,
      releaseUrl: post.releaseUrl ?? undefined,
    };

    store.posts.push({ summary, markdown: post.content });
  }

  // Series / Project 表没有 locale 字段（locale 挂在 Post 上）。
  // zh-CN 保持全量（既有行为不变）；非默认语言（en-US）只保留被该语言
  // post 引用的 series / project，避免中文元数据泄漏到英文树（Phase 8B：
  // 内容级 locale 独立，en 无内容时列表随之为空，不做机器假翻译）。
  const seriesSlugsInLocale = new Set(
    posts.flatMap((p) => p.seriesItems.map((si) => si.series.slug)),
  );
  const projectSlugsInLocale = new Set(
    posts
      .map((p) => p.project?.slug)
      .filter((s): s is string => s !== undefined),
  );

  for (const s of seriesRows) {
    if (locale !== "zh-CN" && !seriesSlugsInLocale.has(s.slug)) continue;
    store.series.push({
      slug: s.slug,
      title: s.title,
      description: s.description ?? "",
      total: s.total,
    });
  }

  for (const p of projectRows) {
    if (locale !== "zh-CN" && !projectSlugsInLocale.has(p.slug)) continue;
    store.projects.push({
      slug: p.slug,
      name: p.name,
      tagline: p.tagline ?? "",
      description: p.description ?? "",
      repoUrl: p.repoUrl ?? undefined,
      status: p.status === "ARCHIVED" ? "COMPLETED" : p.status,
      startedAt: p.startedAt?.toISOString().slice(0, 10),
    });
  }

  return store;
}

function getStore(locale: Locale): Promise<ContentStore> {
  let storePromise = storePromises.get(locale);
  if (storePromise === undefined) {
    storePromise = loadStore(locale);
    storePromises.set(locale, storePromise);
  }
  return storePromise;
}

export function createDbRepository(
  locale: Locale = "zh-CN",
): ContentRepository {
  return createStoreRepository(() => getStore(locale));
}

export async function disconnectDbRepository(): Promise<void> {
  await prisma.$disconnect();
}
