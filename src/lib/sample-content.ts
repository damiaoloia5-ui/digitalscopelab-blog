import type {
  DevlogEntry,
  PostSummary,
  ProjectRef,
  SeriesRef,
  TopicRef,
} from "@/types/content";

/**
 * Phase 0 骨架占位内容。
 * Phase 3 内容引擎上线后由数据库（repo 层）替换，本文件届时删除。
 */

export const samplePosts: PostSummary[] = [
  {
    slug: "server-from-scratch-04-nodejs-pm2",
    title: "从零搭建个人服务器（04）：Node.js 与 PM2",
    description:
      "完整记录 Node.js 生产环境部署与 PM2 守护配置：进程守护、集群模式、开机自启与日志管理。",
    kind: "article",
    date: "2026-09-05",
    readingMinutes: 12,
    category: { name: "Server", slug: "server" },
    tags: [
      { name: "nodejs", slug: "nodejs" },
      { name: "pm2", slug: "pm2" },
      { name: "deploy", slug: "deploy" },
    ],
    featured: true,
    seriesSlug: "server-from-scratch",
    seriesOrder: 4,
  },
  {
    slug: "nginx-https-complete-guide",
    title: "Nginx HTTPS：从证书申请到 A+ 评级",
    description:
      "Let's Encrypt 证书、TLS 1.3、HSTS、OCSP Stapling 与安全响应头的完整实践清单。",
    kind: "article",
    date: "2026-09-03",
    readingMinutes: 9,
    category: { name: "Server", slug: "server" },
    tags: [
      { name: "nginx", slug: "nginx" },
      { name: "https", slug: "https" },
      { name: "security", slug: "security" },
    ],
    featured: true,
    seriesSlug: "server-from-scratch",
    seriesOrder: 3,
  },
  {
    slug: "ubuntu-init-checklist",
    title: "Ubuntu 22.04 初始化 Checklist",
    description: "新服务器到手后的 20 分钟：用户、SSH、防火墙、时区与基础安全项。",
    kind: "article",
    date: "2026-09-01",
    readingMinutes: 6,
    category: { name: "Server", slug: "server" },
    tags: [
      { name: "ubuntu", slug: "ubuntu" },
      { name: "linux", slug: "linux" },
    ],
    seriesSlug: "server-from-scratch",
    seriesOrder: 2,
  },
  {
    slug: "mermaid-dual-theme",
    title: "给 Mermaid 图表做 Light / Dark 双主题",
    description: "基于 CSS 变量的 Mermaid 主题切换方案，让架构图在夜间模式下不发亮。",
    kind: "article",
    date: "2026-08-28",
    readingMinutes: 8,
    category: { name: "Frontend", slug: "frontend" },
    tags: [
      { name: "mermaid", slug: "mermaid" },
      { name: "css", slug: "css" },
    ],
  },
  {
    slug: "react-server-components-notes",
    title: "重读 React Server Components：一年后的实践答案",
    description: "组件边界、数据获取与缓存策略——RSC 落地一年后值得记住的十件事。",
    kind: "article",
    date: "2026-08-20",
    readingMinutes: 15,
    category: { name: "Frontend", slug: "frontend" },
    tags: [
      { name: "react", slug: "react" },
      { name: "nextjs", slug: "nextjs" },
    ],
    featured: true,
  },
  {
    slug: "llm-eval-basics",
    title: "给个人项目加一层最简 LLM 评测",
    description: "不引入重框架，用 100 行脚本为 AI 功能建立可回归的评测基线。",
    kind: "article",
    date: "2026-08-12",
    readingMinutes: 10,
    category: { name: "AI", slug: "ai" },
    tags: [
      { name: "llm", slug: "llm" },
      { name: "eval", slug: "eval" },
    ],
  },
];

export const sampleSeries: SeriesRef[] = [
  {
    slug: "server-from-scratch",
    title: "从零搭建个人服务器",
    description: "从 VPS 选购到 HTTPS 与监控告警的完整实践。",
    publishedCount: 4,
    totalCount: 7,
    latestDate: "2026-09-05",
  },
  {
    slug: "mermaid-in-action",
    title: "Mermaid 实战",
    description: "用代码画清每一张架构图。",
    publishedCount: 2,
    totalCount: 5,
    latestDate: "2026-08-28",
  },
];

export const sampleDevlogs: DevlogEntry[] = [
  {
    number: 7,
    title: "Chen ER Diagram Support",
    milestone: "ER 图编辑",
    version: "v0.7.2",
    date: "2026-09-04",
    slug: "devlog-007-chen-er-diagram",
  },
  {
    number: 6,
    title: "Canvas 性能优化：脏矩形重绘",
    milestone: "渲染引擎",
    version: "v0.6.0",
    date: "2026-08-25",
    slug: "devlog-006-dirty-rect",
  },
];

export const sampleTopics: TopicRef[] = [
  { name: "Server", slug: "server", count: 12 },
  { name: "Frontend", slug: "frontend", count: 21 },
  { name: "AI", slug: "ai", count: 8 },
  { name: "DevOps", slug: "devops", count: 9 },
];

export const sampleTags = [
  { name: "nginx", slug: "nginx" },
  { name: "linux", slug: "linux" },
  { name: "react", slug: "react" },
  { name: "nextjs", slug: "nextjs" },
  { name: "llm", slug: "llm" },
  { name: "deploy", slug: "deploy" },
];

export const sampleProjects: ProjectRef[] = [
  {
    name: "DigitalScope Diagram",
    slug: "digitalscope-diagram",
    tagline: "开源 Web 图表工具：架构图、ER 图、流程图。",
    status: "ACTIVE",
  },
  {
    name: "Blog 2.0",
    slug: "blog-2",
    tagline: "你正在看的这个博客——写作与阅读体验的长期实验。",
    status: "ACTIVE",
  },
];

/** 文章详情骨架的示例章节（阅读内核 Phase 2 落地后移除） */
export const sampleArticleSections = [
  { id: "runtime", title: "运行时选择", level: 2 as const },
  { id: "pm2-guard", title: "进程守护", level: 2 as const },
  { id: "pm2-config", title: "配置文件", level: 3 as const },
  { id: "nginx-proxy", title: "Nginx 反向代理", level: 2 as const },
  { id: "checklist", title: "上线检查清单", level: 2 as const },
];
