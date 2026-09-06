import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { renderMarkdown } from "@/lib/content/markdown";
import type {
  ArchiveYear,
  CategoryDetail,
  PostDetail,
  PostKind,
  PostSummary,
  ProjectDetail,
  ProjectSummary,
  SearchHit,
  SeriesDetail,
  SeriesSummary,
  TagDetail,
} from "@/types/content";
import { postHref } from "@/types/content";
import type { ContentRepository } from "./types";

/**
 * Fixtures 适配器：从 content/ 目录读取 Markdown + Front Matter（内容交换格式，
 * CONTENT_MODEL §6）。未来 Unified Admin 落地后替换为 DB/Service 适配器，接口不变。
 */

interface PostFile {
  summary: PostSummary;
  markdown: string;
}

interface SeriesFile {
  slug: string;
  title: string;
  description: string;
  total: number;
}

interface ProjectFile {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  repoUrl?: string;
  status: ProjectSummary["status"];
  startedAt?: string;
}

const CONTENT_DIR = path.join(process.cwd(), "content");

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
  fm: Record<string, unknown>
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

let storePromise: Promise<Store> | null = null;

class Store {
  posts: PostFile[] = [];
  series: SeriesFile[] = [];
  projects: ProjectFile[] = [];

  get sortedPosts(): PostFile[] {
    return [...this.posts].sort((a, b) => b.summary.date.localeCompare(a.summary.date));
  }

  seriesBySlug(slug: string): SeriesFile | undefined {
    return this.series.find((s) => s.slug === slug);
  }

  projectBySlug(slug: string): ProjectFile | undefined {
    return this.projects.find((p) => p.slug === slug);
  }
}

