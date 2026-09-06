import { createHmac, timingSafeEqual } from "node:crypto";
import { exec } from "node:child_process";
import { NextResponse } from "next/server";

/**
 * 受保护的重建触发端点（Ecosystem v1 / Phase 8F，ADR-023 配套）。
 *
 * DigitalScope Admin 发布 Blog 内容后经此触发站点重建/再验证：
 * - 鉴权：X-DSL-Timestamp（Unix 秒）+ X-DSL-Signature:
 *   sha256=HMAC(secret, `${timestamp}:${rawBody}`)，时间窗 ±5 分钟防重放；
 * - BLOG_REBUILD_SECRET 未配置 → 501（安全默认：不开放无签名重建）；
 * - 执行 BLOG_REBUILD_COMMAND（运维经环境变量注入的固定命令，不含任何
 *   请求输入；无注入面）；未配置命令 → 501；
 * - 失败仅影响本次重建，不影响当前线上版本（部署由既有 symlink 流程保障）。
 */
export const dynamic = "force-dynamic";

const TIMESTAMP_WINDOW_SECONDS = 300;

function verifySignature(secret: string, timestamp: string, rawBody: string, signature: string): boolean {
  const expected = createHmac("sha256", secret).update(`${timestamp}:${rawBody}`).digest("hex");
  const provided = signature.startsWith("sha256=") ? signature.slice("sha256=".length) : "";
  if (provided.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(provided, "hex"));
}

export async function POST(request: Request): Promise<NextResponse> {
  const secret = process.env.BLOG_REBUILD_SECRET;
  const command = process.env.BLOG_REBUILD_COMMAND;
  if (secret === undefined || secret.length === 0 || command === undefined || command.length === 0) {
    return NextResponse.json(
      { error: { code: "NOT_CONFIGURED", message: "重建端点未配置（BLOG_REBUILD_SECRET / BLOG_REBUILD_COMMAND）" } },
      { status: 501, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
    );
  }

  const timestamp = request.headers.get("x-dsl-timestamp") ?? "";
  const signature = request.headers.get("x-dsl-signature") ?? "";
  const rawBody = await request.text();

  const timestampNumber = Number(timestamp);
  const freshTimestamp =
    Number.isFinite(timestampNumber) && Math.abs(Date.now() / 1000 - timestampNumber) <= TIMESTAMP_WINDOW_SECONDS;
  if (!freshTimestamp || !verifySignature(secret, timestamp, rawBody, signature)) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "签名无效或时间戳过期" } },
      { status: 401, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
    );
  }

  return new Promise<NextResponse>((resolve) => {
    exec(command, { timeout: 15 * 60 * 1000 }, (error, _stdout, stderr) => {
      const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
      if (error !== null) {
        console.error("[rebuild] 失败", { message: error.message, stderr: stderr.slice(0, 500) });
        resolve(
          NextResponse.json(
            { error: { code: "REBUILD_FAILED", message: "重建命令执行失败（详见服务端日志）" } },
            { status: 500, headers },
          ),
        );
        return;
      }
      resolve(NextResponse.json({ status: "ok", rebuiltAt: new Date().toISOString() }, { headers }));
    });
  });
}

export function GET(): NextResponse {
  return NextResponse.json(
    { error: { code: "METHOD_NOT_ALLOWED", message: "仅支持 POST（受保护重建触发）" } },
    { status: 405, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  );
}
