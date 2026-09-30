#!/usr/bin/env node
/**
 * Markdown → MySQL 一次性/可重复导入工具（Ecosystem v1 / Phase 3，ADR-022）。
 *
 * 用法：npm run import:markdown
 * 幂等语义：
 * - 按 slug upsert：首次导入 status=PUBLISHED、publishedAt=frontmatter.date；
 * - 重复执行同步正文与元数据，但**不改写** status/publishedAt（保护后台操作）；
 * - editAt 仅在源文带 updatedDate 时写入；
 * - 分类/标签按名称 upsert；系列与项目先于文章导入；OldSlug 不涉及。
 * 导入后自检：DB 计数与 content/ 文件数一致，缺失/失败项逐条列出。
 */
import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { PrismaClient } from "@prisma/client";

// 轻量 .env 读取（不引入 dotenv 依赖；已有环境变量优先）
if (process.env.DATABASE_URL === undefined) {
  try {
    const raw = await fs.readFile(".env", "utf8");
    for (const line of raw.split("\n")) {
      const match = /^\s*([A-Z_][A-Z0-9_]*)\s*=\s*"?([^"\r\n]*)"?\s*$/.exec(
        line,
      );
      if (match && process.env[match[1]] === undefined)
        process.env[match[1]] = match[2];
    }
  } catch {
    // 无 .env 时依赖已注入的环境变量
  }
}

if (process.env.DATABASE_URL === undefined) {
  console.error(
    "✗ 缺少 DATABASE_URL（MySQL dsl_blog）；请配置 .env 或环境变量",
  );
  process.exit(1);
}

const prisma = new PrismaClient();
const CONTENT_DIR = path.join(process.cwd(), "content");

const KIND_MAP = { article: "ARTICLE", note: "NOTE", devlog: "DEVLOG" };

function slugify(input) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toDateStr(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? "").slice(0, 10);
}

