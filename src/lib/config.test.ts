import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * Phase 6.3.1 / P0-2：NEXT_PUBLIC_SITE_URL 守卫。
 * config 在 import 时求值 → 用动态 import + resetModules 驱动各环境分支。
 */

const ENV_KEY = "NEXT_PUBLIC_SITE_URL";

/** NODE_ENV 在 @types/node 里是只读视图——process.env 要求完整描述符 */
function setNodeEnv(value: string): void {
  Object.defineProperty(process.env, "NODE_ENV", {
    value,
    configurable: true,
    writable: true,
    enumerable: true,
  });
}

async function importConfig(): Promise<typeof import("./config")> {
  const mod = await import("./config");
  return mod;
}

afterEach(() => {
  delete process.env[ENV_KEY];
  setNodeEnv("test");
  vi.resetModules();
  vi.restoreAllMocks();
});

describe("site url resolution", () => {
  it("生产构建缺失变量 → fail-fast 且信息含修复指引", async () => {
    delete process.env[ENV_KEY];
    setNodeEnv("production");
    await expect(importConfig()).rejects.toThrow(/NEXT_PUBLIC_SITE_URL 未设置/);
  });

  it("开发缺失 → 显式回退 localhost 并告警（不抛错）", async () => {
    delete process.env[ENV_KEY];
    setNodeEnv("development");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { siteConfig } = await importConfig();
    expect(siteConfig.url).toBe("http://localhost:3000");
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("开发环境回退"));
  });

  it("非法 URL → fail-fast", async () => {
    process.env[ENV_KEY] = "not a url";
    setNodeEnv("production");
    await expect(importConfig()).rejects.toThrow(/不是合法 URL/);
  });

  it("非 https 且非 localhost → fail-fast", async () => {
    process.env[ENV_KEY] = "http://blog.example.com";
    setNodeEnv("production");
    await expect(importConfig()).rejects.toThrow(/必须是 https/);
  });

  it("合法 https（含尾斜杠）→ 去尾斜杠", async () => {
    process.env[ENV_KEY] = "https://blog.digitalscopelab.com/";
    setNodeEnv("production");
    const { siteConfig } = await importConfig();
    expect(siteConfig.url).toBe("https://blog.digitalscopelab.com");
  });

  it("localhost http 调试地址放行", async () => {
    process.env[ENV_KEY] = "http://localhost:4180";
    setNodeEnv("production");
    const { siteConfig } = await importConfig();
    expect(siteConfig.url).toBe("http://localhost:4180");
  });
});
