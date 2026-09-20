import type { MetadataRoute } from "next";
import { getContentRepository } from "@/lib/content-repository";
import { siteConfig } from "@/lib/config";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const repo = getContentRepository();
  const [posts, series, projects, tags, categories] = await Promise.all([
    repo.getAllPosts(),
    repo.getSeries(),
    repo.getProjects(),
    repo.getTags(),
    repo.getCategories(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: siteConfig.url, changeFrequency: "daily", priority: 1 },
    { url: `${siteConfig.url}/articles`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteConfig.url}/featured`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteConfig.url}/series`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteConfig.url}/devlogs`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteConfig.url}/notes`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteConfig.url}/projects`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteConfig.url}/archive`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${siteConfig.url}/tags`, changeFrequency: "weekly", priority: 0.4 },
    { url: `${siteConfig.url}/categories`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteConfig.url}/about`, changeFrequency: "yearly", priority: 0.3 },
  ];

  // en-US 树静态界面路由（Phase 8B）：仅列表页与 about/search/archive。
  // 不含 [slug]——en 内容为空、dynamicParams=false，详情页一律 404，
  // 待真实英文内容出现后由下方内容查询自动带出（zh 树同源逻辑）。
  const enStaticPages: MetadataRoute.Sitemap = [
    { url: `${siteConfig.url}/en`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteConfig.url}/en/articles`, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteConfig.url}/en/featured`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteConfig.url}/en/series`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteConfig.url}/en/devlogs`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteConfig.url}/en/notes`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${siteConfig.url}/en/projects`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteConfig.url}/en/archive`, changeFrequency: "weekly", priority: 0.4 },
    { url: `${siteConfig.url}/en/tags`, changeFrequency: "weekly", priority: 0.3 },
    { url: `${siteConfig.url}/en/categories`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${siteConfig.url}/en/about`, changeFrequency: "yearly", priority: 0.3 },
    // Phase 6.7 审计修复：/en/search 移出 sitemap——搜索页 robots noindex（zh 树本就未列）
  ];

  return [
    ...staticPages,
    ...enStaticPages,
    ...posts.map((post) => ({
      url: `${siteConfig.url}/articles/${post.slug}`.replace(
        /\/articles\//,
        post.kind === "devlog" ? "/devlogs/" : post.kind === "note" ? "/notes/" : "/articles/"
      ),
      lastModified: new Date(post.updatedDate ?? post.date),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...series.map((s) => ({
      url: `${siteConfig.url}/series/${s.slug}`,
      lastModified: new Date(s.latestDate),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...projects.map((p) => ({
      url: `${siteConfig.url}/projects/${p.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...tags.map((t) => ({
      url: `${siteConfig.url}/tags/${t.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.3,
    })),
    ...categories.map((c) => ({
      url: `${siteConfig.url}/categories/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
  ];
}
