import { NextRequest, NextResponse } from "next/server";

/**
 * 留言板 API 代理：前台 → 统一 API（/api/v1/blog/guestbook）。
 *
 * SSRF 安全：目标 URL 从环境变量拼接固定路径，不接受用户输入的 URL；
 * 路径参数仅透传已知 query key（page/pageSize），无用户可控 URL 片段。
 */

const ALLOWED_API_BASES = [
  process.env.API_INTERNAL_URL,
  process.env.NEXT_PUBLIC_API_URL,
  "http://127.0.0.1:3010",
].filter((value): value is string => value !== undefined && value.length > 0);

function safeApiUrl(path: string): string {
  const base = ALLOWED_API_BASES[0];
  // 仅允许 http/https 协议且 base 来自受信环境变量
  if (!base.startsWith("http://") && !base.startsWith("https://")) {
    throw new Error("[blog-proxy] 不支持的 API 协议");
  }
  return `${base.replace(/\/$/, "")}${path}`;
}

function isAllowedQuery(key: string): boolean {
  return key === "page" || key === "pageSize" || key === "status";
}

export async function GET(req: NextRequest) {
  const params = new URLSearchParams();
  req.nextUrl.searchParams.forEach((value, key) => {
    if (isAllowedQuery(key) && /^\d+$/.test(value)) params.set(key, value);
  });
  const res = await fetch(
    safeApiUrl(`/api/v1/blog/guestbook?${params.toString()}`),
  );
  return NextResponse.json(await res.json(), { status: res.status });
}

export async function POST(req: NextRequest) {
  // IP 从可信代理头提取并做格式校验（不参与 URL 构建）
  const forwarded = req.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() ?? "";
  if (ip.length > 0 && !/^[0-9a-fA-F.:[\]]+$/.test(ip)) {
    return NextResponse.json(
      { success: false, error: { code: "BAD_REQUEST" } },
      { status: 400 },
    );
  }

  const res = await fetch(safeApiUrl("/api/v1/blog/guestbook"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(ip.length > 0 ? { "X-Forwarded-For": ip } : {}),
    },
    body: await req.text(),
    redirect: "error", // 禁止跟随重定向（防 SSRF redirect）
  });
  return NextResponse.json(await res.json(), { status: res.status });
}
