import { NextRequest, NextResponse } from "next/server";
import { getContentRepository } from "@/lib/content-repository";
import type { PostKind } from "@/types/content";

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