async function loadStore(): Promise<Store> {
  const store = new Store();

  const postsDir = path.join(CONTENT_DIR, "posts");
  for (const file of await fs.readdir(postsDir)) {
    if (!file.endsWith(".md")) continue;
    const raw = await fs.readFile(path.join(postsDir, file), "utf8");
    const { data, content } = matter(raw);
    const fm = data as Record<string, unknown>;

    const categoryName = String(fm.category ?? "Notes");
    const tags = Array.isArray(fm.tags) ? fm.tags.map(String) : [];

    // 渲染与派生数据
    const rendered = await renderMarkdown(content);

    const summary: PostSummary = {
      slug: String(fm.slug ?? file.replace(/\.md$/, "")),
      title: String(fm.title ?? "Untitled"),
      description: String(fm.description ?? ""),
      kind: (["article", "note", "devlog"].includes(String(fm.kind))
        ? fm.kind
        : "article") as PostKind,
      date: toDateStr(fm.date),
      updatedDate: resolveUpdatedDate(fm),
      readingMinutes: rendered.readingMinutes,
      wordCount: rendered.wordCount,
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
    const { data } = matter(await fs.readFile(path.join(seriesDir, file), "utf8"));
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
    const { data } = matter(await fs.readFile(path.join(projectsDir, file), "utf8"));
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

function getStore(): Promise<Store> {
  storePromise ??= loadStore();
  return storePromise;
}

async function buildPostDetail(
  store: Store,
  post: PostFile
): Promise<PostDetail> {
  const rendered = await renderMarkdown(post.markdown);
  const byKind = store.sortedPosts.filter(
    (p) => p.summary.kind === post.summary.kind
  );
  const idx = byKind.findIndex((p) => p.summary.slug === post.summary.slug);
  const prev = byKind[idx + 1]?.summary;
  const next = byKind[idx - 1]?.summary;

  let series: PostDetail["series"];
  if (post.summary.seriesSlug) {
    const s = store.seriesBySlug(post.summary.seriesSlug);
    const members = store.posts
      .filter((p) => p.summary.seriesSlug === post.summary.seriesSlug)
      .sort((a, b) => (a.summary.seriesOrder ?? 0) - (b.summary.seriesOrder ?? 0));
    const myIdx = members.findIndex((p) => p.summary.slug === post.summary.slug);
    series = {
      slug: post.summary.seriesSlug,
      title: s?.title ?? post.summary.seriesSlug,
      order: post.summary.seriesOrder ?? myIdx + 1,
      total: s && s.total > 0 ? s.total : members.length,
      prev: members[myIdx - 1]
        ? { slug: members[myIdx - 1].summary.slug, title: members[myIdx - 1].summary.title }
        : undefined,
      next: members[myIdx + 1]
        ? { slug: members[myIdx + 1].summary.slug, title: members[myIdx + 1].summary.title }
        : undefined,
    };
  }

  return {
    ...post.summary,
    contentHtml: rendered.html,
    toc: rendered.toc,
    hasMath: rendered.hasMath,
    hasMermaid: rendered.hasMermaid,
    series,
    prev: prev ? { slug: prev.slug, title: prev.title } : undefined,
    next: next ? { slug: next.slug, title: next.title } : undefined,
    related: relatedPosts(store, post),
  };
}

function relatedPosts(store: Store, post: PostFile): PostSummary[] {
  return store.posts
    .filter((p) => p.summary.slug !== post.summary.slug)
    .map((p) => {
      let score = 0;
      if (p.summary.category.slug === post.summary.category.slug) score += 2;
      score += p.summary.tags.filter((t) =>
        post.summary.tags.some((pt) => pt.slug === t.slug)
      ).length;
      return { p, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.p.summary.date.localeCompare(a.p.summary.date))
    .slice(0, 3)
    .map(({ p }) => p.summary);
}

function seriesSummary(store: Store, s: SeriesFile): SeriesSummary {
  const members = store.posts.filter((p) => p.summary.seriesSlug === s.slug);
  return {
    slug: s.slug,
    title: s.title,
    description: s.description,
    publishedCount: members.length,
    totalCount: s.total > 0 ? s.total : members.length,
    latestDate: members
      .map((m) => m.summary.date)
      .sort()
      .at(-1) ?? "",
  };
}

class FixturesRepository implements ContentRepository {
  async getFeaturedPosts(limit = 3): Promise<PostSummary[]> {
    const store = await getStore();
    return store.sortedPosts
      .filter((p) => p.summary.featured)
      .slice(0, limit)
      .map((p) => p.summary);
  }

  async getLatestPosts(limit = 10): Promise<PostSummary[]> {
    const store = await getStore();
    return store.sortedPosts.slice(0, limit).map((p) => p.summary);
  }

  async getAllPosts(): Promise<PostSummary[]> {
    const store = await getStore();
    return store.sortedPosts.map((p) => p.summary);
  }

  async getPostsByKind(kind: PostKind): Promise<PostSummary[]> {
    const store = await getStore();
    return store.sortedPosts
      .filter((p) => p.summary.kind === kind)
      .map((p) => p.summary);
  }

  async getPostBySlug(slug: string): Promise<PostDetail | null> {
    const store = await getStore();
    const post = store.posts.find((p) => p.summary.slug === slug);
    return post ? buildPostDetail(store, post) : null;
  }

  async getSeries(): Promise<SeriesSummary[]> {
    const store = await getStore();
    return store.series
      .map((s) => seriesSummary(store, s))
      .sort((a, b) => b.latestDate.localeCompare(a.latestDate));
  }

  async getSeriesBySlug(slug: string): Promise<SeriesDetail | null> {
    const store = await getStore();
    const s = store.seriesBySlug(slug);
    if (!s) return null;
    const members = store.posts
      .filter((p) => p.summary.seriesSlug === slug)
      .sort((a, b) => (a.summary.seriesOrder ?? 0) - (b.summary.seriesOrder ?? 0));
    const total = s.total > 0 ? s.total : members.length;
    const items = Array.from({ length: total }, (_, i) => {
      const published = members[i];
      return {
        order: i + 1,
        published: Boolean(published),
        post: published?.summary,
      };
    });
    return { ...seriesSummary(store, s), items };
  }

  async getProjects(): Promise<ProjectSummary[]> {
    const store = await getStore();
    return store.projects.map((p) => {
      const devlogs = store.sortedPosts.filter(
        (d) => d.summary.kind === "devlog" && d.summary.projectSlug === p.slug
      );
      return {
        slug: p.slug,
        name: p.name,
        tagline: p.tagline,
        description: p.description,
        repoUrl: p.repoUrl,
        status: p.status,
        startedAt: p.startedAt,
        devlogCount: devlogs.length,
        latestDevlogDate: devlogs[0]?.summary.date,
      };
    });
  }

  async getProjectBySlug(slug: string): Promise<ProjectDetail | null> {
    const all = await this.getProjects();
    const project = all.find((p) => p.slug === slug);
    if (!project) return null;
    const devlogs = await this.getPostsByKind("devlog");
    return {
      ...project,
      devlogs: devlogs.filter((d) => d.projectSlug === slug),
    };
  }

  async getTags(): Promise<TagDetail[]> {
    const store = await getStore();
    const map = new Map<string, TagDetail>();
    for (const p of store.posts) {
      for (const tag of p.summary.tags) {
        const entry = map.get(tag.slug) ?? {
          ...tag,
          description: "",
          count: 0,
          posts: [],
        };
        entry.count += 1;
        entry.posts.push(p.summary);
        map.set(tag.slug, entry);
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }

  async getPostsByTag(slug: string): Promise<TagDetail | null> {
    const tags = await this.getTags();
    return tags.find((t) => t.slug === slug) ?? null;
  }

  async getCategories(): Promise<CategoryDetail[]> {
    const store = await getStore();
    const map = new Map<string, CategoryDetail>();
    for (const p of store.posts) {
      const c = p.summary.category;
      const entry = map.get(c.slug) ?? {
        ...c,
        description: "",
        count: 0,
        posts: [],
      };
      entry.count += 1;
      entry.posts.push(p.summary);
      map.set(c.slug, entry);
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }

  async getPostsByCategory(slug: string): Promise<CategoryDetail | null> {
    const cats = await this.getCategories();
    return cats.find((c) => c.slug === slug) ?? null;
  }

  async getArchive(): Promise<ArchiveYear[]> {
    const store = await getStore();
    const years = new Map<string, Map<string, PostSummary[]>>();
    for (const p of store.sortedPosts) {
      const year = p.summary.date.slice(0, 4);
      const month = p.summary.date.slice(0, 7);
      const months = years.get(year) ?? new Map();
      const list = months.get(month) ?? [];
      list.push(p.summary);
      months.set(month, list);
      years.set(year, months);
    }
    return [...years.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([year, months]) => ({
        year,
        months: [...months.entries()]
          .sort((a, b) => b[0].localeCompare(a[0]))
          .map(([month, posts]) => ({ month, posts })),
        count: [...months.values()].reduce((n, list) => n + list.length, 0),
      }));
  }

  async search(
    query: string,
    opts?: { kind?: PostKind | "all"; limit?: number }
  ): Promise<SearchHit[]> {
    const store = await getStore();
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const limit = opts?.limit ?? 10;
    const kind = opts?.kind ?? "all";

    const hits: (SearchHit & { score: number })[] = [];

    for (const p of store.posts) {
      if (kind !== "all" && p.summary.kind !== kind) continue;
      const title = p.summary.title.toLowerCase();
      const desc = p.summary.description.toLowerCase();
      const tags = p.summary.tags.map((t) => t.name).join(" ").toLowerCase();
      const cat = p.summary.category.name.toLowerCase();
      let score = 0;
      if (title.includes(q)) score += 10;
      if (desc.includes(q)) score += 4;
      if (tags.includes(q)) score += 3;
      if (cat.includes(q)) score += 2;
      if (p.markdown.toLowerCase().includes(q)) score += 1;
      if (score === 0) continue;
      hits.push({
        slug: p.summary.slug,
        title: p.summary.title,
        description: p.summary.description,
        kind: p.summary.kind,
        url: postHref(p.summary),
        date: p.summary.date,
        score,
      });
    }

    for (const s of store.series) {
      const hay = `${s.title} ${s.description}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          slug: s.slug,
          title: s.title,
          description: s.description,
          kind: "series",
          url: `/series/${s.slug}`,
          date: seriesSummary(store, s).latestDate,
          score: 6,
        });
      }
    }

    return hits
      .sort((a, b) => b.score - a.score || b.date.localeCompare(a.date))
      .slice(0, limit)
      .map((h) => ({
        slug: h.slug,
        title: h.title,
        description: h.description,
        kind: h.kind,
        url: h.url,
        date: h.date,
      }));
  }
}

export function createFixturesRepository(): ContentRepository {
  return new FixturesRepository();
}
