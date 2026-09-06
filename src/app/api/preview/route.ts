import { NextResponse } from "next/server";

import { renderMarkdown } from "@/lib/content/markdown";

/**
 * 受保护的真实管线预览（Ecosystem v1 / Phase 8F，ADR-023）。
 *
 * DigitalScope Admin 的 Blog 编辑器经 api-server 代理调用本端点，
 * 使用与公开站**完全相同**的 remark/rehype 管线（Shiki 双主题 / Mermaid /
 * KaTeX / Callout / 行高亮）渲染 Markdown，返回安全 HTML（管线内含
 * rehype-sanitize 白名单，无原始 HTML 注入面）。
 *
 * - 鉴权：X-Preview-Token === BLOG_PREVIEW_TOKEN（服务间令牌，不进前端）；
 *   未配置 → 501（安全默认）；
 * - no-store + X-Robots-Tag noindex：预览内容永不入缓存与索引；
 * - 仅接受 Markdown 源文（≤500KB），不接收 HTML。
 */
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export async function POST(request: Request): Promise<NextResponse> {
  const token = process.env.BLOG_PREVIEW_TOKEN;
  if (token === undefined || token.length === 0) {
    return NextResponse.json(
      { error: { code: "NOT_CONFIGURED", message: "预览端点未配置（BLOG_PREVIEW_TOKEN）" } },
      { status: 501, headers: NO_STORE },
    );
  }
  if (request.headers.get("x-preview-token") !== token) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "无效的预览令牌" } },
      { status: 401, headers: NO_STORE },
    );
  }

  let content = "";
  try {
    const body = (await request.json()) as { content?: unknown };
    if (typeof body.content !== "string") throw new Error("content 必须是字符串");
    if (body.content.length > 500_000) throw new Error("内容超出 500KB 上限");
    content = body.content;
  } catch (error) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: error instanceof Error ? error.message : "请求体非法" } },
      { status: 400, headers: NO_STORE },
    );
  }

  const rendered = await renderMarkdown(content);
  return NextResponse.json(
    {
      html: rendered.html,
      toc: rendered.toc,
      readingMinutes: rendered.readingMinutes,
      wordCount: rendered.wordCount,
      hasMath: rendered.hasMath,
      hasMermaid: rendered.hasMermaid,
    },
    { headers: NO_STORE },
  );
}
