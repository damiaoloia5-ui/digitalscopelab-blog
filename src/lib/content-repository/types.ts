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

/**
 * ContentRepository —— 公开 UI 的唯一数据出口（ADR-7 / D11）。
 * UI 不直接依赖 Prisma / 文件系统；未来接入 Unified Admin 时替换实现即可。
 */
export interface ContentRepository {
  // 列表查询
  getFeaturedPosts(limit?: number): Promise<PostSummary[]>;
  getLatestPosts(limit?: number): Promise<PostSummary[]>;
  getAllPosts(): Promise<PostSummary[]>;
  getPostsByKind(kind: PostKind): Promise<PostSummary[]>;

  /** 精选集（Phase 6.3.5）：pinned 置顶 + featured 编辑精选 */
  getFeaturedCollection(): Promise<{ pinned: PostSummary[]; featured: PostSummary[] }>;
  getPostsByTag(slug: string): Promise<TagDetail | null>;
  getPostsByCategory(slug: string): Promise<CategoryDetail | null>;

  // 详情
  getPostBySlug(slug: string): Promise<PostDetail | null>;

  // 系列
  getSeries(): Promise<SeriesSummary[]>;
  getSeriesBySlug(slug: string): Promise<SeriesDetail | null>;

  // 项目与 Devlog
  getProjects(): Promise<ProjectSummary[]>;
  getProjectBySlug(slug: string): Promise<ProjectDetail | null>;

  // 标签 / 分类 / 归档
  getTags(): Promise<TagDetail[]>;
  getCategories(): Promise<CategoryDetail[]>;
  getArchive(): Promise<ArchiveYear[]>;

  // 搜索（D9：接口抽象，未来可换 Meilisearch 实现）
  search(query: string, opts?: { kind?: PostKind | "all"; limit?: number }): Promise<
    SearchHit[]
  >;
}
