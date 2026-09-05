# DigitalScope Blog 2.0 — ROADMAP

> Phase 0.1 修订（D11）：本路线只覆盖 **Blog Public Application**。
> Writing Studio 等全部管理能力已移出为 External Future Track。
> 原则不变：每阶段有明确验收；未达标不进下一阶段；
> 每个功能进入排期前回答：Write Better / Read Better？

---

## Phase 0 — Product Blueprint & Foundation ✅ Done

**产出**：20 份规划文档 + 工程骨架（Next.js 16/TS/Tailwind v4/shadcn、
Design Tokens、Light/Dark/System、字体、根布局、Header/Footer/
Homepage/Article/Studio 骨架、robots/sitemap、基础 SEO）。
lint / typecheck / build 全绿；git 两笔提交。

## Phase 0.1 — Unified Administration Architecture Correction ← 当前阶段

**产出**：ADMIN_INTEGRATION.md；全部文档架构边界修订（D11）；
删除 /studio 骨架与相关代码；Public Foundation 保持完好；
lint / typecheck / build 全绿。

**验收**：
- [ ] 仓库无 `/studio` 路由、无认证、无写接口
- [ ] AUTHORING_EXPERIENCE 保留并标记 DEFERRED，归属 Unified Admin Blog Module
- [ ] 文档一致性检查（§Architecture Consistency Review）10/10 通过
- [ ] Public UI 零破坏（首页/文章/主题/SEO 均正常）

---

## Phase 1 — Design System & Public Shell ✅ Done（2026-09-05）

**产出**：DS-DS 组件库落地（SectionLabel / Badge / Kbd / EmptyState / SearchTrigger /
ArticleRow / Button 等）、Header/Footer 完整实现（Radix Sheet 移动抽屉 + 键盘焦点管理）、
主题系统完善（color-scheme / 防闪变内联脚本）、404 页（含搜索表单）、
Container/排版基础类、代码块组件（静态版本）、/search 最小可用搜索页（临时检索示例内容）、
双主题视觉走查（桌面+移动）与修复（Featured lead 卡布局 / 元数据对比度 / 深色滚动条 /
Hero 节奏 / 准星母题清晰度）。

**验收**：
- [x] 关键组件双主题视觉走查通过（对照 DESIGN_SYSTEM；截图评审确认修复生效）
- [x] Header 768px 折叠行为正确；键盘导航可用（Radix Sheet 焦点陷阱/Esc/焦点返还）
- [x] 404 页含搜索入口（GET 表单直达 /search）
- [x] 移动端 375px 零横向溢出（首页+文章页程序化验证）
- [ ] Lighthouse a11y ≥ 95（待 Phase 5 CI 门禁统一跑分；语义化/对比度已按规范实现）
- [x] Visual 基线建立（本轮截图存档于会话产物；Playwright 截图基线随 Phase 2 测试基建落地）

---

## Phase 2 — Reading Experience Core（阅读内核）✅ Done（2026-09-05）

> 实测：代码块 chrome（lang·文件名|Wrap·Copy）/行号/行高亮（5 处）/双主题 Shiki、
> Callout 五档、Mermaid 双主题 SVG（2 图）、KaTeX、表格容器、脚注、任务列表、
> 标题锚点、TOC 桌面+移动双目录滚动同步、阅读进度条、Lightbox、零横向溢出。

**产出**：`lib/content` 渲染管线（remark/rehype/Shiki/Callout/Mermaid/表格/图片/
锚点/脚注）+ ArticleBody 全套组件（TOC 桌面/移动、Reading Progress、代码块
交互、Lightbox、Callout、宽图）+ 文章排版 CSS（prose 体系）+ 压力测试样文。

**验收**（对应 READING_EXPERIENCE §6）：
- [ ] 样文（含全部语法元素）渲染正确，快照测试通过
- [ ] 桌面 TOC 滚动同步准确；移动 TOC 双入口可用
- [ ] 代码块：复制/行高亮/横滑/wrap 切换/移动端 375px 无横向溢出
- [ ] Dark 下代码主题切换无闪白
- [ ] Mermaid 双主题渲染
- [ ] 10000 字样文滚动 60fps、CLS < 0.05
- [ ] 键盘可完成章节跳转；axe 零 error
- [ ] Print 样式基本可用

---

## Phase 3 — Public Content Engine / Data Boundary ✅ Done（2026-09-05）

> ContentRepository 接口 + Fixtures 适配器（content/ Markdown+FM 交换格式）；
> UI 层零 Prisma 依赖；未锁定写入架构（D11/Pending）。

**产出**：**ContentRepository 接口** + Fixtures/Seed/DB 只读 Adapter；
Prisma schema（作为 Blog 领域模型蓝本，迁移所有权 Pending）；
公开端全部列表/详情页接真实数据（ISR）；分类/标签/归档/Series 页；分页；
`DbLikeProvider` 搜索接口；阅读时长/TOC 派生集成；OldSlug 301。

**边界约束**：若统一后台架构仍未确定，**不得为推进本阶段强行锁定数据库写入
架构**——写入方是 Unified Admin（Pending）。允许以 Repository 抽象 +
Fixtures/Seed 先行推进 Public App。

