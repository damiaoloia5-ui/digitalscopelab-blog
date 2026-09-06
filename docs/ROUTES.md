# DigitalScope Blog 2.0 — ROUTES

> Phase 0.1 修订：本仓库只包含公开路由。`/studio/**` 已删除；
> Writing Studio 路由由未来 Unified Admin 项目规划（见 Deferred Admin Routes）。

---

## 1. 前台路由（Public — 本仓库全部路由）

| 路由 | 页面 | 渲染 | 关键内容 |
|---|---|---|---|
| `/` | 首页 | ISR 300s | Hero / Featured / Latest / Series / Devlogs / Topics / Currently Building |
| `/articles` | 文章列表 | ISR 300s | 年月分组、分类过滤（`?category=`）、分页（`?page=`） |
| `/articles/[slug]` | 文章详情 | ISR + 预热 | 阅读内核（TOC/代码/系列导航/Prev/Next/Related） |
| `/series` | 系列列表 | ISR 600s | 卡片 + 进度 |
| `/series/[slug]` | 系列详情 | ISR 600s | 在线技术书（章节/进度/当前章） |
| `/devlogs` | Devlog 列表 | ISR 600s | 按项目分组的时间线 |
| `/devlogs/[slug]` | Devlog 详情 | ISR | 复用阅读内核 + 项目/版本信息 |
| `/notes` | Notes 列表 | ISR 600s | 高密度短列表 + 置顶 |
| `/notes/[slug]` | Note 详情 | ISR | 轻量阅读页 |
| `/projects` | 项目列表 | ISR 600s | 名/tagline/状态/最近 Devlog |
| `/projects/[slug]` | 项目详情 | ISR 600s | 介绍 + Devlog 时间线 + 仓库/主页外链 |
| `/categories` | 分类索引 | ISR | 分流：Header 不放，Footer/Topics 进入 |
| `/categories/[slug]` | 分类页 | ISR 300s | 描述 + 文章列表 |
| `/tags` | 标签索引 | ISR 600s | 全部标签 + 计数 |
| `/tags/[slug]` | 标签页 | ISR 300s | 描述 + 文章列表 + 相关标签 |
| `/archive` | 归档 | ISR 600s | 年分组/月折叠，高密度 |
| `/about` | 关于 | Static | 简洁介绍 |
| `/search` | 搜索页 | Static 壳 | 客户端调 `/api/search` |
| `/rss.xml` | RSS | Route Handler | 全文输出，缓存 1h |
| `/sitemap.xml` | 站点地图 | Route Handler | 全部公开 URL |
| `/robots.txt` | 爬虫规则 | Static | 允许全部公开页；禁 `/api` |
| 404 | 定制 404 | Static | 搜索 + 热门文章 |
| `/[oldSlug]` 重定向 | 旧 Slug 301 | — | OldSlug 表（CONTENT_MODEL） |

### 1.1 en-US 树（Phase 8B / Ecosystem v1）

上述公开页面在 `/en/...` 下镜像（`src/app/en/`），与 zh 树共用
`src/features/pages/` 共享实现与 `src/lib/i18n/dictionaries.ts` 词典：

- `/en` `/en/articles` `/en/series` `/en/devlogs` `/en/notes` `/en/projects`
  `/en/categories` `/en/tags` `/en/archive` `/en/about` `/en/search`
  —— 界面全英文（词典化），列表为空时显示词典化空态 + 中文树回链；
- `/en/**/[slug]` —— `generateStaticParams` 来自 en locale 内容
  （当前为空 → 不生成页面；`dynamicParams=false` → 访问即 404）；
- 不镜像：`/api/*`、`/rss.xml`（仅输出中文内容）、`/sitemap.xml`
  （含 /en 静态界面路由，不含无内容的 [slug]）。
- 内容级 locale 独立：绝不机器假翻译；en 内容进入仓库
  （db 源 `post.locale=en-US` 或未来英文 Markdown）后自动生效。

## 2. API 路由

| 路由 | 方法 | 鉴权 | 用途 |
|---|---|---|---|
| `/api/search` | GET | 公开（限速） | 关键词搜索，参数 `q, kind, limit` |
| `/api/health` | GET | 公开 | 健康检查（PM2/Nginx 探活） |

> Phase 0.1 已移除：`/api/preview`、`/api/media/upload`（作者后台能力，
> 归属 Unified Admin）。

## 3. Deferred Admin Routes（不属于本仓库）

Writing Studio 及全部管理路由由未来 **DigitalScope Unified Administration
Center** 项目统一规划（逻辑结构：Admin Center → Blog → Writing Studio /
Posts / Series / Media / Taxonomy / Settings）。**当前不定义任何具体 URL**，
未来也不承诺使用 `blog.<域名>/studio` 形态。

需求输入：AUTHORING_EXPERIENCE.md（完整 Writing Studio 设计）。
边界契约：ADMIN_INTEGRATION.md。

## 4. 缓存与限速策略

- 公开页默认 `s-maxage`（ISR 由 Next 管理）+ Nginx 层不再缓存 HTML
- `/api/search`：限速 30 req/min/IP（Nginx `limit_req` + 应用层双保险）
- 本仓库无任何需登录的路由；`/api/*` 均为公开只读

## 5. 导航映射（Header ↔ 路由）

```
Articles → /articles   Series → /series   Devlogs → /devlogs
Notes → /notes         Archive → /archive
⌘K → Command Palette（全局）   ◐ → 主题   GitHub → 外链
Footer：Sections（上述5项 + About）| Elsewhere（GitHub/RSS/Email）
```
