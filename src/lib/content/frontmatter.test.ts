import { describe, expect, it } from "vitest";

import {
  hasUnquotedHashTitle,
  validatePostFrontmatter,
  validatePostTitle,
} from "./frontmatter";

/** Phase 6.3.1 / P0-1：YAML # 注释截断类坏标题必须在加载/导入期被拒绝 */

describe("hasUnquotedHashTitle", () => {
  it("detects unquoted title containing #（P0 实案）", () => {
    const raw = `---\ntitle: Devlog #07 · Chen ER Diagram Support\nkind: devlog\n---\n`;
    expect(hasUnquotedHashTitle(raw)).toBe(true);
  });

  it("accepts quoted titles containing #", () => {
    const raw = `---\ntitle: "Devlog #07 · Chen ER Diagram Support"\nkind: devlog\n---\n`;
    expect(hasUnquotedHashTitle(raw)).toBe(false);
  });

  it("accepts titles without #", () => {
    const raw = `---\ntitle: 从零搭建个人服务器\nkind: article\n---\n`;
    expect(hasUnquotedHashTitle(raw)).toBe(false);
  });
});

describe("validatePostTitle", () => {
  it("rejects empty title", () => {
    expect(() => validatePostTitle("", "article", "posts/a.md")).toThrow(/为空/);
    expect(() => validatePostTitle("   ", "article", "posts/a.md")).toThrow(/为空/);
  });

  it("rejects too-short titles", () => {
    expect(() => validatePostTitle("ab", "article", "posts/a.md")).toThrow(/过短/);
  });

  it("rejects title equal to kind name（YAML 截断的典型残留）", () => {
    expect(() => validatePostTitle("Devlog", "devlog", "posts/a.md")).toThrow(
      /注释截断/,
    );
    expect(() => validatePostTitle("article", "article", "posts/a.md")).toThrow(
      /等于 kind 名/,
    );
  });

  it("accepts valid titles", () => {
    expect(() =>
      validatePostTitle("Devlog #07 · Chen ER Diagram Support", "devlog", "posts/a.md"),
    ).not.toThrow();
  });
});

describe("validatePostFrontmatter（组合入口）", () => {
  it("throws with file context on raw-line violation", () => {
    const raw = `---\ntitle: Devlog #06 · Canvas 性能优化\nkind: devlog\n---\n`;
    expect(() => validatePostFrontmatter(raw, "Devlog", "devlog", "posts/devlog-006.md")).toThrow(
      /posts\/devlog-006\.md/,
    );
  });

  it("passes the fixed devlog frontmatter", () => {
    const raw = `---\ntitle: "Devlog #06 · Canvas 性能优化：脏矩形重绘"\nkind: devlog\n---\n`;
    expect(() =>
      validatePostFrontmatter(raw, "Devlog #06 · Canvas 性能优化：脏矩形重绘", "devlog", "posts/devlog-006.md"),
    ).not.toThrow();
  });
});
