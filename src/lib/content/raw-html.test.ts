import { describe, expect, it } from "vitest";

import { renderMarkdown } from "@/lib/content/markdown";

describe("authoring raw html whitelist（两段 sanitize）", () => {
  it("受控 data-ds-* / u / mark / sub / sup 放行，危险 HTML 剥离", async () => {
    const md = [
      "<u>下划线</u>、<mark>高亮</mark>、x<sup>2</sup>、H<sub>2</sub>O",
      "",
      '<span data-ds-color="#c00000" data-ds-bg="#fff3cd">受控颜色</span>',
      "",
      '<span style="position:fixed;top:0" onclick="evil()">恶意 span</span>',
      "",
      "<script>alert(1)</script>",
      "",
      '## 标题 <span data-ds-size="xl">大字</span>',
    ].join("\n");
    const result = await renderMarkdown(md);
    expect(result.html).toContain("<u>下划线</u>");
    expect(result.html).toContain("<mark>高亮</mark>");
    expect(result.html).toContain("<sup>2</sup>");
    expect(result.html).toContain("<sub>2</sub>O");
    expect(result.html).toContain("data-ds-color");
    expect(result.html).toContain("data-ds-bg");
    expect(result.html).toContain("data-ds-size");
    // 用户原始 HTML 中的 style/onclick/script 在第一段被剥离
    expect(result.html).not.toContain("position:fixed");
    expect(result.html).not.toContain('style="position');
    expect(result.html).not.toContain("onclick");
    expect(result.html).not.toContain("<script");
    expect(result.html).not.toContain("alert(1)");
  });

  it("既有管线回归：代码块（Shiki 可信样式）与 Callout 不受影响", async () => {
    const result = await renderMarkdown(
      "## T\n\n```ts\nconst a: number = 1\n```\n\n:::note\n提示\n:::"
    );
    expect(result.html).toContain("code-block");
    expect(result.html).toContain("callout");
    expect(result.html).toContain("style="); // Shiki 行内配色属可信插件输出
    expect(result.toc).toHaveLength(1);
  });
});