// ---- Front matter 校验（Phase 6.3.1 / P0-1）--------------------------------
// 与 src/lib/content/frontmatter.ts 同一规则（脚本无法 import TS；语义由
// src/lib/content/frontmatter.test.ts 锚定）：坏标题在写库前拒绝，
// 禁止 YAML # 注释截断类污染进入 MySQL。
const UNQUOTED_HASH_TITLE = /^title:[ \t]+(?!"|')[^\n]*#/m;

function validatePostFrontmatter(raw, title, kind) {
  if (UNQUOTED_HASH_TITLE.test(raw)) {
    throw new Error(
      `title 行未加引号且含 "#"——YAML 会把 # 后内容当注释丢弃，请写成 title: "完整标题"`,
    );
  }
  const trimmed = String(title ?? "").trim();
  if (trimmed.length === 0) throw new Error("frontmatter title 为空");
  if (trimmed.length < 4)
    throw new Error(
      `frontmatter title 过短（"${trimmed}"，<4 字符）——疑似解析异常`,
    );
  if (trimmed.toLowerCase() === String(kind ?? "").toLowerCase()) {
    throw new Error(
      `frontmatter title 等于 kind 名 "${trimmed}"——疑似未加引号的 # 触发 YAML 注释截断`,
    );
  }
}

async function readFrontmatter(dir, filename) {
  const raw = await fs.readFile(path.join(dir, filename), "utf8");
  const { data, content } = matter(raw);
  return {
    fm: data,
    content,
    raw,
    slug: String(data.slug ?? filename.replace(/\.md$/, "")),
  };
}

async function importSeries() {
  const dir = path.join(CONTENT_DIR, "series");
  let count = 0;
  for (const file of (await fs.readdir(dir)).filter((f) => f.endsWith(".md"))) {
    const { fm, slug } = await readFrontmatter(dir, file);
    await prisma.series.upsert({
      where: { slug },
      create: {
        slug,
        title: String(fm.title ?? slug),
        description: String(fm.description ?? ""),
        total: Number(fm.total ?? 0),
      },
      update: {
        title: String(fm.title ?? slug),
        description: String(fm.description ?? ""),
        total: Number(fm.total ?? 0),
      },
    });
    count += 1;
  }
  return count;
}

async function importProjects() {
  const dir = path.join(CONTENT_DIR, "projects");
  let count = 0;
  for (const file of (await fs.readdir(dir)).filter((f) => f.endsWith(".md"))) {
    const { fm, slug } = await readFrontmatter(dir, file);
    const status = ["ACTIVE", "PAUSED", "COMPLETED"].includes(String(fm.status))
      ? fm.status
      : "ACTIVE";
    const data = {
      name: String(fm.name ?? slug),
      tagline: String(fm.tagline ?? ""),
      description: String(fm.description ?? ""),
      repoUrl: fm.repoUrl ? String(fm.repoUrl) : null,
      status,
      startedAt: fm.startedAt ? new Date(toDateStr(fm.startedAt)) : null,
    };
    await prisma.project.upsert({
      where: { slug },
      create: { slug, ...data },
      update: data,
    });
    count += 1;
  }
  return count;
}

async function importPosts() {
  const dir = path.join(CONTENT_DIR, "posts");
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".md"));
  const imported = [];
  const failed = [];

  for (const file of files) {
    try {
      const { fm, content, raw, slug } = await readFrontmatter(dir, file);
      const kindKey = String(fm.kind ?? "article");
      const kind = KIND_MAP[kindKey] ?? "ARTICLE";
      // Phase 6.3.1：坏标题在写库前拒绝（与 src/lib/content/frontmatter.ts 同规则）
      validatePostFrontmatter(raw, fm.title, kindKey);
      const categoryName = String(fm.category ?? "Notes");
      const categorySlug = slugify(categoryName);
      const category = await prisma.category.upsert({
        where: { slug: categorySlug },
        create: { name: categoryName, slug: categorySlug },
        update: {},
      });

      const tagNames = (Array.isArray(fm.tags) ? fm.tags : [])
        .map(String)
        .filter((t) => t.trim().length > 0);
      const tagCreates = [];
      for (const [index, name] of tagNames.entries()) {
        const tagSlug = slugify(name);
        await prisma.tag.upsert({
          where: { slug: tagSlug },
          create: { name: name.trim(), slug: tagSlug },
          update: {},
        });
        tagCreates.push({ tag: { connect: { slug: tagSlug } }, order: index });
      }

      let seriesCreate;
      if (fm.series) {
        const seriesSlug = String(fm.series);
        const series = await prisma.series.findUnique({
          where: { slug: seriesSlug },
        });
        if (series === null) throw new Error(`系列不存在：${seriesSlug}`);
        seriesCreate = {
          seriesId: series.id,
          order: Number(fm.seriesOrder ?? 999),
        };
      }

      let projectConnect;
      if (fm.project) {
        const project = await prisma.project.findUnique({
          where: { slug: String(fm.project) },
        });
        if (project === null) throw new Error(`项目不存在：${fm.project}`);
        projectConnect = project.id;
      }

      const publishedAt = new Date(toDateStr(fm.date));
      const editAt =
        (fm.updatedDate ?? fm.updated)
          ? new Date(toDateStr(fm.updatedDate ?? fm.updated))
          : null;
      const base = {
        title: String(fm.title ?? slug),
        description: String(fm.description ?? ""),
        content,
        kind,
        locale: "zh-CN",
        featured: Boolean(fm.featured),
        pinned: Boolean(fm.pinned),
        version: fm.version ? String(fm.version) : null,
        milestone: fm.milestone ? String(fm.milestone) : null,
        releaseUrl: fm.releaseUrl ? String(fm.releaseUrl) : null,
        category: { connect: { id: category.id } },
        ...(projectConnect !== undefined
          ? { project: { connect: { id: projectConnect } } }
          : {}),
        ...(editAt !== null ? { editAt } : {}),
      };
      // create 分支不接受 deleteMany（无既有关系可删），update 分支需要先清空再重建
      const relations = {
        tags: tagCreates.length > 0 ? { create: tagCreates } : undefined,
        ...(seriesCreate !== undefined
          ? { seriesItems: { create: seriesCreate } }
          : {}),
      };
      const relationsUpdate = {
        tags: { deleteMany: {}, create: tagCreates },
        seriesItems:
          seriesCreate !== undefined
            ? { deleteMany: {}, create: seriesCreate }
            : { deleteMany: {} },
      };

      await prisma.post.upsert({
        // BLOG-TRANSLATION：slug 唯一性已放宽为 (locale, slug)——复合唯一名 locale_slug
        where: { locale_slug: { locale: "zh-CN", slug } },
        create: {
          slug,
          ...base,
          ...relations,
          status: "PUBLISHED",
          publishedAt,
        },
        // 重复执行：同步内容与元数据，但不改写 status/publishedAt（保护后台操作）
        update: { ...base, ...relationsUpdate },
      });
      imported.push(slug);
    } catch (error) {
      failed.push(
        `${file}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
  return { imported, failed };
}

async function main() {
  console.log("==> 导入 content/ → MySQL dsl_blog（幂等 upsert）");
  const series = await importSeries();
  const projects = await importProjects();
  const { imported, failed } = await importPosts();

  const [dbPosts, dbSeries, dbProjects] = await Promise.all([
    prisma.post.count(),
    prisma.series.count(),
    prisma.project.count(),
  ]);
  console.log(
    `系列 ${series} → DB ${dbSeries}；项目 ${projects} → DB ${dbProjects}；文章 ${imported.length} → DB ${dbPosts}`,
  );
  if (failed.length > 0) {
    console.error(`✗ ${failed.length} 篇导入失败：`);
    for (const item of failed) console.error(`  - ${item}`);
    process.exitCode = 1;
  } else {
    console.log("✓ 导入完成，无失败项");
  }
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
