# DigitalScope Blog 2.0 — ROUTES

---

## 1. 前台路由（Public）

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
| `/notes/[slug]` | Note 详情 | ISR | 轻量阅读页（窄 TOC 可无） |
| `/projects` | 项目列表 | ISR 600s | 名/tagline/状态/最近 Devlog |
| `/projects/[slug]` | 项目详情 | ISR 600s | 介绍 + Devlog 时间线 + 仓库/主页外链 |
| `/categories` | 分类索引 | ISR | 分流：Header 不放，Footer/Topics 进入（P1 可并入首页） |
| `/categories/[slug]` | 分类页 | ISR 300s | 描述 + 文章列表 |
| `/tags` | 标签索引 | ISR 600s | 全部标签 + 计数 |
| `/tags/[slug]` | 标签页 | ISR 300s | 描述 + 文章列表 + 相关标签 |
| `/archive` | 归档 | ISR 600s | 年分组/月折叠，高密度 |
| `/about` | 关于 | Static | 简洁介绍 |
| `/search` | 搜索页 | Static 壳 | 客户端调 `/api/search` |
| `/rss.xml` | RSS | Route Handler | 全文输出，缓存 1h |
| `/sitemap.xml` | 站点地图 | Route Handler | 全部公开 URL |
| `/robots.txt` | 爬虫规则 | Static | 允许全部公开页；禁 `/studio` `/api` |
| 404 | 定制 404 | Static | 搜索 + 热门文章 |
| `/[oldSlug]` 重定向 | 旧 Slug 301 | — | OldSlug 表（CONTENT_MODEL） |

## 2. 后台路由（Studio，认证后）

| 路由 | 页面 | 关键内容 |
|---|---|---|
| `/studio` | Studio 首页 | Continue Writing / New Post / Quick Create / Series Progress / Recent |
| `/studio/login` | 登录 | Phase 4（middleware 放行此页） |
| `/studio/posts` | 文章管理 | 全 kind 列表：状态过滤/搜索/批量（归档）；行 = 标题+状态+时间+操作 |
| `/studio/posts/new` | 新建 | 选 kind 模板 → 创建草稿 → 跳编辑器 |
| `/studio/posts/[id]` | 编辑器 | 本项目最重要页面（AUTHORING_EXPERIENCE §3） |
| `/studio/series` | 系列管理 | 卡片 + 进度 |
| `/studio/series/[id]` | 系列详情 | 章节拖拽排序 / 新增章节 |
| `/studio/media` | 媒体库 | 网格/上传/详情 Sheet（UI_SPECIFICATION §9） |
| `/studio/taxonomy` | 分类与标签 | 两 tab：树形分类管理 / 标签合并重命名 |
| `/studio/settings` | 设置 | 站点信息 / 作者信息 / 主题选项 / 备份导出入口 |
| `/studio/settings/import-export` | 导入导出 | Phase 8（CONTENT_MODEL §6） |

## 3. API 路由

| 路由 | 方法 | 鉴权 | 用途 |
|---|---|---|---|
| `/api/search` | GET | 公开（限速） | 关键词搜索，参数 `q, kind, limit` |
| `/api/preview` | POST | Session | 编辑器真实预览渲染（Markdown → HTML） |
| `/api/media/upload` | POST | Session | 图片上传（sharp 处理） |
| `/api/health` | GET | 公开 | 健康检查（PM2/Nginx 探活） |

Server Actions：保存草稿/发布/定时/归档/排序/标签与分类 CRUD/系列管理（Phase 4）。

## 4. 路由守卫与缓存策略

- `/studio/**`：middleware 校验 Session → 未登录 302 `/studio/login`；响应头 `Cache-Control: no-store`
- 公开页默认 `s-maxage`（ISR 由 Next 管理）+ Nginx 层不再缓存 HTML
- `/api/*`：限速（Nginx `limit_req` + 应用层双保险）

## 5. 导航映射（Header ↔ 路由）

```
Articles → /articles   Series → /series   Devlogs → /devlogs
Notes → /notes         Archive → /archive
⌘K → Command Palette（全局）   ◐ → 主题   GitHub → 外链
Footer：Sections（上述5项 + About）| Elsewhere（GitHub/RSS/Email）
```
