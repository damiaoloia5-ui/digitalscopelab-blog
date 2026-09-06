import { PrismaClient } from "@prisma/client";

import { renderMarkdown } from "@/lib/content/markdown";
import type { PostKind, PostSummary } from "@/types/content";

import { ContentStore, createStoreRepository } from "./store";
import type { ContentRepository } from "./types";

/**
 * DB 适配器：从 MySQL dsl_blog 只读已发布内容（Ecosystem v1 / Phase 3，ADR-022）。
 *
 * - 写侧由 DigitalScope Admin 承担；本仓库只读（PUBLIC_READ_ROLE）；
 * - 公开端默认只读取 locale=zh-CN + status=PUBLISHED（中文优先受众，D12）；
 * - 派生逻辑与 Fixtures 共用 store.ts，保证两种来源输出一致；
 * - 内容更新随构建传播（发布 → 重建由部署管线触发）。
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

let storePromise: Promise<ContentStore> | null = null;

async function loadStore(): Promise<ContentStore> {
  const store = new ContentStore();

  const [posts, seriesRows, projectRows] = await Promise.all([
    prisma.post.findMany({
      where: { status: "PUBLISHED", locale: "zh-CN" },
      include: {
        category: { select: { name: true, slug: true } },
        tags: {
          orderBy: { order: "asc" },
          include: { tag: { select: { name: true, slug: true } } },
        },
        seriesItems: { select: { order: true, series: { select: { slug: true } } } },
        project: { select: { slug: true } },
      },
    }),
    prisma.series.findMany(),
    prisma.project.findMany(),
  ]);

  for (const post of posts) {
    const rendered = await renderMarkdown(post.content);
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
      readingMinutes: rendered.readingMinutes,
      wordCount: rendered.wordCount,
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

  for (const s of seriesRows) {
    store.series.push({
      slug: s.slug,
      title: s.title,
      description: s.description ?? "",
      total: s.total,
    });
  }

  for (const p of projectRows) {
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

function getStore(): Promise<ContentStore> {
  storePromise ??= loadStore();
  return storePromise;
}

export function createDbRepository(): ContentRepository {
  return createStoreRepository(getStore);
}

export async function disconnectDbRepository(): Promise<void> {
  await prisma.$disconnect();
}
