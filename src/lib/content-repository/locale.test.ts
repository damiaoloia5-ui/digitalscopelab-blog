import { describe, expect, it } from "vitest";
import { createFixturesRepository } from "./fixtures";

/**
 * Locale 过滤（Phase 8B）：
 * - en-US：content/ 全为中文 → 空库（列表/详情/派生查询全部为空，不做机器假翻译）；
 * - zh-CN：默认 locale，既有行为不变。
 */

describe("ContentRepository locale 过滤（Fixtures）", () => {
  it("en-US：全部列表查询返回空", async () => {
    const repo = createFixturesRepository("en-US");
    const [posts, featured, series, projects, tags, categories, archive] =
      await Promise.all([
        repo.getAllPosts(),
        repo.getFeaturedPosts(3),
        repo.getSeries(),
        repo.getProjects(),
        repo.getTags(),
        repo.getCategories(),
        repo.getArchive(),
      ]);
    expect(posts).toEqual([]);
    expect(featured).toEqual([]);
    expect(series).toEqual([]);
    expect(projects).toEqual([]);
    expect(tags).toEqual([]);
    expect(categories).toEqual([]);
    expect(archive).toEqual([]);
  });

  it("en-US：详情查询返回 null、搜索无命中", async () => {
    const repo = createFixturesRepository("en-US");
    expect(await repo.getPostBySlug("server-from-scratch-04-nodejs-pm2")).toBeNull();
    expect(await repo.getSeriesBySlug("server-from-scratch")).toBeNull();
    expect(await repo.getProjectBySlug("digitalscope-diagram")).toBeNull();
    expect(await repo.getPostsByTag("nginx")).toBeNull();
    expect(await repo.getPostsByCategory("server")).toBeNull();
    expect((await repo.search("nginx")).length).toBe(0);
  });

  it("zh-CN：默认 locale 行为不变（内容齐全）", async () => {
    const repo = createFixturesRepository();
    const [posts, series, tags] = await Promise.all([
      repo.getAllPosts(),
      repo.getSeries(),
      repo.getTags(),
    ]);
    expect(posts.length).toBeGreaterThanOrEqual(9);
    expect(series.length).toBeGreaterThanOrEqual(1);
    expect(tags.length).toBeGreaterThanOrEqual(1);
    expect(
      (await repo.getPostBySlug("server-from-scratch-04-nodejs-pm2"))?.series?.slug
    ).toBe("server-from-scratch");
  });

  it("zh-CN 与 en-US 仓库互不影响（分库）", async () => {
    const zh = createFixturesRepository("zh-CN");
    const en = createFixturesRepository("en-US");
    await Promise.all([zh.getAllPosts(), en.getAllPosts()]);
    expect((await zh.getAllPosts()).length).toBeGreaterThanOrEqual(9);
    expect((await en.getAllPosts()).length).toBe(0);
  });
});
