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
  category: CategoryRef;
  tags: TagRef[];
  featured?: boolean;
  seriesSlug?: string;
  seriesOrder?: number;
}

export interface SeriesRef {
  slug: string;
  title: string;
  description: string;
  publishedCount: number;
  totalCount: number;
  latestDate: string;
}

export interface DevlogEntry {
  number: number;
  title: string;
  milestone: string;
  version: string;
  date: string;
  slug: string;
}

export interface TopicRef {
  name: string;
  slug: string;
  count: number;
}

export interface ProjectRef {
  name: string;
  slug: string;
  tagline: string;
  status: "ACTIVE" | "PAUSED" | "COMPLETED";
}

export interface TableOfContentsItem {
  id: string;
  title: string;
  level: 2 | 3;
}
