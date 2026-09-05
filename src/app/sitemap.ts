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
    { url: `${siteConfig.url}/series`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteConfig.url}/devlogs`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteConfig.url}/notes`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteConfig.url}/projects`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteConfig.url}/archive`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${siteConfig.url}/tags`, changeFrequency: "weekly", priority: 0.4 },
    { url: `${siteConfig.url}/categories`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteConfig.url}/about`, changeFrequency: "yearly", priority: 0.3 },
  ];

  return [
    ...staticPages,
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
