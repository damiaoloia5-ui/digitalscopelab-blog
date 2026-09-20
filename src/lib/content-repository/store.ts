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
 * 内容存储核心：内存 Store + 全部派生逻辑（详情组装/系列/归档/搜索）。
 * Fixtures（Markdown）与 DB（MySQL）两种数据源共用本模块，
 * 保证两种来源的页面输出一致（ADR-7 的单一事实出口）。
 */

export interface PostRecord {
  summary: PostSummary;
  markdown: string;
}

export interface SeriesRecord {
  slug: string;
  title: string;
  description: string;
  total: number;
}

export interface ProjectRecord {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  repoUrl?: string;
  status: ProjectSummary["status"];
  startedAt?: string;
}

export class ContentStore {
  posts: PostRecord[] = [];
  series: SeriesRecord[] = [];
  projects: ProjectRecord[] = [];

  get sortedPosts(): PostRecord[] {
    return [...this.posts].sort((a, b) => b.summary.date.localeCompare(a.summary.date));
  }

  seriesBySlug(slug: string): SeriesRecord | undefined {
    return this.series.find((s) => s.slug === slug);
  }

  projectBySlug(slug: string): ProjectRecord | undefined {
    return this.projects.find((p) => p.slug === slug);
  }
}

async function buildPostDetail(store: ContentStore, post: PostRecord): Promise<PostDetail> {
  const rendered = await renderMarkdown(post.markdown);
  const byKind = store.sortedPosts.filter((p) => p.summary.kind === post.summary.kind);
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

function relatedPosts(store: ContentStore, post: PostRecord): PostSummary[] {
  return store.posts
    .filter((p) => p.summary.slug !== post.summary.slug)
    .map((p) => {
      let score = 0;
      if (p.summary.category.slug === post.summary.category.slug) score += 2;
      score += p.summary.tags.filter((t) =>
        post.summary.tags.some((pt) => pt.slug === t.slug),
      ).length;
      return { p, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.p.summary.date.localeCompare(a.p.summary.date))
    .slice(0, 3)
    .map(({ p }) => p.summary);
}

function seriesSummary(store: ContentStore, s: SeriesRecord): SeriesSummary {
  const members = store.posts.filter((p) => p.summary.seriesSlug === s.slug);
  return {
    slug: s.slug,
    title: s.title,
    description: s.description,
    publishedCount: members.length,
    totalCount: s.total > 0 ? s.total : members.length,
    latestDate:
      members
        .map((m) => m.summary.date)
        .sort()
        .at(-1) ?? "",
  };
}

/** 基于内存 Store 的 ContentRepository 实现（两种数据源共用） */
/**
 * 标签人工描述（Phase 6.3.5 运营位）：按 slug 的诚实一句文案——
 * 描述「这个标签下是什么」，不虚构数据。未登记者回退空串（页面走兜底文案）。
 * DB 源同样生效（派生层共享）；Admin 侧 Tag.description 启用后可迁移至 DB。
 */
const TAG_DESCRIPTIONS: Record<string, string> = {
  canvas: "浏览器 Canvas 渲染：绘制管线、脏矩形重绘与性能工程。",
  diagram: "DigitalScope Diagram 产品的制图引擎与编辑器实现。",
  performance: "性能优化：定位、量测与修复的完整过程记录。",
  linux: "Linux 服务器使用与运维实践。",
  cheatsheet: "速查表：高频命令与配置的即取即用整理。",
  llm: "LLM 应用工程：接入、成本与可靠性。",
  eval: "LLM 评测：为个人项目建立最简可用的评估层。",
  mermaid: "Mermaid 图表：渲染、主题化与工程集成。",
  css: "CSS 与设计系统：主题、排版与视觉细节。",
  nginx: "Nginx 配置实践：反向代理、TLS 与站点加固。",
  https: "HTTPS 证书与传输安全落地。",
  security: "安全实践：签名、校验与防护。",
  nodejs: "Node.js 服务端运行与部署。",
  pm2: "PM2 进程管理：守护、日志与开机自启。",
  deploy: "部署与发布链：从构建到上线。",
  react: "React 实践笔记：模型、取舍与一年后的答案。",
  nextjs: "Next.js：App Router、SSG 与渲染策略。",
  ubuntu: "Ubuntu 系统初始化与基础配置。",
};

export function createStoreRepository(
  getStore: () => Promise<ContentStore>,
): ContentRepository {
  return {
    async getFeaturedPosts(limit = 3): Promise<PostSummary[]> {
      const store = await getStore();
      return store.sortedPosts
        .filter((p) => p.summary.featured)
        .slice(0, limit)
        .map((p) => p.summary);
    },

    async getFeaturedCollection(): Promise<{
      pinned: PostSummary[];
      featured: PostSummary[];
    }> {
      const store = await getStore();
      return {
        pinned: store.sortedPosts
          .filter((p) => p.summary.pinned)
          .map((p) => p.summary),
        featured: store.sortedPosts
          .filter((p) => p.summary.featured)
          .map((p) => p.summary),
      };
    },

    async getLatestPosts(limit = 10): Promise<PostSummary[]> {
      const store = await getStore();
      return store.sortedPosts.slice(0, limit).map((p) => p.summary);
    },

    async getAllPosts(): Promise<PostSummary[]> {
      const store = await getStore();
      return store.sortedPosts.map((p) => p.summary);
    },

    async getPostsByKind(kind: PostKind): Promise<PostSummary[]> {
      const store = await getStore();
      return store.sortedPosts
        .filter((p) => p.summary.kind === kind)
        .map((p) => p.summary);
    },

    async getPostBySlug(slug: string): Promise<PostDetail | null> {
      const store = await getStore();
      const post = store.posts.find((p) => p.summary.slug === slug);
      return post ? buildPostDetail(store, post) : null;
    },

    async getSeries(): Promise<SeriesSummary[]> {
      const store = await getStore();
      return store.series
        .map((s) => seriesSummary(store, s))
        .sort((a, b) => b.latestDate.localeCompare(a.latestDate));
    },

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
    },

    async getProjects(): Promise<ProjectSummary[]> {
      const store = await getStore();
      return store.projects.map((p) => {
        const devlogs = store.sortedPosts.filter(
          (d) => d.summary.kind === "devlog" && d.summary.projectSlug === p.slug,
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
    },

    async getProjectBySlug(slug: string): Promise<ProjectDetail | null> {
      const all = await this.getProjects();
      const project = all.find((p) => p.slug === slug);
      if (!project) return null;
      const devlogs = await this.getPostsByKind("devlog");
      return {
        ...project,
        devlogs: devlogs.filter((d) => d.projectSlug === slug),
      };
    },

    async getTags(): Promise<TagDetail[]> {
      const store = await getStore();
      const map = new Map<string, TagDetail>();
      for (const p of store.posts) {
        for (const tag of p.summary.tags) {
          const entry = map.get(tag.slug) ?? {
            ...tag,
            description: TAG_DESCRIPTIONS[tag.slug] ?? "",
            count: 0,
            posts: [],
          };
          entry.count += 1;
          entry.posts.push(p.summary);
          map.set(tag.slug, entry);
        }
      }
      return [...map.values()].sort((a, b) => b.count - a.count);
    },

    async getPostsByTag(slug: string): Promise<TagDetail | null> {
      const tags = await this.getTags();
      return tags.find((t) => t.slug === slug) ?? null;
    },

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
    },

    async getPostsByCategory(slug: string): Promise<CategoryDetail | null> {
      const cats = await this.getCategories();
      return cats.find((c) => c.slug === slug) ?? null;
    },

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
    },

    async search(
      query: string,
      opts?: { kind?: PostKind | "all"; limit?: number },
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
    },
  };
}