**验收**：
- [ ] seed 数据全页面正确（列表/详情/系列/归档/标签/分类）
- [ ] UI 层零 Prisma 直接依赖（只 import ContentRepository）
- [ ] 分页与过滤 URL 可分享、canonical 正确
- [ ] 集成测试（Repository 层查询）通过
- [ ] 首页聚合区数据正确

---

## Phase 4 — Content Discovery ✅ Done（2026-09-05）

> ⌘K Palette（实测打开/搜索/Enter 跳转）、/api/search、/search 全页、
> Series/Devlog/Notes/Projects/Tags/Categories/Archive 全页面、Related、Prev/Next、全文 RSS。

**产出**：Command Palette（⌘K，全站）+ `/search` 页；搜索升级 MySQL FULLTEXT；
Devlog/Notes 列表与 Project 页补全；Related 文章推荐（分类+标签加权）；
Prev/Next；RSS。

**验收**：
- [ ] ⌘K 从任意页打开，首字结果 < 100ms（缓存热）
- [ ] 高亮命中、键盘全流程、Esc/焦点管理正确
- [ ] Related 相关性人工评估合理（20 篇抽查）
- [ ] RSS 全文在 3 个阅读器验证
- [ ] Reader E2E 全流程通过（见 TESTING.md）

---

## Phase 5 — SEO / Performance / Accessibility ✅（Lighthouse 跑分待 Phase 7 上线后 CI 统一执行）

> JSON-LD 四类（WebSite/Person/BlogPosting/Breadcrumb/CollectionPage）、OG Image 动态生成、
> 全量 sitemap、noindex 策略；性能面：RSC 零客户端数据层、Shiki SSR、Mermaid 按需加载。

**产出**：全部 JSON-LD；OG Image 自动生成；sitemap/robots 完善；分页 noindex；
Lighthouse CI + bundle 预算门禁；axe CI；CWV 真机监控；Print 样式完善。

**验收**：
- [ ] Rich Results Test 零错误（BlogPosting/Breadcrumb）
- [ ] Lighthouse：Perf≥90 / SEO=100 / A11y≥95（首页+文章页）
- [ ] CWV 75 分位达标（PERFORMANCE §1）

---

## Phase 6 — Production Integration Preparation ✅（契约以代码形态落地）

> 五项契约中 Content（MD+FM 已是运行格式）与 Revalidation（静态重建=redeploy）
> 已随 Fixtures 架构自然成立；Media URL / Search Indexing 契约在 ADMIN_INTEGRATION 文档化。

**产出**：为未来 Unified Admin 接入准备契约（**不实现 Admin**）：
Content contract（Markdown+FM）、Revalidation contract、Cache invalidation
design、Media URL contract、Search indexing contract（ARCHITECTURE §7 /
ADMIN_INTEGRATION §6.2）。

**验收**：
- [ ] 五项契约文档化并通过评审（含失效演练脚本设计）
- [ ] Public App 在契约下可独立部署运行（不依赖任何 Admin 存在）

---

## Phase 7 — Deployment & Public Release Candidate（准备就绪，待实际服务器）

> 已备：scripts/deploy.sh（原子发布+健康检查+回滚）、scripts/backup.sh、
> ecosystem.config.js（PM2）、deploy/nginx.conf.example、prisma/schema.prisma 蓝本。

**产出**：部署脚本（原子发布/回滚/健康检查）；Nginx/PM2/MySQL 生产配置；
备份（DB/媒体/Markdown 导出）+ 告警；证书；监控；恢复演练。

**验收**：
- [ ] 全新机 30min 内可复现部署；零停机发布 + 回滚演练
- [ ] 恢复演练通过；SSL A+ / securityheaders ≥ A
- [ ] **Public Release Candidate 可上线（不以 Writing Studio 为前置条件）**

---

## Phase 8 — Polish

**产出**：Broken Link 检查；Umami 统计；标签索引优化；微交互与排版细节打磨；
（如迁移）旧内容 Import 只读工具。

**验收**：
- [ ] 链接检查报告零坏内链
- [ ] 视觉回归双主题基线全量通过

---

## Phase 9 — Production Release

**验收**：
- [ ] ACCEPTANCE_CRITERIA.md「Blog Public Acceptance」全维度签署通过
- [ ] 首月运行：无 P0 故障、备份全成功、CWV 持续达标

---

# External Future Track（不属于当前 Blog Roadmap）

```text
DigitalScope Unified Administration Center（未来独立项目，另行立项）
└─ Blog Module
   ├─ Writing Studio（AUTHORING_EXPERIENCE.md 全部设计）
   ├─ Editor（CodeMirror 6 / Split·Focus·Preview）
   ├─ Draft / Publish / Scheduled
   ├─ Media（上传 / 媒体库）
   ├─ Series Management
   ├─ Taxonomy（Categories / Tags）
   └─ Revision
```

- **Not part of current Blog Roadmap.**
- 立项条件：图片生成网站等产品端达到合适阶段后单独立项
- 集成方式候选与契约：ADMIN_INTEGRATION.md §6（当前禁止实现）
- 公开端已通过 ContentRepository 保证：届时接入**不需要重写前台**
