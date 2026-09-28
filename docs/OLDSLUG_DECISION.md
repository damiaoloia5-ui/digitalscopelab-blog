# BLOG-OLDSLUG 裁定记录（B5 · 2026-09-28）

## 结论：机制保持已登记状态（0 条记录），公开端 301 实现挂起至首个真实 slug 变更

## 事实依据

1. **写侧已在位**：Admin→API 修改文章 slug 时自动登记
   `OldSlug.create({ oldSlug: 旧slug, postId })`（api 仓 blog.service.ts:351-354，
   表结构 dsl_blog.OldSlug@unique）。写路径完整、经 444 测试覆盖。
2. **读侧现状**：blog 公开端从未消费 OldSlug——SSG 构建按已知 slug 生成静态页，
   未知 slug 直接 404，301 无从发生。
3. **实际数据**：`SELECT COUNT(*) FROM dsl_blog.OldSlug` = **0**（本地 dev 库实测，
   2026-09-28）；markdown 源 9 篇文章 slug 与文件名一致、无变更史。
   生产库同构（CMS 链路从未触发 slug 重命名发布）。

## 为什么现在不实现读侧 301

- SSG 模型下 301 需要将 OldSlug 表注入 `generateStaticParams`（把旧 slug 作为
  参数生成"重定向页"）或 next.config `redirects()`（构建期 DB 查询）——两者都
  要求构建期 DB 连接，破坏「markdown 源无 DB 依赖」的本地开发模型。
- 为 0 条记录引入构建期 DB 依赖 = 纯复杂度、零用户价值，且违背「不为假想场景
  建机制」的诚实呈现纪律。

## 触发条件（届时实施）

首个真实 slug 变更发生（OldSlug 表出现记录）时，按以下顺序实施：
1. blog 仓 `content-repository` 增 `getRedirects(): oldSlug→post` 查询（db 源）；
2. markdown 源以 frontmatter `aliases: []` 字段对等（content 契约演进）；
3. `articles/[slug]` 的 `generateStaticParams` 并入别名 slug；页面对别名参数
   `redirect(301, postHref(post))`（zh/en 两树对称）；
4. e2e：旧 slug 返回 301 + Location 断言。

在此之前：任何人重命名已发布文章 slug 都会在 Admin 侧被登记（写侧保证），
数据不丢失，只是公开端 404 而非 301——影响面=SEO 链接权重，当前站点无
外部入链依赖旧地址（非公开上线态）。

**状态：EXPLICITLY_DEFERRED（触发式，非 v0.14 定期项）**
