import { NextResponse } from "next/server";

/**
 * 平台站点配置代理：前台横幅 → 统一 API（/api/v1/site-config）。
 * 目标 URL 从环境变量拼接固定路径，不接受用户输入（与同目录其他代理同规范）。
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

export async function GET() {
  const res = await fetch(safeApiUrl("/api/v1/site-config"), {
    redirect: "error",
  });
  return NextResponse.json(await res.json(), { status: res.status });
}
