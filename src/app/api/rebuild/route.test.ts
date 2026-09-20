// @vitest-environment node
import { createHmac } from "node:crypto"
import { afterEach, describe, expect, it, vi } from "vitest"

import { GET, POST } from "./route"

/**
 * Phase 6.7 审计补齐（P1#7）：重建接收端的负路径契约——
 * 未配置 501 / 坏签名 401 / 过期与未来时间戳 401 / 篡改 body 401 /
 * 旧 secret 拒绝 / NEXT secret 接受 / 重放拒绝 / shell 元字符命令 500。
 */

const SECRET = "test-rebuild-secret-current"
const SECRET_NEXT = "test-rebuild-secret-next"
/**
 * 成功路径需要一个「无参数、无空格路径、必成功退出」的可执行文件：
 * - Windows：System32\hostname.exe（路径无空格；node.exe 在 Program Files 下会被
 *   按空白切分破坏 argv[0]，真实部署的命令由运维配置，不受此约束）
 * - Unix：/bin/true
 */
const COMMAND = process.platform === "win32" ? "C:/Windows/System32/hostname.exe" : "/bin/true"

function sign(secret: string, timestamp: string, rawBody: string): string {
  return `sha256=${createHmac("sha256", secret).update(`${timestamp}:${rawBody}`).digest("hex")}`
}

function makeRequest(headers: Record<string, string>, body: string): Request {
  return new Request("http://localhost/api/rebuild", { method: "POST", headers, body })
}


afterEach(() => {
  vi.unstubAllEnvs()
})

describe("POST /api/rebuild 接收端安全契约", () => {
  it("未配置 SECRET/COMMAND → 501", async () => {
    vi.stubEnv("BLOG_REBUILD_SECRET", "")
    vi.stubEnv("BLOG_REBUILD_COMMAND", "")
    const res = await POST(makeRequest({}, "{}"))
    expect(res.status).toBe(501)
  })

  it("有效 CURRENT secret 签名 → 200 执行（无 shell 命令）", async () => {
    vi.stubEnv("BLOG_REBUILD_COMMAND", `${COMMAND}`)
    vi.stubEnv("BLOG_REBUILD_SECRET", SECRET)
    vi.stubEnv("BLOG_REBUILD_SECRET_NEXT", "")
    const ts = String(Math.floor(Date.now() / 1000))
    const body = '{"type":"rebuild"}'
    const res = await POST(
      makeRequest({ "x-dsl-timestamp": ts, "x-dsl-signature": sign(SECRET, ts, body) }, body),
    )
    expect(res.status).toBe(200)
    expect((await res.json()).status).toBe("ok")
  })

  it("NEXT secret（轮换重叠期）→ 200；旧三方 secret → 401", async () => {
    vi.stubEnv("BLOG_REBUILD_COMMAND", `${COMMAND}`)
    vi.stubEnv("BLOG_REBUILD_SECRET", SECRET)
    vi.stubEnv("BLOG_REBUILD_SECRET_NEXT", SECRET_NEXT)
    const ts = String(Math.floor(Date.now() / 1000))
    const body = '{"type":"rebuild"}'
    // NEXT
    const resNext = await POST(
      makeRequest(
        { "x-dsl-timestamp": ts, "x-dsl-signature": sign(SECRET_NEXT, ts, body) },
        body,
      ),
    )
    expect(resNext.status).toBe(200)
    // 旧三方（非 CURRENT/NEXT）
    const resOld = await POST(
      makeRequest(
        {
          "x-dsl-timestamp": ts,
          "x-dsl-signature": sign("retired-secret", ts, body),
        },
        body,
      ),
    )
    expect(resOld.status).toBe(401)
  })

  it("过期时间戳（-301s，签名有效）→ 401", async () => {
    vi.stubEnv("BLOG_REBUILD_COMMAND", `${COMMAND}`)
    vi.stubEnv("BLOG_REBUILD_SECRET", SECRET)
    vi.stubEnv("BLOG_REBUILD_SECRET_NEXT", "")
    const ts = String(Math.floor(Date.now() / 1000) - 301)
    const body = "{}"
    const res = await POST(
      makeRequest({ "x-dsl-timestamp": ts, "x-dsl-signature": sign(SECRET, ts, body) }, body),
    )
    expect(res.status).toBe(401)
  })

  it("未来时间戳（+301s，签名有效）→ 401", async () => {
    vi.stubEnv("BLOG_REBUILD_COMMAND", `${COMMAND}`)
    vi.stubEnv("BLOG_REBUILD_SECRET", SECRET)
    vi.stubEnv("BLOG_REBUILD_SECRET_NEXT", "")
    const ts = String(Math.floor(Date.now() / 1000) + 301)
    const body = "{}"
    const res = await POST(
      makeRequest({ "x-dsl-timestamp": ts, "x-dsl-signature": sign(SECRET, ts, body) }, body),
    )
    expect(res.status).toBe(401)
  })

  it("篡改 body（签名对应原文）→ 401", async () => {
    vi.stubEnv("BLOG_REBUILD_COMMAND", `${COMMAND}`)
    vi.stubEnv("BLOG_REBUILD_SECRET", SECRET)
    vi.stubEnv("BLOG_REBUILD_SECRET_NEXT", "")
    const ts = String(Math.floor(Date.now() / 1000))
    const signedBody = '{"type":"rebuild"}'
    const res = await POST(
      makeRequest(
        { "x-dsl-timestamp": ts, "x-dsl-signature": sign(SECRET, ts, signedBody) },
        '{"type":"rebuild","injected":true}',
      ),
    )
    expect(res.status).toBe(401)
  })

  it("重放（同 ts+签名第二次）→ 401", async () => {
    vi.stubEnv("BLOG_REBUILD_COMMAND", `${COMMAND}`)
    vi.stubEnv("BLOG_REBUILD_SECRET", SECRET)
    vi.stubEnv("BLOG_REBUILD_SECRET_NEXT", "")
    const ts = String(Math.floor(Date.now() / 1000))
    const body = '{"type":"replay-probe"}'
    const headers = { "x-dsl-timestamp": ts, "x-dsl-signature": sign(SECRET, ts, body) }
    const first = await POST(makeRequest(headers, body))
    expect(first.status).toBe(200)
    const replay = await POST(makeRequest(headers, body))
    expect(replay.status).toBe(401)
  })

  it("BLOG_REBUILD_COMMAND 含 shell 元字符 → 500（无 shell 契约）", async () => {
    vi.stubEnv("BLOG_REBUILD_SECRET", SECRET)
    vi.stubEnv("BLOG_REBUILD_SECRET_NEXT", "")
    vi.stubEnv("BLOG_REBUILD_COMMAND", `${COMMAND} --version; rm -rf /`)
    const ts = String(Math.floor(Date.now() / 1000))
    const body = "{}"
    const res = await POST(
      makeRequest({ "x-dsl-timestamp": ts, "x-dsl-signature": sign(SECRET, ts, body) }, body),
    )
    expect(res.status).toBe(500)
  })
})

describe("GET /api/rebuild", () => {
  it("仅支持 POST → 405", async () => {
    expect((await GET()).status).toBe(405)
  })
})
