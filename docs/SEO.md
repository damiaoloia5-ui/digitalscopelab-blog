# DigitalScope Blog 2.0 — SEO

---

## 1. 原则

- SEO 是架构属性不是插件：路由设计、渲染策略（ISR/SSR）、元数据从第一天内建
- 单一事实源：所有元数据来自 DB 字段（CONTENT_MODEL），缺省自动回退推导
- 技术内容长尾流量是本博客增长的主路径：标题规范与结构化数据必须严谨

---

## 2. 元数据体系（每页）

| 页面 | Title（模板 `%s · DigitalScope Blog`） | Description | Canonical |
|---|---|---|---|
| 首页 | `DigitalScope Blog — Engineering · Software · AI · Notes`（不套模板） | 站点定位一句话 | `/` |
| 文章 | `seoTitle ?? title`（≤60 字符校验） | `seoDescription ?? description`（120–160 建议） | `/articles/[slug]` |
| 列表/分类/标签 | `Articles · DigitalScope Blog` / `分类：Server` | 可维护的分类/标签描述 | 自身 URL（过滤参数 canonical 到干净 URL） |
| Series | 系列标题 + `系列` | 系列 description | `/series/[slug]` |

- `metadataBase`：`NEXT_PUBLIC_SITE_URL`（生产 `https://blog.<域名>`）
- 文章页 `alternates.types` 声明 RSS
- 分页 `?page=`：非首页页加 `rel="canonical"` 指向带页码 URL + `noindex` 策略——
  决策：**分页页 noindex,follow**（防薄内容），仅第一页收录
- `robots`：Archived 文章 `noindex`；`/api` 全局 disallow
  （本仓库不存在任何管理路由；未来 Admin 的 noindex 由 Admin 项目自行处理）

---

## 3. 结构化数据（JSON-LD）

| 类型 | 页面 | 字段要点 |
|---|---|---|
| `WebSite` | 全站 | name/url + `SearchAction`（指向 `/search?q={search_term_string}`） |
| `Person` | 全站/About | name/url/sameAs(GitHub 等) |
| `BlogPosting`（Article） | 文章/Devlog | headline/datePublished/dateModified/author/image(cover)/mainEntityOfPage/wordCount/keywords |
| `BreadcrumbList` | 文章/系列/标签 | 层级与面包屑 UI 一致 |
| `CollectionPage` | Series | 系列及其 hasPart 文章列表 |

实现：RSC 内联 `<script type="application/ld+json">`（服务端生成，无客户端 JS）。

---

## 4. Open Graph / Twitter

- `og:type=article`（文章）；`og:site_name / og:title / og:description / og:url`
- OG Image：Phase 6 用 `opengraph-image.tsx`（satori）按模板生成 1200×630：
  站名 + 标题 + 分类 + 日期 + Scope 准星母题；无封面也保证分享卡片质量
- Twitter：`summary_large_image`，无需额外卡片域名

---

## 5. RSS

- `/rss.xml`：**全文输出**（技术读者习惯在阅读器内读代码）；主 feed=Articles（20 条）
- 可选分 feed：`/rss.xml?kind=devlog|note`（Phase 6 后评估）
- 内容：title/link/guid(isPermalink)/pubDate/updated/description(全文 HTML)/author

---

## 6. Sitemap / Robots

- sitemap：全部 PUBLISHED 文章/系列/Devlog/Note/项目/分类/标签/归档页 +
  `lastModified`（文章用 editAt ?? publishedAt）
- robots.txt：`Allow: /`；`Disallow: /studio, /api`；声明 sitemap 地址

---

## 7. 技术内容 SEO 细则

| 项 | 规范 |
|---|---|
| H1 唯一 | 每页一个 H1（文章标题）；页面名 H1 于列表页 |
| 标题层级 | 不跳级；H2/H3 与 TOC 一致 |
| Heading Anchor | 锚点 slug 用 github-slugger（中文保留拼音/原文转写，稳定可读） |
| 代码块 | SSR 输出（Shiki 纯 HTML），爬虫可读文本 |
| 图片 | 全部强制 alt（发布检查项）；文件名语义化 |
| 链接 | 内链自然（Related/Series/Tag 联通）；外链 `rel="noopener"` |
| 语义 HTML | article/nav/aside/time(datetime)/main，阅读内核组件全部语义化 |
| URL | 小写连字符 ASCII slug；变更走 OldSlug 301 |
| 性能 | SEO 与 PERFORMANCE.md 指标绑定（CWV 是排名因素） |
| 旧站迁移 | 迁移时全量 301 映射表（Phase 8 Import 时生成） |

---

## 8. 发布前 SEO 检查（Publish Dialog 内建，AUTHORING §3.9）

- [ ] 标题 10–60 字
- [ ] Description 存在且 120–160 字
- [ ] Slug 规范（小写/连字符/唯一）
- [ ] 封面存在（黄牌：缺失影响 OG）
- [ ] 图片 alt 覆盖率 100%（黄牌）
- [ ] 无空链接/裸 URL/标题跳级（渲染统计）
- [ ] SERP 卡片预览目视确认

---

## 9. 验收

1. 任意公开页 view-source 可见完整 title/description/canonical/JSON-LD
2. Rich Results Test：BlogPosting / Breadcrumb 零错误
3. `/rss.xml` 全文可订阅（阅读器渲染代码块正常）
4. sitemap 覆盖率 = 公开 URL 100%
5. Lighthouse SEO ≥ 100（文章页/首页）
