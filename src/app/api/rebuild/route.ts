import { createHmac, timingSafeEqual } from "node:crypto";
import { execFile } from "node:child_process";
import { NextResponse } from "next/server";

/**
 * 受保护的重建触发端点（Ecosystem v1 / Phase 8F，ADR-023 配套）。
 *
 * DigitalScope Admin 发布 Blog 内容后经此触发站点重建/再验证：
 * - 鉴权：X-DSL-Timestamp（Unix 秒）+ X-DSL-Signature:
 *   sha256=HMAC(secret, `${timestamp}:${rawBody}`)，时间窗 ±5 分钟防重放；
 * - BLOG_REBUILD_SECRET 未配置 → 501（安全默认：不开放无签名重建）；
 * - 执行 BLOG_REBUILD_COMMAND（运维经环境变量注入的固定命令，不含任何
 *   请求输入）。命令经 execFile **无 shell** 执行并按空白切分为
 *   file + argv；包含 shell 元字符（; | & > < $ ` 引号等）直接 500 拒绝
 *   ——需要管道/重定向的场景请包装为脚本文件后再配置（见 .env.example）；
 * - 失败仅影响本次重建，不影响当前线上版本（部署由既有 symlink 流程保障）。
 */
export const dynamic = "force-dynamic";

const TIMESTAMP_WINDOW_SECONDS = 300;
/** 无 shell 执行契约：这些字符出现即视为非法配置（避免任何 shell 语义歧义） */
const SHELL_META = /[;&|<>$`"'*?!\n\r]/;

/**
 * Phase 6.7 审计加固：重放防护（同签名在时间窗内只允许一次）。
 * 进程内 Map（PM2 cluster 多 worker 时为每进程独立——窗口内的跨 worker 重放
 * 仍可能通过，完整防护需共享存储；此处将单 worker 重放面收敛为一次性）。
 */
const seenSignatures = new Map<string, number>()

function pruneSeen(): void {
  const now = Date.now()
  for (const [key, expiresAt] of seenSignatures) {
    if (expiresAt <= now) seenSignatures.delete(key)
  }
}

function verifySignature(secret: string, timestamp: string, rawBody: string, signature: string): boolean {
  const expected = createHmac("sha256", secret).update(`${timestamp}:${rawBody}`).digest("hex");
  const provided = signature.startsWith("sha256=") ? signature.slice("sha256=".length) : "";
  if (provided.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(provided, "hex"));
}

export async function POST(request: Request): Promise<NextResponse> {
  const secret = process.env.BLOG_REBUILD_SECRET;
  /** Phase 6.1 轮换双值：CURRENT 必配；NEXT 可选（重叠期双读） */
  const secretNext = process.env.BLOG_REBUILD_SECRET_NEXT;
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
  const signatureOk =
    verifySignature(secret, timestamp, rawBody, signature) ||
    (secretNext !== undefined && secretNext.length > 0 && verifySignature(secretNext, timestamp, rawBody, signature));
  const replayKey = `${timestamp}:${signature}`;
  pruneSeen();
  if (!freshTimestamp || !signatureOk || seenSignatures.has(replayKey)) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "签名无效、时间戳过期或重放请求" } },
      { status: 401, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
    );
  }
  seenSignatures.set(replayKey, Date.now() + TIMESTAMP_WINDOW_SECONDS * 1000);

  const argv = command.trim().split(/\s+/);
  const [file, ...args] = argv;
  if (file === undefined || SHELL_META.test(command)) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_COMMAND_CONFIG",
          message: "BLOG_REBUILD_COMMAND 含 shell 元字符或为空（无 shell 执行契约：需要管道/重定向请包装为脚本）",
        },
      },
      { status: 500, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
    );
  }

  return new Promise<NextResponse>((resolve) => {
    execFile(file, args, { timeout: 15 * 60 * 1000, windowsHide: true }, (error, _stdout, stderr) => {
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
