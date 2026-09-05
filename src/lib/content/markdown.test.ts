import { describe, expect, it } from "vitest";
import { calculateReadingMinutes, parseFenceMeta, renderMarkdown } from "./markdown";

const SAMPLE = `# 标题

## 运行时选择 hello world

正文一段，包含 [外链](https://example.com) 与 \`inline\`。

\`\`\`ts title="app.ts" {2}
const a = 1
const b = 2
\`\`\`

:::tip
提示内容
:::

| A | B |
|---|---|
| 1 | 2 |

- [x] 已完成
- [ ] 待办

![alt](/media/x.png "截图说明")

\`\`\`mermaid
graph LR; A-->B;
\`\`\`

脚注[^1]。

[^1]: 脚注内容。
`;

describe("renderMarkdown 渲染管线", () => {
  it("代码块：chrome + 双主题 + 行高亮 + 行号容器", async () => {
    const r = await renderMarkdown(SAMPLE);
    expect(r.html).toContain('class="code-block"');
    expect(r.html).toContain('class="code-block-bar"');
    expect(r.html).toContain("ts ·");
    expect(r.html).toContain('class="code-block-filename"');
    expect(r.html).toContain("app.ts");
    expect(r.html).toContain("Copy");
    expect(r.html).toContain("Wrap");
    expect(r.html).toContain("--shiki-light");
    expect(r.html).toContain("--shiki-dark");
    // 第 2 行高亮
    expect(r.html).toContain("line-highlight");
  });

  it("Callout：五档语法映射", async () => {
    const r = await renderMarkdown(":::note\n内容\n:::");
    expect(r.html).toContain('class="callout"');
    expect(r.html).toContain('data-variant="note"');
    expect(r.html).toContain('data-title="Note"');
  });

  it("Callout：自定义标题", async () => {
    const r = await renderMarkdown(':::warning{title="注意"}\n内容\n:::');
    expect(r.html).toContain('data-variant="warning"');
    expect(r.html).toContain('data-title="注意"');
  });

  it("表格：容器横滑包裹", async () => {
    const r = await renderMarkdown("| A |\n|---|\n| 1 |");
    expect(r.html).toContain('class="table-wrap"');
  });

  it("标题锚点 + TOC 提取", async () => {
    const r = await renderMarkdown("## 中文标题一\n\n## English Two\n");
    expect(r.html).toContain('class="heading-anchor"');
    expect(r.toc).toHaveLength(2);
    expect(r.toc[0].title).toBe("中文标题一");
    expect(r.toc[1].id).toBe("english-two");
  });

  it("Mermaid：转为 data-mermaid 块", async () => {
    const r = await renderMarkdown("```mermaid\ngraph LR; A-->B;\n```");
    expect(r.html).toContain('class="mermaid-block"');
    expect(r.html).toContain('data-mermaid="graph%20LR');
    expect(r.hasMermaid).toBe(true);
  });

  it("图片：懒加载 + caption + 宽度档位", async () => {
    const r = await renderMarkdown('![a](/x.png "说明")\n\n![b](/y.png "wide")');
    expect(r.html).toContain('loading="lazy"');
    expect(r.html).toContain("说明");
    expect(r.html).toContain('class="image-figure"');
    expect(r.html).toContain('class="img-wide"');
  });

  it("外链：noopener + 标记", async () => {
    const r = await renderMarkdown("[x](https://example.com)");
    expect(r.html).toContain('target="_blank"');
    expect(r.html).toContain('rel="noopener noreferrer"');
    expect(r.html).toContain('class="external"');
  });

  it("任务列表与脚注", async () => {
    const r = await renderMarkdown(SAMPLE);
    expect(r.html).toContain('type="checkbox" checked disabled');
    expect(r.html).toContain('class="footnotes"');
  });

  it("安全：中和脚本注入与危险协议", async () => {
    const evil = "# t\n\n<script>alert(1)</script>\n\n[xx](javascript:alert(1))\n";
    const r = await renderMarkdown(evil);
    expect(r.html).not.toContain("<script");
    expect(r.html).not.toContain("javascript:");
  });
});

describe("parseFenceMeta", () => {
  it("title / 行高亮 / 行号开关", () => {
    const m = parseFenceMeta("ts", 'title="app.ts" {2,5-6}');
    expect(m.lang).toBe("ts");
    expect(m.filename).toBe("app.ts");
    expect([...m.highlight]).toEqual([2, 5, 6]);
    expect(m.lineNumbers).toBe(true);

    const off = parseFenceMeta("bash", "noLineNumbers");
    expect(off.lineNumbers).toBe(false);
  });
});

describe("calculateReadingMinutes（中文标定）", () => {
  it("纯中文 ~500 字/分钟", () => {
    const { minutes } = calculateReadingMinutes("汉".repeat(1200));
    expect(minutes).toBeGreaterThanOrEqual(2);
    expect(minutes).toBeLessThanOrEqual(4);
  });

  it("拉丁词按 1.6 权重折算", () => {
    const { minutes } = calculateReadingMinutes("word ".repeat(1000));
    expect(minutes).toBeGreaterThanOrEqual(3);
  });
});
