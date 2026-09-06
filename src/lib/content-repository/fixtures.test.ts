import { beforeAll, describe, expect, it } from "vitest";
import { createFixturesRepository, resolveUpdatedDate } from "./fixtures";

const repo = createFixturesRepository();

describe("ContentRepository（Fixtures 适配器）", () => {
  beforeAll(async () => {
    // 首次调用加载 content/，预热
    await repo.getAllPosts();
  });

  it("加载全部内容并派生阅读时长", async () => {
    const posts = await repo.getAllPosts();
    expect(posts.length).toBeGreaterThanOrEqual(9);
    for (const post of posts) {
      expect(post.readingMinutes).toBeGreaterThanOrEqual(1);
      expect(post.title).toBeTruthy();
    }
  });

  it("文章详情：HTML + TOC + 系列 + 相关", async () => {
    const post = await repo.getPostBySlug("server-from-scratch-04-nodejs-pm2");
    expect(post).not.toBeNull();
    expect(post!.contentHtml).toContain("code-block");
    expect(post!.toc.length).toBeGreaterThan(0);
    expect(post!.series?.slug).toBe("server-from-scratch");
    expect(post!.series?.prev?.slug).toBe("server-from-scratch-03-nginx-https");
    expect(post!.related.length).toBeGreaterThan(0);
  });

  it("系列：进度与未发布占位", async () => {
    const series = await repo.getSeriesBySlug("server-from-scratch");
    expect(series).not.toBeNull();
    expect(series!.publishedCount).toBe(3);
    expect(series!.totalCount).toBe(7);
    expect(series!.items).toHaveLength(7);
    expect(series!.items.filter((i) => !i.published).length).toBe(4);
  });

  it("项目与 Devlog 关联", async () => {
    const project = await repo.getProjectBySlug("digitalscope-diagram");
    expect(project).not.toBeNull();
    expect(project!.devlogCount).toBe(2);
  });

  it("搜索：标题/标签/系列命中", async () => {
    const hits = await repo.search("nginx");
    expect(hits.length).toBeGreaterThanOrEqual(2);
    const seriesHits = await repo.search("服务器");
    expect(seriesHits.some((h) => h.kind === "series")).toBe(true);
    expect((await repo.search("不存在的词xyzq")).length).toBe(0);
  });

  it("标签与分类", async () => {
    const tags = await repo.getTags();
    expect(tags.some((t) => t.slug === "nginx")).toBe(true);
    const server = await repo.getPostsByCategory("server");
    expect(server!.count).toBeGreaterThanOrEqual(4);
  });

  it("归档按年月分组", async () => {
    const archive = await repo.getArchive();
    expect(archive.length).toBeGreaterThanOrEqual(1);
    expect(archive[0].year).toBe("2026");
    expect(archive[0].months.length).toBeGreaterThanOrEqual(1);
  });

  it("更新时间：规范字段 updatedDate，兼容旧字段 updated", () => {
    expect(resolveUpdatedDate({ updatedDate: "2026-09-06" })).toBe("2026-09-06");
    expect(resolveUpdatedDate({ updated: "2026-09-05" })).toBe("2026-09-05");
    expect(resolveUpdatedDate({ updated: new Date("2026-09-05") })).toBe(
      "2026-09-05"
    );
    expect(
      resolveUpdatedDate({ updatedDate: "2026-09-06", updated: "2020-01-01" })
    ).toBe("2026-09-06");
    expect(resolveUpdatedDate({})).toBeUndefined();
  });

  it("两篇历史文章的更新时间不再丢失", async () => {
    const posts = await repo.getAllPosts();
    const note = posts.find((p) => p.slug === "note-server-commands-cheatsheet");
    const article = posts.find(
      (p) => p.slug === "server-from-scratch-04-nodejs-pm2"
    );
    expect(note!.updatedDate).toBe("2026-09-05");
    expect(article!.updatedDate).toBe("2026-09-06");
  });
});
