/**
 * lib/content —— 纯函数 Markdown 渲染管线（无 DB 依赖）。
 * 公开页与未来 Unified Admin 的真实预览共用同一实现（ARCHITECTURE §5）。
 *
 * 代码块：直接驱动 Shiki（双主题 CSS 变量），自建工具栏
 * （语言·文件名 | Wrap·Copy）+ CSS 计数器行号 + 行高亮。
 */
import { createHighlighter, type Highlighter } from "shiki";
import { fromHtml } from "hast-util-from-html";
import githubSlugger from "github-slugger";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import type { Element, Root } from "hast";
import type { Transformer } from "unified";
import type { Root as MdastRoot } from "mdast";
import type { Code, Heading } from "mdast";
import { visit } from "unist-util-visit";
import type { TableOfContentsItem } from "@/types/content";
import { siteConfig } from "@/lib/config";

export const CALLOUT_VARIANTS = ["note", "tip", "important", "warning", "caution"] as const;
export type CalloutVariant = (typeof CALLOUT_VARIANTS)[number];

const CALLOUT_LABEL: Record<CalloutVariant, string> = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
};

const SHIKI_LANGS = [
  "bash", "sh", "shell", "console", "ts", "tsx", "js", "jsx", "mjs", "cjs",
  "json", "jsonc", "yaml", "yml", "nginx", "css", "scss", "html", "diff",
  "sql", "md", "markdown", "python", "go", "rust", "java", "kotlin", "swift",
  "xml", "toml", "ini", "dockerfile", "graphql", "text", "txt", "ansi",
] as const;

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  highlighterPromise ??= createHighlighter({
    themes: ["github-light", "github-dark"],
    langs: [...SHIKI_LANGS],
  });
  return highlighterPromise;
}

/* ---------------------------------- remark --------------------------------- */

interface DirectiveLike {
  name: string;
  attributes?: Record<string, string | null | undefined>;
  data?: { hName?: string; hProperties?: Record<string, unknown> };
}

/** `:::note` / `:::tip{title="…"}` → <aside class="callout" data-variant data-title> */
function remarkCallout() {
  return (tree: MdastRoot) => {
    visit(tree, (rawNode) => {
      if (rawNode.type !== "containerDirective") return;
      const node = rawNode as unknown as DirectiveLike;
      const variant = node.name as CalloutVariant;
      if (!CALLOUT_VARIANTS.includes(variant)) return;
      node.data ??= {};
      const title =
        (node.attributes && node.attributes.title) || CALLOUT_LABEL[variant];
      node.data.hName = "aside";
      node.data.hProperties = {
        className: "callout",
        dataVariant: variant,
        dataTitle: title,
        role: "note",
      };
    });
  };
}

export interface CodeFenceMeta {
  lang: string;
  filename?: string;
  /** 高亮行号集合（1-based） */
  highlight: Set<number>;
  lineNumbers: boolean;
}

export function parseFenceMeta(lang: string | null | undefined, meta: string | null | undefined): CodeFenceMeta {
  const rawMeta = meta ?? "";
  const title = rawMeta.match(/title="([^"]*)"/)?.[1];
  const highlight = new Set<number>();
  for (const range of rawMeta.match(/\{([\d\s,\-]+)\}/g) ?? []) {
    for (const part of range.slice(1, -1).split(",")) {
      const partStr = part.trim();
      if (!partStr) continue;
      if (partStr.includes("-")) {
        const [a, b] = partStr.split("-").map((n) => parseInt(n, 10));
        if (Number.isFinite(a) && Number.isFinite(b)) {
          for (let i = a; i <= b; i++) highlight.add(i);
        }
      } else {
        const n = parseInt(partStr, 10);
        if (Number.isFinite(n)) highlight.add(n);
      }
    }
  }
  return {
    lang: (lang ?? "text").toLowerCase(),
    filename: title,
    highlight,
    lineNumbers: !/\bnoLineNumbers\b/.test(rawMeta),
  };
}

/** 把围栏 meta 附加到 code 元素（rehypeShikiBlocks 消费） */
function remarkCodeMeta() {
  return (tree: MdastRoot) => {
    visit(tree, "code", (node: Code) => {
      const parsed = parseFenceMeta(node.lang, node.meta);
      const data = node.data ?? (node.data = {});
      data.hProperties = {
        ...(data.hProperties ?? {}),
        dataLang: parsed.lang,
        dataFilename: parsed.filename ?? "",
        dataHighlight: [...parsed.highlight].join(","),
        dataNoline: parsed.lineNumbers ? "" : "1",
      };
    });
  };
}

