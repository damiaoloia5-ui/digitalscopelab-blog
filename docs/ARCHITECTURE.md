# DigitalScope Blog 2.0 — ARCHITECTURE

---

## 1. 技术栈（决策）

| 层 | 选型 | 版本基线 | 备注 |
|---|---|---|---|
| 框架 | Next.js（App Router） | 15+ | RSC 优先；SSG/ISR/SSR 混合 |
| 语言 | TypeScript | 5.x | strict |
| UI | Tailwind CSS | v4 | `@theme inline` 桥接 DS-DS tokens |
| 组件 | shadcn/ui（契约层）+ 自研组件 | — | 视觉由 DS-DS 覆写，禁止默认观感 |
| ORM | Prisma | 6.x | MySQL provider |
| 数据库 | MySQL | 8.x | utf8mb4；LongText 存正文 |
| 内容 | Markdown（remark/rehype 管线） | — | 预留 MDX 扩展点（CONTENT_MODEL §4） |
| 高亮 | Shiki | latest | SSR 双主题 css-variables |
| 编辑器 | CodeMirror 6 | 6.x | Studio（Phase 4） |
| 主题 | next-themes | — | class 策略 |
| 运行时 | Node.js | ≥20 LTS（服务器 22.04 + PM2） | |
| 反代 | Nginx | 1.18+ | TLS / gzip / cache |
| 后期 | Meilisearch / Redis / Cloudflare R2 / sharp | — | 按阶段引入 |

**包管理**：npm（lock 提交）。**代码质量**：ESLint（next core-web-vitals + typescript）+ Prettier + `tsc --noEmit`。

---

## 2. 系统架构

```
                    ┌──────────────────────────────────────────┐
   Visitor ──────►  │  Nginx (TLS, HTTP/2, 静态资源, 缓存)       │
                    └───────────────┬──────────────────────────┘
                                    │ proxy_pass
                    ┌───────────────▼──────────────────────────┐
                    │  Next.js (Node, PM2 cluster)              │
                    │  ┌────────────┐  ┌─────────────────────┐ │
                    │  │ Public App │  │ Studio App (/studio) │ │
                    │  │ RSC/ISR    │  │ Editor + Server Act. │ │
                    │  └─────┬──────┘  └──────────┬──────────┘ │
                    │        │   lib/content      │ lib/repo    │
                    │        ▼                    ▼            │
                    │  ┌───────────────────────────────┐       │
                    │  │  Domain Layer (services)       │       │
                    │  │  posts/series/media/search/…   │       │
                    │  └──────┬───────────────┬────────┘       │
                    │         │               │                │
                    │  ┌──────▼─────┐  ┌──────▼──────────┐     │
                    │  │ Prisma/    │  │ Media Storage    │     │
                    │  │ MySQL      │  │ (本地→R2 可切换)  │     │
                    │  └────────────┘  └─────────────────┘     │
                    └──────────────────────────────────────────┘
   Author ──────►  /studio（Session Cookie 认证，middleware 守卫）
```

- **单体优先**：单 Next.js 应用包含公开端与 Studio，同一进程部署（PM2 cluster 2+ 实例）；流量到量级前不拆服务
- **读路径**：游客端全部 RSC；列表/详情 ISR（`revalidate` + 发布时 `revalidateTag/revalidatePath` 主动刷新）
- **写路径**：Studio 用 Server Actions + Route Handlers（上传/预览渲染）

---

## 3. 渲染策略（按路由）

| 路由 | 策略 | 说明 |
|---|---|---|
| `/` | ISR 300s + 发布主动刷新 | 首页聚合 |
| `/articles`（含分页/过滤） | ISR 300s | searchParams 变体有限（分类数） |
| `/articles/[slug]` | ISR（无限期）+ `generateStaticParams` 预热已发布 | 发布/编辑时按 tag revalidate |
| `/series` `/series/[slug]` | ISR 600s | |
| `/devlogs` `/notes` `/tags` `/categories` `/archive` | ISR 600s | |
| `/about` `/search`/壳 | Static | 搜索结果客户端拉取 API |
| `/studio/**` | Dynamic + `no-store` | 认证页面禁缓存 |
| `/rss.xml` `/sitemap.xml` | Route Handler + 缓存头 | 1h |

`contentHtml` 渲染缓存于 DB（CONTENT_MODEL §2.1），ISR 命中时零渲染开销；
Markdown 源变更 → 保存时同步重渲染（异步队列，Phase 3）。

---

## 4. 应用目录结构（决策：按域分层，避免机械照搬）

