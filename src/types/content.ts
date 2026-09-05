export type PostKind = "article" | "note" | "devlog";

export interface TagRef {
  name: string;
  slug: string;
}

export interface CategoryRef {
  name: string;
  slug: string;
}

export interface PostSummary {
  slug: string;
  title: string;
  description: string;
  kind: PostKind;
  date: string;
  updatedDate?: string;
  readingMinutes: number;
  wordCount: number;
  category: CategoryRef;
  tags: TagRef[];
  featured?: boolean;
  pinned?: boolean;
  seriesSlug?: string;
  seriesOrder?: number;
  /** Devlog 专属 */
  projectSlug?: string;
  version?: string;
  milestone?: string;
  releaseUrl?: string;
}

export interface TableOfContentsItem {
  id: string;
  title: string;
  level: 2 | 3;
}

export interface SeriesNeighbor {
  slug: string;
  title: string;
}

export interface PostDetail extends PostSummary {
  contentHtml: string;
  toc: TableOfContentsItem[];
  hasMath: boolean;
  hasMermaid: boolean;
  series?: {
    slug: string;
    title: string;
    order: number;
    total: number;
    prev?: SeriesNeighbor;
    next?: SeriesNeighbor;
  };
  prev?: SeriesNeighbor;
  next?: SeriesNeighbor;
  related: PostSummary[];
}

export interface SeriesSummary {
  slug: string;
  title: string;
  description: string;
  publishedCount: number;
  totalCount: number;
  latestDate: string;
}

export interface SeriesDetail extends SeriesSummary {
  items: {
    order: number;
    published: boolean;
    post?: PostSummary;
  }[];
}

export interface ProjectSummary {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  repoUrl?: string;
  status: "ACTIVE" | "PAUSED" | "COMPLETED";
  startedAt?: string;
  devlogCount: number;
  latestDevlogDate?: string;
}

export interface ProjectDetail extends ProjectSummary {
  devlogs: PostSummary[];
}

export interface TagDetail extends TagRef {
  description: string;
  count: number;
  posts: PostSummary[];
}

export interface CategoryDetail extends CategoryRef {
  description: string;
  count: number;
  posts: PostSummary[];
}

export interface ArchiveMonth {
  month: string; // YYYY-MM
  posts: PostSummary[];
}

export interface ArchiveYear {
  year: string;
  months: ArchiveMonth[];
  count: number;
}

export interface SearchHit {
  slug: string;
  title: string;
  description: string;
  kind: PostKind | "series";
  url: string;
  date: string;
}

export function postHref(post: { slug: string; kind: PostKind }): string {
  if (post.kind === "devlog") return `/devlogs/${post.slug}`;
  if (post.kind === "note") return `/notes/${post.slug}`;
  return `/articles/${post.slug}`;
}
