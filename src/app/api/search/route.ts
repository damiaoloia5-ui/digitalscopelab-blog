import { NextRequest, NextResponse } from "next/server";
import { getContentRepository } from "@/lib/content-repository";
import { createRateLimiter } from "@/lib/rate-limit";
import type { PostKind } from "@/types/content";

/**
 * 关键词搜索。搜索对象是**内容本身**（当前全部为中文，zh-CN 默认仓库），
 * 因此不设 locale 参数（Phase 8B）；英文内容进入仓库后可扩展 ?locale=。
 * 界面文案（palette / 搜索页）由各 locale 树词典化，与此接口无关。
 *
 * Phase 6.3.6 防护：
 * - q 截断至 100 字符（超长查询直接拒绝，防一次性大 payload 扫描）；
 * - 每 IP 滑动窗口限速（60 次/分钟，内存实现——单实例静态站足够；
 *   多实例部署时该限制退化为每实例独立计数，可接受）。
 */
export const dynamic = "force-dynamic";

const MAX_QUERY_LENGTH = 100;

const limiter = createRateLimiter({ limit: 60, windowMs: 60_000 });

export async function GET(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  if (limiter.hit(ip)) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "请求过于频繁，请稍后再试" } },
      { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "60" } },
    );
  }

  const params = req.nextUrl.searchParams;
  const q = params.get("q") ?? "";
  if (q.length > MAX_QUERY_LENGTH) {
    return NextResponse.json(
      { error: { code: "QUERY_TOO_LONG", message: `查询长度超过 ${MAX_QUERY_LENGTH} 字符` } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  const kindParam = params.get("kind");
  const kind: PostKind | "all" =
    kindParam === "article" || kindParam === "note" || kindParam === "devlog"
      ? kindParam
      : "all";
  const limit = Math.min(Number(params.get("limit") ?? 10) || 10, 30);

  const results = await getContentRepository().search(q, { kind, limit });
  return NextResponse.json(
    { results },
    { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } },
  );
}
