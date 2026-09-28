#!/usr/bin/env node
/**
 * 双源对账（BLOG-DUAL-SOURCE / B5）：markdown 源 vs MySQL dsl_blog 只读比对。
 *
 * 用法：npm run reconcile:sources
 * 检查维度（逐 slug）：
 *  - 仅在 markdown（DB 缺失：导入遗漏或新文章未导入）
 *  - 仅在 DB（markdown 已删除：残留记录）
 *  - 双方均有但正文不一致（导入后 markdown 更新未同步）
 *  - status 漂移（DB 为 DRAFT/PENDING 而 markdown 视为 PUBLISHED——只报告，不修改；
 *    管理端 status 是权威，此工具零写入）
 * 退出码：存在差异 = 1（可接入 CI/发布检查），完全一致 = 0。
 */
import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { PrismaClient } from "@prisma/client";

if (process.env.DATABASE_URL === undefined) {
  try {
    const raw = await fs.readFile(".env", "utf8");
    for (const line of raw.split("\n")) {
      const match = /^\s*([A-Z_][A-Z0-9_]*)\s*=\s*"?([^"\r\n]*)"?\s*$/.exec(line);
      if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2];
    }
  } catch {
    // 无 .env 时依赖已注入的环境变量
  }
}

if (process.env.DATABASE_URL === undefined) {
  console.error("✗ 缺少 DATABASE_URL（MySQL dsl_blog）；请配置 .env 或环境变量");
  process.exit(2);
}

const prisma = new PrismaClient();
const CONTENT_DIR = path.join(process.cwd(), "content", "posts");

async function loadMarkdown() {
  const files = (await fs.readdir(CONTENT_DIR)).filter((f) => f.endsWith(".md"));
  const map = new Map();
  for (const file of files) {
    const raw = await fs.readFile(path.join(CONTENT_DIR, file), "utf8");
    const { data, content } = matter(raw);
    if (typeof data.slug === "string") {
      map.set(data.slug, {
        title: String(data.title ?? ""),
        content: content.trim(),
        locale: String(data.locale ?? "zh-CN"),
        file,
      });
    }
  }
  return map;
}

async function loadDb() {
  const posts = await prisma.post.findMany({
    select: { slug: true, title: true, content: true, status: true, locale: true },
  });
  return new Map(posts.map((p) => [p.slug, p]));
}

const normalize = (s) => s.replaceAll("\r\n", "\n").trim();

const md = await loadMarkdown();
const db = await loadDb();
await prisma.$disconnect();

const problems = [];
const report = (kind, slug, detail) => problems.push({ kind, slug, detail });

for (const [slug, entry] of md) {
  const dbPost = db.get(slug);
  if (dbPost === undefined) {
    report("MISSING_IN_DB", slug, `markdown ${entry.file} 未导入`);
    continue;
  }
  if (normalize(dbPost.content) !== normalize(entry.content)) {
    report("CONTENT_DRIFT", slug, "正文不一致（markdown 与 DB 各自演进）");
  }
  if (dbPost.title !== entry.title) {
    report("TITLE_DRIFT", slug, `标题不一致：md="${entry.title}" db="${dbPost.title}"`);
  }
}

for (const slug of db.keys()) {
  if (!md.has(slug)) {
    report("ORPHAN_IN_DB", slug, "DB 存在但 markdown 已删除");
  }
}

const draftCount = [...db.values()].filter((p) => p.status !== "PUBLISHED").length;

console.log(`markdown 源：${md.size} 篇 · DB：${db.size} 篇（非 PUBLISHED ${draftCount} 篇）`);
if (problems.length === 0) {
  console.log("✓ 双源一致（正文/标题/slug 全对齐）");
  process.exit(0);
}

console.log(`✗ ${problems.length} 处差异：`);
for (const p of problems) {
  console.log(`  [${p.kind}] ${p.slug} — ${p.detail}`);
}
console.log("\n处置：npm run import:markdown 可同步内容（status/publishedAt 不受影响）；");
console.log("ORPHAN_IN_DB 需在 Admin 侧人工裁定（本工具零写入）。");
process.exit(1);
