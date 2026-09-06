import { NextRequest, NextResponse } from "next/server";
import { getContentRepository } from "@/lib/content-repository";
import type { PostKind } from "@/types/content";

/**
 * 关键词搜索。搜索对象是**内容本身**（当前全部为中文，zh-CN 默认仓库），
 * 因此不设 locale 参数（Phase 8B）；英文内容进入仓库后可扩展 ?locale=。
 * 界面文案（palette / 搜索页）由各 locale 树词典化，与此接口无关。
 */
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const q = params.get("q") ?? "";
  const kindParam = params.get("kind");
  const kind: PostKind | "all" =
    kindParam === "article" || kindParam === "note" || kindParam === "devlog"
      ? kindParam
      : "all";
  const limit = Math.min(Number(params.get("limit") ?? 10) || 10, 30);

  const results = await getContentRepository().search(q, { kind, limit });
  return NextResponse.json(
    { results },
    { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } }
  );
}
