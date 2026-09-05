# DigitalScope Blog 2.0 — ARCHITECTURE

> Phase 0.1 修订：本仓库 = **Blog Public Application**（无任何管理后台）。
> 管理界面统一归属未来的 DigitalScope Unified Administration Center
> （见 ADMIN_INTEGRATION.md / MASTER_PLAN D11）。

---

## 1. 技术栈（决策）

| 层 | 选型 | 版本基线 | 备注 |
|---|---|---|---|
| 框架 | Next.js（App Router） | 15+/16 | RSC 优先；SSG/ISR/SSR 混合 |
| 语言 | TypeScript | 5.x | strict |
| UI | Tailwind CSS | v4 | `@theme inline` 桥接 DS-DS tokens |
| 组件 | shadcn/ui（契约层）+ 自研组件 | — | 视觉由 DS-DS 覆写，禁止默认观感 |
| ORM | Prisma | 6.x | **只读**：作为 ContentRepository 的一种实现（写入所有权待定，见 CONTENT_MODEL §7） |
| 数据库 | MySQL | 8.x | utf8mb4；LongText 存正文 |
| 内容 | Markdown（remark/rehype 管线） | — | 纯函数渲染管线（`lib/content`） |
| 高亮 | Shiki | latest | SSR 双主题 css-variables |
| 主题 | next-themes | — | class 策略 |
| 运行时 | Node.js | ≥20 LTS（服务器 22.04 + PM2） | |
| 反代 | Nginx | 1.18+ | TLS / gzip / cache |
| 后期 | Meilisearch / Redis | — | 按阶段引入（R2/上传等归 Admin） |

**包管理**：npm（lock 提交）。**代码质量**：ESLint（next core-web-vitals + typescript）+ Prettier + `tsc --noEmit`。

---

## 2. 系统架构

### 2.1 当前架构（Blog Public Application）

```
Visitor（Reader）
   │
   ▼
Nginx (TLS, HTTP/2, 静态资源, 缓存)
   │
   ▼
DigitalScope Blog — Next.js Public Application
   │
   ├─ Public Routes（/、/articles、/series、/devlogs、/notes、…）
   ├─ Reading Engine（TOC / 代码 / 表格 / Callout / Mermaid / 进度）
   ├─ Content Renderer（lib/content 纯函数渲染管线）
   ├─ Search Interface（/api/search + Command Palette）
   └─ Content Repository Interface（读抽象，UI 不直接依赖 Prisma）
              │
              ▼
     Blog Content Domain（数据来源实现待定：DB / 未来的 Admin 集成）
```

- **单体只读应用**：本仓库只包含公开阅读端；无认证、无写接口、无管理 UI
- **读路径**：游客端全部 RSC；列表/详情 ISR（`revalidate` + 内容变更时的
  revalidation 契约见 §7）
- **ContentRepository**：公开 UI 只依赖领域查询接口（`getPostBySlug` 等），
  Phase 3 先以 Fixtures/Seed/DB 只读 Adapter 实现，未来接统一后台时换实现不换 UI

### 2.2 未来集成架构（Future / Deferred — 本仓库不实现）

```
Future DigitalScope Unified Administration Center（独立项目，另行立项）
             │
             │  publish / update（集成方式待定：
             │  共享库 / API / Content Service / 事件，见 ADMIN_INTEGRATION §6）
             ▼
       Blog Content Domain
             │
             ▼
     DigitalScope Blog Public App（本仓库，届时零重写接入）
```

---

## 3. 渲染策略（按路由）

| 路由 | 策略 | 说明 |
|---|---|---|
| `/` | ISR 300s | 首页聚合 |
| `/articles`（含分页/过滤） | ISR 300s | searchParams 变体有限（分类数） |
| `/articles/[slug]` | ISR（无限期）+ `generateStaticParams` 预热已发布 | 内容变更时按 tag revalidate（失效契约 Phase 6 定义） |
| `/series` `/series/[slug]` | ISR 600s | |
| `/devlogs` `/notes` `/tags` `/categories` `/archive` | ISR 600s | |
| `/about` `/search`/壳 | Static | 搜索结果客户端拉取 API |
| `/rss.xml` `/sitemap.xml` | Route Handler + 缓存头 | 1h |

`contentHtml` 渲染缓存于 DB（CONTENT_MODEL §2.1），ISR 命中时零渲染开销；
重渲染由内容变更动作驱动（Phase 3 经 ContentRepository 包装，Phase 6 形成契约）。

---

## 4. 应用目录结构（决策：按域分层，避免机械照搬）

