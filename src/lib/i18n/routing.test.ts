import { describe, expect, it } from "vitest";
import { localePath, switchTarget } from "./routing";

/** 语言切换路由保持（Reader Polish v1.0） */
describe("switchTarget", () => {
  const map = {
    "/articles/hello": "/en/articles/hello",
    "/en/articles/hello": "/articles/hello",
  };

  it("详情页存在真实对照 → 精确互跳", () => {
    expect(switchTarget("/articles/hello", "zh-CN", map)).toBe("/en/articles/hello");
    expect(switchTarget("/en/articles/hello", "en-US", map)).toBe("/articles/hello");
  });

  it("详情页无对照 → 对侧分区列表页（不 404、不跳首页）", () => {
    expect(switchTarget("/articles/zh-only", "zh-CN", map)).toBe("/en/articles");
    expect(switchTarget("/en/devlogs/zh-only", "en-US", map)).toBe("/devlogs");
    expect(switchTarget("/series/no-en", "zh-CN", map)).toBe("/en/series");
  });

  it("UI 页 → 前缀映射", () => {
    expect(switchTarget("/", "zh-CN", map)).toBe("/en");
    expect(switchTarget("/articles", "zh-CN", map)).toBe("/en/articles");
    expect(switchTarget("/about", "zh-CN", map)).toBe("/en/about");
    expect(switchTarget("/en", "en-US", map)).toBe("/");
    expect(switchTarget("/en/search", "en-US", map)).toBe("/search");
    expect(switchTarget("/en/archive", "en-US", map)).toBe("/archive");
  });
});

describe("localePath", () => {
  it("zh-CN 无前缀；en-US 挂 /en（根路径不带尾斜杠）", () => {
    expect(localePath("zh-CN", "/")).toBe("/");
    expect(localePath("zh-CN", "/articles")).toBe("/articles");
    expect(localePath("en-US", "/")).toBe("/en");
    expect(localePath("en-US", "/articles")).toBe("/en/articles");
  });
});
