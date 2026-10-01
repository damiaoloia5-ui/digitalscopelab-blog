import { NextRequest, NextResponse } from "next/server";

/**
 * 文章评论 API 代理：前台 → 统一 API（/api/v1/blog/posts/:slug/comments）。
 * slug 来自路由参数（服务端渲染路径，不直接拼 URL——经 encodeURIComponent 安全化）。
 */

const ALLOWED_API_BASES = [
  process.env.API_INTERNAL_URL,
  process.env.NEXT_PUBLIC_API_URL,
  "http://127.0.0.1:3010",
].filter((value): value is string => value !== undefined && value.length > 0);

function safeApiUrl(path: string): string {
  const base = ALLOWED_API_BASES[0];
  if (!base.startsWith("http://") && !base.startsWith("https://")) {
    throw new Error("[blog-proxy] 不支持的 API 协议");
  }
  return `${base.replace(/\/$/, "")}${path}`;
}

function isValidSlug(slug: string): boolean {
  return (
    /^[a-zA-Z0-9\-_]+$/.test(slug) && slug.length > 0 && slug.length <= 200
  );
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!isValidSlug(slug)) {
    return NextResponse.json({ success: false, data: [], error: null });
  }
  const res = await fetch(
    safeApiUrl(`/api/v1/blog/posts/${encodeURIComponent(slug)}/comments`),
    {
      redirect: "error",
    },
  );
  return NextResponse.json(await res.json(), { status: res.status });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!isValidSlug(slug)) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "文章不存在" } },
      { status: 404 },
    );
  }

  const forwarded = req.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() ?? "";
  if (ip.length > 0 && !/^[0-9a-fA-F.:[\]]+$/.test(ip)) {
    return NextResponse.json(
      { success: false, error: { code: "BAD_REQUEST" } },
      { status: 400 },
    );
  }

  const res = await fetch(
    safeApiUrl(`/api/v1/blog/posts/${encodeURIComponent(slug)}/comments`),
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(ip.length > 0 ? { "X-Forwarded-For": ip } : {}),
      },
      body: await req.text(),
      redirect: "error",
    },
  );
  return NextResponse.json(await res.json(), { status: res.status });
}
