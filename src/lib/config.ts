/**
 * 站点配置（Phase 6.3.1 / P0-2 起含 SITE_URL 守卫）。
 *
 * NEXT_PUBLIC_SITE_URL 决定 canonical / og:url / og:image / sitemap / RSS /
 * JSON-LD 的绝对地址。此前缺省会静默回退占位域名 blog.example.com 并被
 * 烘焙进产物——现在：
 * - 生产（build / start）缺失或非法 → **fail-fast**，错误信息给出修复指引；
 * - 开发（next dev / test）缺失 → 显式回退 http://localhost:3000 并告警。
 */

const DEV_FALLBACK_URL = "http://localhost:3000";

function resolveSiteUrl(): string {
  const env = process.env as Record<string, string | undefined>;
  const raw = env.NEXT_PUBLIC_SITE_URL;
  // 间接读取：vite/vitest 会在编译期替换字面量 process.env.NODE_ENV
  const isProduction = env["NODE_ENV"] === "production";

  if (raw === undefined || raw.trim().length === 0) {
    if (isProduction) {
      throw new Error(
        "[site-config] NEXT_PUBLIC_SITE_URL 未设置：生产环境拒绝使用占位域名" +
          "（canonical/OG/sitemap/RSS 将被污染）。请在构建与运行环境注入该变量" +
          "（如 https://blog.digitalscopelab.com）；本地开发可显式设置" +
          ` ${DEV_FALLBACK_URL}。`,
      );
    }
    console.warn(
      `[site-config] NEXT_PUBLIC_SITE_URL 未设置，开发环境回退 ${DEV_FALLBACK_URL}`,
    );
    return DEV_FALLBACK_URL;
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(
      `[site-config] NEXT_PUBLIC_SITE_URL 不是合法 URL："${raw}"` +
        "（示例：https://blog.digitalscopelab.com）",
    );
  }
  if (parsed.protocol !== "https:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
    throw new Error(
      `[site-config] NEXT_PUBLIC_SITE_URL 必须是 https://（本地调试可用 localhost）：${raw}`,
    );
  }
  return raw.replace(/\/$/, "");
}

export const siteUrl = resolveSiteUrl();

export const siteConfig = {
  name: "DigitalScope Blog",
  title: "DigitalScope Blog — Engineering · Software · AI · Notes",
  description: "记录开发、学习与构建产品的过程。",
  url: siteUrl,
  locale: "zh-CN",
  author: {
    name: "DigitalScope",
    /** 站内展示的一句简介（真实，不虚构头衔） */
    bio: "Full-stack developer. 写代码，也写字。",
    github: "https://github.com/digitalscopelab",
  },
} as const;

/** 主导航：key 用于查词典（Phase 8B），title 为词典对齐前的展示兜底 */
export const mainNav = [
  { key: "articles", title: "Articles", href: "/articles" },
  { key: "series", title: "Series", href: "/series" },
  { key: "devlogs", title: "Devlogs", href: "/devlogs" },
  { key: "notes", title: "Notes", href: "/notes" },
  { key: "archive", title: "Archive", href: "/archive" },
] as const;

export type MainNavKey = (typeof mainNav)[number]["key"];