/* ---------------------------------- rehype --------------------------------- */

function textOf(node: unknown): string {
  if (typeof node === "object" && node !== null && "value" in node) {
    return String((node as { value: unknown }).value ?? "");
  }
  return "";
}

/** code.language-mermaid → <div data-mermaid="…">（客户端按主题渲染 SVG） */
function rehypeMermaid() {
  return (tree: Root) => {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "pre" || !parent || index === undefined) return;
      const code = node.children.find(
        (c): c is Element =>
          c.type === "element" && c.tagName === "code" &&
          (c.properties?.className?.includes("language-mermaid") ?? false)
      );
      if (!code) return;
      const source = code.children.map(textOf).join("").trim();
      const wrapper: Element = {
        type: "element",
        tagName: "div",
        properties: { className: ["mermaid-block"], dataMermaid: encodeURIComponent(source) },
        children: [
          {
            type: "element",
            tagName: "pre",
            properties: { className: ["mermaid-fallback"] },
            children: [{ type: "text", value: source }],
          },
        ],
      };
      parent.children[index] = wrapper;
    });
  };
}

/** 围栏代码 → Shiki 双主题高亮 + 工具栏（语言·文件名 | Wrap · Copy） */
function rehypeShikiBlocks() {
  return async (tree: Root) => {
    const targets: {
      code: Element;
      pre: Element;
      parent: Element | Root;
      index: number;
    }[] = [];
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "pre" || !parent || index === undefined) return;
      const code = node.children.find(
        (c): c is Element => c.type === "element" && c.tagName === "code"
      );
      if (!code || typeof code.properties?.dataLang !== "string") return;
      targets.push({ code, pre: node, parent, index });
    });
    if (targets.length === 0) return;

    const highlighter = await getHighlighter();

    for (const { code, parent, index } of targets) {
      const lang = String(code.properties.dataLang);
      const filename = String(code.properties.dataFilename ?? "") || undefined;
      const highlight = String(code.properties.dataHighlight ?? "")
        .split(",")
        .filter(Boolean)
        .map((n) => parseInt(n, 10));
      const lineNumbers = code.properties.dataNoline !== "1";

      const source = code.children.map(textOf).join("").replace(/\n$/, "");
      const safeLang = (highlighter.getLoadedLanguages() as string[]).includes(lang)
        ? lang
        : "text";

      const shikiHtml = highlighter.codeToHtml(source, {
        lang: safeLang,
        themes: { light: "github-light", dark: "github-dark" },
        defaultColor: false,
      });

      // 解析 Shiki 输出，取 code 内部的行 span
      const frag = fromHtml(shikiHtml, { fragment: true });
      let lineSpans: Element[] = [];
      visit(frag, "element", (n) => {
        if (n.tagName !== "code") return;
        lineSpans = n.children.filter(
          (c): c is Element => c.type === "element" && c.tagName === "span"
        );
      });
      const lines: Element[] =
        lineSpans.length > 0
          ? lineSpans
          : [
              {
                type: "element" as const,
                tagName: "span",
                properties: {},
                children: [{ type: "text" as const, value: source }],
              },
            ];

      const highlightSet = new Set(highlight);
      lines.forEach((span, i) => {
        span.properties.className = ["code-line"];
        if (highlightSet.has(i + 1)) span.properties.className.push("line-highlight");
      });

      const newCode: Element = {
        type: "element",
        tagName: "code",
        properties: { className: ["code-lines"] },
        children: lines,
      };
      const newPre: Element = {
        type: "element",
        tagName: "pre",
        properties: {
          className: ["code-pre"],
          ...(lineNumbers ? {} : { dataNoline: "1" }),
        },
        children: [newCode],
      };

      const figure: Element = {
        type: "element",
        tagName: "figure",
        properties: { className: ["code-block"] },
        children: [
          {
            type: "element",
            tagName: "div",
            properties: { className: ["code-block-bar"] },
            children: [
              {
                type: "element",
                tagName: "span",
                properties: { className: ["code-block-lang"] },
                children: [
                  { type: "text", value: safeLang },
                  ...(filename
                    ? ([
                        { type: "text", value: " · " },
                        {
                          type: "element",
                          tagName: "span",
                          properties: { className: ["code-block-filename"] },
                          children: [{ type: "text", value: filename }],
                        },
                      ] as Element["children"])
                    : []),
                ],
              },
              {
                type: "element",
                tagName: "div",
                properties: { className: ["code-block-actions"] },
                children: [
                  {
                    type: "element",
                    tagName: "button",
                    properties: { type: "button", dataWrap: "", ariaLabel: "切换换行" },
                    children: [{ type: "text", value: "Wrap" }],
                  },
                  {
                    type: "element",
                    tagName: "button",
                    properties: { type: "button", dataCopy: "", ariaLabel: "复制代码" },
                    children: [{ type: "text", value: "Copy" }],
                  },
                ],
              },
            ],
          },
          {
            type: "element",
            tagName: "div",
            properties: { className: ["code-block-body"] },
            children: [newPre],
          },
        ],
      };

      parent.children[index] = figure;
    }
  };
}