```
digitalscopelab-blog/
├─ docs/                        # 规划文档（含 ADMIN_INTEGRATION.md）
├─ prisma/                      # schema 蓝本 + seed（迁移所有权待定，见 CONTENT_MODEL §7）
├─ public/                      # 静态资源（favicon 等）
├─ scripts/                     # 内容导出/链接检查等运维脚本（读侧）
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx             # 根：html/body/字体/Theme/默认 SEO
│  │  ├─ (public)/              # 公开路由组（Header/Footer 布局）——本仓库唯一路由组
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx            # 首页
│  │  │  ├─ articles/…
│  │  │  ├─ series/… devlogs/… notes/… projects/…
│  │  │  ├─ categories/[slug]/ tags/… archive/ about/ search/
│  │  │  └─ not-found.tsx       # 404（路由组级）
│  │  ├─ api/
│  │  │  ├─ search/             # 公开搜索接口（Provider 后）
│  │  │  └─ health/             # 部署健康检查
│  │  ├─ robots.ts  sitemap.ts
│  │  └─ rss.xml/route.ts
│  ├─ components/
│  │  ├─ ui/                    # shadcn 契约组件（button 等）
│  │  ├─ layout/                # site-header / site-footer / container
│  │  ├─ article/               # ArticleBody/TOC/CodeBlock/Callout/…（阅读内核）
│  │  └─ common/                # SectionLabel/EmptyState/ThemeToggle…
│  ├─ features/                 # 跨组件域逻辑（文章列表块/搜索面板/系列导航）
│  ├─ lib/
│  │  ├─ content/               # ★ 渲染管线：remark/rehype/shiki（纯函数，供未来 Admin 预览复用）
│  │  ├─ content-repository/    # ★ 读抽象：接口 + fixtures/db 适配器（Phase 3）
│  │  ├─ search/                # SearchProvider 接口 + 实现（公开搜索）
│  │  ├─ config.ts              # 站点配置（名称/URL/导航/作者）
│  │  └─ utils.ts
│  ├─ hooks/                    # toc/debounce…
│  └─ types/                    # 领域类型（与 Prisma 生成类型互补）
└─ tests/（e2e/ unit 与源码同目录 *.test.ts，见 TESTING.md）
```

> Phase 0.1 已删除：`app/studio/**`、`components/studio/`、`lib/auth/`、
> `api/preview`、`api/media/upload`。它们属于未来 Unified Admin。

分层规则：`app` 只做路由与组合；数据读取只经 `lib/content-repository`；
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
  → rehype：katex（预留）/ mermaid 围栏处理 /
      图片 → next/image 结构化数据
  → Shiki（双主题 css-variables）
  → sanitize（rehype-sanitize 白名单，见 SECURITY.md）
  → serialize → contentHtml + TOC + 统计（字数/图片数/链接清单）
```

**关键约束**：管线为纯函数、无 DB 依赖 —— 公开页渲染与未来 Unified Admin 的
真实预览（复用 package / 调 service / 调 endpoint，方式待定）使用同一实现。

---

## 6. 搜索抽象（决策 D9）

```ts
// lib/search/types.ts
export interface SearchDoc { id, kind, title, description, tags, content, publishedAt, url }
export interface SearchProvider {
  index(docs: SearchDoc[]): Promise<void>;       // 索引同步（未来由 Admin/同步任务驱动）
  search(q: string, opts?: { kind?, limit? }): Promise<SearchHit[]>;
}
```

| 阶段 | 实现 | 说明 |
|---|---|---|
| Phase 3–4 | `DbLikeProvider`（title/description/tags LIKE + 简单排序） | 零依赖可用 |
| Phase 4 | `DbFulltextProvider`（MySQL FULLTEXT ngram） | 中文分词可用的最小升级 |
| 后期（Admin 立项后） | `MeilisearchProvider`（同接口切换） | 权重/typo/高亮 |

搜索属于**游客阅读体验**，保留在本仓库。UI（Command Palette / /search）只面向接口。

---

## 7. 内容集成契约（Phase 6 定义草案，当前不实现）

未来统一后台接入时需要的契约（详细分析见 ADMIN_INTEGRATION.md §6）：

1. **Content contract**：Markdown + Front Matter 为交换格式（CONTENT_MODEL §6）
2. **Revalidation contract**：内容变更 → 公开端 ISR 失效（tag/路径粒度）
3. **Cache invalidation design**：contentHtml 与 CDN 层失效规则
4. **Media URL contract**：公开端媒体 URL 稳定约定（/media/* 或未来 R2 域名）
5. **Search indexing contract**：SearchProvider.index 的触发方与时机

---

## 8. 认证（无）

本仓库公开端**不实现任何认证/会话**。统一认证由 Unified Administration Center
全局规划（Deferred，设计保留于 ADMIN_INTEGRATION.md §7）。

---

## 9. 可观测性

- 日志：pino（结构化），PM2 托管，logrotate
- 错误：error boundary + 日志告警（self-host Sentry 可选）
- 性能：Lighthouse CI（关键页面跑分进验收）+ Umami 流量（后期，非核心不阻塞）

---

## 10. 关键架构决策记录（ADR 摘要）

| ADR | 决策 | 状态 |
|---|---|---|
| ~~ADR-1~~ | ~~Next.js 单体承载公开端+Studio~~ | **SUPERSEDED BY PHASE 0.1（D11）**：Blog 只保留公开端单体；Admin 为独立产品边界 |
| ADR-2 | ISR 而非纯 SSG/SSR | 有效：发布即刷新（revalidation 契约 Phase 6 定义）兼顾性能与即时性 |
| ADR-3 | contentHtml 落库缓存 | 有效：长文 Shiki 渲染 100ms+，缓存后 TTFB 稳定 |
| ~~ADR-4~~ | ~~Server Actions 为主写路径~~ | **SUPERSEDED BY PHASE 0.1**：公开端无写路径；写操作归 Unified Admin |
| ADR-5 | npm 而非 pnpm | 有效：服务器运维简单性优先；无 monorepo 需求 |
| ADR-6 | 统一管理边界（=D11） | **有效（Phase 0.1）**：所有管理界面进入 Unified Admin；本仓库无认证面 |
| ADR-7 | ContentRepository 读抽象 | **有效（Phase 0.1）**：公开 UI 只依赖领域查询，不直接依赖 Prisma；写入所有权 Pending，先以 Fixtures/Seed/只读 Adapter 推进 |