```
digitalscopelab-blog/
├─ docs/                        # 规划文档（本目录）
├─ prisma/                      # schema.prisma + seed + migrations
├─ public/                      # 静态资源（favicon 等）
├─ scripts/                     # 导出/导入/链接检查等运维脚本
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx             # 根：html/body/字体/Theme/默认 SEO
│  │  ├─ (public)/              # 游客端路由组（Header/Footer 布局）
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx            # 首页
│  │  │  ├─ articles/…
│  │  │  ├─ series/… devlogs/… notes/… projects/…
│  │  │  ├─ categories/[slug]/ tags/… archive/ about/ search/
│  │  │  └─ not-found.tsx       # 404（路由组级）
│  │  ├─ studio/                # 写作后台（独立布局，无站点 Header）
│  │  │  ├─ layout.tsx          # 认证守卫 + Studio Shell
│  │  │  ├─ page.tsx            # Writing Studio 首页
│  │  │  └─ posts/… series/… media/… taxonomy/… settings/
│  │  ├─ api/
│  │  │  ├─ search/             # 搜索接口（Provider 后）
│  │  │  ├─ preview/            # 编辑器预览渲染（内部）
│  │  │  └─ media/upload/       # 上传（Phase 4）
│  │  ├─ robots.ts  sitemap.ts
│  │  └─ rss.xml/route.ts
│  ├─ components/
│  │  ├─ ui/                    # shadcn 契约组件（button 等）
│  │  ├─ layout/                # site-header / site-footer / container
│  │  ├─ article/               # ArticleBody/TOC/CodeBlock/Callout/…（阅读内核）
│  │  ├─ studio/                # 编辑器/Inspector/…（写作内核）
│  │  └─ common/                # SectionLabel/EmptyState/ThemeToggle…
│  ├─ features/                 # 跨组件域逻辑（文章列表块/搜索面板/系列导航）
│  ├─ lib/
│  │  ├─ content/               # ★ 渲染管线：remark/rehype/shiki（公开与预览共用）
│  │  ├─ repo/                  # Prisma 数据访问（唯一查询出口）
│  │  ├─ search/                # SearchProvider 接口 + 实现
│  │  ├─ auth/                  # Session（Phase 4）
│  │  ├─ media/                 # 存储 Driver（local / r2）
│  │  ├─ config.ts              # 站点配置（名称/URL/导航/作者）
│  │  └─ utils.ts
│  ├─ hooks/                    # useTheme 已由 next-themes；toc/debounce…
│  ├─ types/                    # 领域类型（与 Prisma 生成类型互补）
│  └─ styles/                   #（并入 globals.css，不单独设）
└─ tests/（e2e/ unit 与源码同目录 *.test.ts，见 TESTING.md）
```

分层规则：`app` 只做路由与组合；业务在 `lib/repo`+`services`；
`components` 无数据获取（数据经 props）；`lib/content` 无 DB 依赖（纯函数）。

---

## 5. 渲染管线（lib/content，Phase 2–3 落地）

```
Markdown 源
  → remark-parse + gfm（表/任务/脚注/删除线）
  → remark-math（预留）
  → 自研 remark 插件：
      · directives → Callout(:::type)
      · 围栏 meta 解析（title/行高亮/行号开关）
      · 图片档位属性（wide/full）
      · 标题锚点（github-slugger，中文拼音 slug）
      · 外链标记（↗ + rel）
  → rehype：katex（预留）/ mermaid 代码围栏占位（客户端或 SSR 二选一，P2 决策）/
      图片 → next/image 结构化数据
  → Shiki（rehype-pretty-code/shiki 官方，双主题 css-variables）
  → sanitize（rehype-sanitize 白名单，见 SECURITY.md）
  → serialize → contentHtml + TOC + 统计（字数/图片数/链接清单）
```

**关键约束**：`/api/preview` 与公开页调用**同一** `renderMarkdown()` —— 预览即真实（AUTHORING §3.2）。

---

## 6. 搜索抽象（决策 D9）

```ts
// lib/search/types.ts
export interface SearchDoc { id, kind, title, description, tags, content, publishedAt, url }
export interface SearchProvider {
  index(docs: SearchDoc[]): Promise<void>;       // 发布/删除/更新时同步
  search(q: string, opts?: { kind?, limit? }): Promise<SearchHit[]>;
}
```

| 阶段 | 实现 | 说明 |
|---|---|---|
| Phase 3–4 | `DbLikeProvider`（title/description/tags LIKE + 简单排序） | 零依赖可用 |
| Phase 5 | `DbFulltextProvider`（MySQL FULLTEXT ngram） | 中文分词可用的最小升级 |
| Phase 8 | `MeilisearchProvider`（同接口，配置切换） | 权重/ typo / 高亮 |

UI（Command Palette / /search）只面向接口 → 无死绑定。

---

## 7. 媒体存储抽象

`MediaDriver { put(buffer, key) → url; delete(key) }`：Phase 4 本地磁盘
（Nginx 直接服务 `/media/*` 静态文件，长缓存+immutable），Phase 8 可切 R2
（Driver 替换 + key 不变）。上传服务端 sharp：压缩 q82 + AVIF/WebP + 宽度上限 2000px。

---

## 8. 认证与会话（Phase 4，规划）

- 单管理员：用户名+密码（argon2id 哈希）或 Passkey（WebAuthn，优先评估）
- Session：服务端会话表 + HttpOnly Secure SameSite=Lax Cookie；滑动过期 7d
- `/studio/**` middleware 守卫；API 内部接口（preview/upload）双重校验
- 登录限速（IP+账号维度，Redis 或内存窗口）→ 详见 SECURITY.md

---

## 9. 可观测性

- 日志：pino（结构化），PM2 托管，logrotate
- 错误：self-host Sentry（可选 Phase 8）或最小化 error boundary + 日志告警
- 性能：Lighthouse CI（关键页面跑分进验收）+ Umami 流量（Phase 8）

---

## 10. 关键架构决策记录（ADR 摘要）

| ADR | 决策 | 备选 | 理由 |
|---|---|---|---|
| ADR-1 | Next.js 单体承载公开端+Studio | 分离两个应用 | 共享渲染管线与组件；单作者流量下单体足够；部署简单一半 |
| ADR-2 | ISR 而非纯 SSG/SSR | 全静态 / 全动态 | 发布即刷新（revalidateTag）兼顾性能与即时性；DB 为源无法纯 SSG |
| ADR-3 | contentHtml 落库缓存 | 每请求渲染 | 长文 Shiki 渲染 100ms+，缓存后 TTFB 稳定；失效由保存动作驱动 |
| ADR-4 | Server Actions 为主写路径 | tRPC/REST | 单作者低并发，类型安全零依赖；上传/预览保留 Route Handler |
| ADR-5 | npm 而非 pnpm | pnpm | 服务器运维简单性优先；无 monorepo 需求 |