/** 表格 → 容器横滑（RESPONSIVE 危险区治理） */
function rehypeTableWrap() {
  return (tree: Root) => {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "table" || !parent || index === undefined) return;
      if (
        parent.type === "element" &&
        parent.tagName === "div" &&
        Array.isArray(parent.properties?.className) &&
        (parent.properties.className as string[]).includes("table-wrap")
      ) {
        return;
      }
      const wrap: Element = {
        type: "element",
        tagName: "div",
        properties: { className: ["table-wrap"] },
        children: [node],
      };
      parent.children[index] = wrap;
    });
  };
}

/** 标题锚点：hover 显示 #，可复制章节链接 */
function rehypeHeadingAnchor() {
  return (tree: Root) => {
    visit(tree, "element", (node) => {
      if (!["h2", "h3", "h4"].includes(node.tagName)) return;
      const id = node.properties?.id;
      if (typeof id !== "string") return;
      node.children.push({
        type: "element",
        tagName: "a",
        properties: {
          className: ["heading-anchor"],
          href: `#${id}`,
          ariaLabel: "章节链接",
          tabIndex: -1,
        },
        children: [{ type: "text", value: "#" }],
      });
    });
  };
}

/** 外链：新开 + noopener + ↗ 标记 */
function rehypeExternalLinks() {
  return (tree: Root) => {
    visit(tree, "element", (node) => {
      if (node.tagName !== "a") return;
      const href = node.properties?.href;
      if (typeof href !== "string" || !href.startsWith("http")) return;
      if (href.startsWith(siteConfig.url)) return;
      node.properties.target = "_blank";
      node.properties.rel = ["noopener", "noreferrer"];
      const prev = node.properties.className as string[] | undefined;
      node.properties.className = [...(prev ?? []), "external"];
    });
  };
}

/** 图片：懒加载 + caption（title）+ 宽度档位（wide/full） */
function rehypeImages() {
  return (tree: Root) => {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "img" || !parent || index === undefined) return;
      node.properties.loading = "lazy";
      node.properties.decoding = "async";

      const title = typeof node.properties.title === "string" ? node.properties.title : "";
      if (!title) return;

      if (title === "wide" || title === "full") {
        delete node.properties.title;
        const wrap: Element = {
          type: "element",
          tagName: "div",
          properties: { className: [`img-${title}`] },
          children: [node],
        };
        parent.children[index] = wrap;
        return;
      }

      const figure: Element = {
        type: "element",
        tagName: "figure",
        properties: { className: ["image-figure"] },
        children: [
          node,
          {
            type: "element",
            tagName: "figcaption",
            properties: {},
            children: [{ type: "text", value: title }],
          },
        ],
      };
      parent.children[index] = figure;
    });
  };
}

/* --------------------------------- sanitize -------------------------------- */

/**
 * Authoring 安全扩展（Authoring v1）：富文本模式经 Markdown 序列化产生的
 * 受控 HTML（u/mark/sub/sup/span + data-ds-* 属性）在此白名单放行；
 * 任意 style/script/event-handler 一律剥离（rehype-raw 解析原始 HTML 后，
 * sanitize 以白名单重建，非白名单属性与标签全部丢弃）。
 */
const AUTHORING_TAGS = ["u", "mark", "sub", "sup", "span"] as const;
const AUTHORING_DATA_ATTRS = [
  "dataDsColor", "dataDsBg", "dataDsSize", "dataDsFont", "dataDsAlign",
] as const;

