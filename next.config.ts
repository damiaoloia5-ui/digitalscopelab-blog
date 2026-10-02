import type { NextConfig } from "next";

/**
 * Phase 6.3.8：应用层安全响应头兜底（nginx 样例仍是最外层防线）。
 * 不设 CSP：Next.js 运行时 + Shiki/KaTeX 内联样式需要大范围 unsafe-inline，
 * 低约束 CSP 的实际防护价值有限——严格 CSP 属 nginx 层后续工作
 * （见 deploy/nginx.conf.example 与 docs/SECURITY.md）。
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // 生产 standalone 产物（deploy.sh / docs/DEPLOYMENT.md §2 的部署契约：
  // rsync .next/standalone → 服务器 symlink 切换；1G 生产机不执行 npm install）
  output: "standalone",
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/rss.xml",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
      },
    ];
  },
};

export default nextConfig;