/**
 * raw-HTML 剥离（Authoring v1，紧跟 rehype-raw）：
 * 用户在 Markdown 里携带的原始 HTML 不允许出现 style / 事件属性
 * （受控视觉一律经 data-ds-*；此处的树尚无任何可信插件输出——
 * Shiki 配色等发生在本插件之后，不受影响）。
 * 标签/属性的白名单过滤仍由管线末端 rehypeSanitize 统一负责。
 */
function rehypeStripRawStyles(): Transformer<Root> {
  return (tree) => {
    visit(tree, "element", (node) => {
      if (node.properties === undefined) return;
      delete node.properties.style;
      for (const key of Object.keys(node.properties)) {
        if (key.toLowerCase().startsWith("on")) delete node.properties[key];
      }
    });
  };
}

const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames ?? []),
    "aside", "figure", "figcaption", "details", "summary",
    "kbd", "mark", "div", "button", "input", "sup",
    ...AUTHORING_TAGS,
  ],
  attributes: {
    ...defaultSchema.attributes,
    "*": [
      ...(defaultSchema.attributes?.["*"] ?? []),
      "className", "style", "role",
      "dataMermaid", "dataVariant", "dataTitle", "dataCopy", "dataWrap",
    ],
    span: [...AUTHORING_DATA_ATTRS],
    u: [],
    mark: [],
    sub: [],
    sup: [],
    // 移除 a 上「className 仅限 data-footnote-backref 值」的元组限制
    a: [
      ...(defaultSchema.attributes?.a ?? []).filter(
        (item) => !Array.isArray(item)
      ),
      "target", "rel", "className",
    ],
    img: [...(defaultSchema.attributes?.img ?? []), "loading", "decoding"],
    input: [...(defaultSchema.attributes?.input ?? []), "checked", "disabled"],
    button: ["type", "ariaLabel", "dataCopy", "dataWrap"],
  },
  clobber: [],
  clobberPrefix: "",
};

/* --------------------------------- pipeline -------------------------------- */

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkDirective)
  .use(remarkMath)
  .use(remarkCallout)
  .use(remarkCodeMeta)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeStripRawStyles)
  .use(rehypeMermaid)
  .use(rehypeKatex)
  .use(rehypeSlug)
  .use(rehypeHeadingAnchor)
  .use(rehypeExternalLinks)
  .use(rehypeImages)
  .use(rehypeTableWrap)
  .use(rehypeShikiBlocks)
  .use(rehypeSanitize, sanitizeSchema)
  .use(rehypeStringify);

export interface RenderResult {
  html: string;
  toc: TableOfContentsItem[];
  readingMinutes: number;
  wordCount: number;
  hasMath: boolean;
  hasMermaid: boolean;
}

const CJK_RE = /[\u3400-\u9FFF\uF900-\uFAFF]/g;

function extractToc(markdown: string): TableOfContentsItem[] {
  const slugger = new githubSlugger();
  const ast = unified().use(remarkParse).use(remarkGfm).parse(markdown);
  const items: TableOfContentsItem[] = [];
  visit(ast, "heading", (node: Heading) => {
    if (node.depth !== 2 && node.depth !== 3) return;
    const text = node.children
      .map((c) => ("value" in c ? String(c.value) : ""))
      .join("")
      .trim();
    if (!text) return;
    items.push({ id: slugger.slug(text), title: text, level: node.depth as 2 | 3 });
  });
  return items;
}

export function calculateReadingMinutes(markdown: string): {
  minutes: number;
  wordCount: number;
} {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[*_`>#|[\]()—-]/g, " ");
  const cjkChars = (plain.match(CJK_RE) ?? []).length;
  const latinWords = (plain.replace(CJK_RE, " ").match(/[a-zA-Z0-9]+/g) ?? []).length;
  // 中文 ~500 字/分钟；拉丁词按 1.6 权重折算
  const total = cjkChars + latinWords * 1.6;
  return { minutes: Math.max(1, Math.round(total / 500)), wordCount: Math.round(total) };
}

export async function renderMarkdown(markdown: string): Promise<RenderResult> {
  const file = await processor.process(markdown);
  const html = String(file);
  const { minutes, wordCount } = calculateReadingMinutes(markdown);
  return {
    html,
    toc: extractToc(markdown),
    readingMinutes: minutes,
    wordCount,
    hasMath: html.includes("katex"),
    hasMermaid: html.includes("data-mermaid"),
  };
}
