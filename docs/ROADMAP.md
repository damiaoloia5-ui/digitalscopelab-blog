# DigitalScope Blog 2.0 — ROADMAP

> 原则：每阶段有明确验收；未达标不进下一阶段。
> 每个功能进入排期前回答：Write Better / Read Better？

---

## Phase 0 — Product Blueprint & Foundation（本轮）

**产出**：20 份规划文档 + 工程骨架（Next.js/TS/Tailwind/shadcn 基础配置、
Design Tokens、Light/Dark/System 主题、字体、根布局、Header/Footer/
Homepage/Article/Studio 骨架、robots/sitemap、基础 SEO）。

**验收**：
- [ ] 20 份文档齐全且互相一致（Planning Review 通过）
- [ ] `lint` / `tsc --noEmit` / `next build` 全绿
- [ ] 骨架页面可本地运行，主题切换可用，Token 与 DESIGN_SYSTEM 一致
- [ ] git 初始提交完成（未 push）

---

## Phase 1 — Design System & Public Shell

**产出**：DS-DS 组件库落地（SectionLabel/Badge/ArticleRow/EmptyState/Button 等）、
Header/Footer 完整实现（响应式+汉堡 Drawer）、主题系统完善（防 FOUC）、
404 页、Container/排版基础类、代码块组件（静态版本）。

**验收**：
- [ ] 关键组件双主题视觉走查通过（对照 DESIGN_SYSTEM）
- [ ] Header 768px 折叠行为正确；键盘导航可用
- [ ] 404 页含搜索入口
- [ ] Lighthouse a11y ≥ 95（骨架页）
- [ ] Visual 基线建立

---

## Phase 2 — Reading Experience（阅读内核）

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
- [ ] Print 样式基本可用（隐藏 TOC/Header）

---

## Phase 3 — Content Engine（内容引擎）

**产出**：Prisma schema + MySQL + 迁移 + seed；repo 层；公开端全部列表/详情页
接真数据（ISR + revalidateTag）；分类/标签/归档/Series 页；分页；
`DbLikeProvider` 搜索接口；阅读时长/TOC 派生集成；OldSlug 301。

**验收**：
- [ ] seed 数据全页面正确（列表/详情/系列/归档/标签/分类）
- [ ] 发布→页面 30s 内可见（revalidate 生效）
- [ ] 分页与过滤 URL 可分享、canonical 正确
- [ ] 集成测试（repo 层状态机/排序）通过
- [ ] 首页聚合区数据正确

---

## Phase 4 — Writing Studio（写作工作台）

**产出**：认证与会话（SECURITY §2/3/4）；Studio Shell + 首页（Continue Writing）；
编辑器三模式（CM6 + 真实预览 `/api/preview`）；自动保存双层 + 状态指示 +
冲突恢复；Metadata Inspector；图片上传管线（sharp/上传/Picker）；Publish
Dialog（SEO 检查/定时）；文章管理列表；Series 管理（拖拽排序）；Devlog 模板。

**验收**（AUTHORING §4）：
- [ ] 打开 Studio 到敲字 ≤ 10s（登录态下）
- [ ] 粘贴 5MB 截图 ≤ 3s 插入（≤300KB）
- [ ] 崩溃恢复：杀浏览器进程重开，本地草稿恢复提示出现
- [ ] 预览与公开页同渲染管线（DOM 一致性测试 E4）
- [ ] 定时发布误差 < 1min；发布状态机集成测试通过
- [ ] 未认证全部拦截；CSRF/XSS 用例通过
- [ ] Series 拖拽后游客端顺序同步

---

## Phase 5 — Discovery（搜索/发现）

**产出**：Command Palette（⌘K，全站）+ `/search` 页；搜索升级 MySQL FULLTEXT；
Devlog/Notes 列表与 Project 页补全；Related 文章推荐（分类+标签加权）；
Prev/Next；RSS。

**验收**：
- [ ] ⌘K 从任意页打开，首字结果 < 100ms（本地缓存热）
- [ ] 高亮命中、键盘全流程、Esc/焦点管理正确
- [ ] Related 相关性人工评估合理（20 篇抽查）
- [ ] RSS 全文在 3 个阅读器验证
- [ ] E8/E10/E12 通过

---

## Phase 6 — SEO / Performance / A11y 加固

**产出**：全部 JSON-LD；OG Image 自动生成；sitemap/robots 完善；分页 noindex；
Lighthouse CI + bundle 预算门禁；axe CI；CWV 真机监控；Print 样式完善。

**验收**：
- [ ] Rich Results Test 零错误（BlogPosting/Breadcrumb）
- [ ] Lighthouse：Perf≥90 / SEO=100 / A11y≥95（首页+文章页）
- [ ] CWV 75 分位达标（PERFORMANCE §1）
- [ ] securityheaders ≥ A（配合 Phase 7 头部）

---

## Phase 7 — Deployment（上线）

**产出**：部署脚本（原子发布/回滚/健康检查）；Nginx/PM2/MySQL 生产配置；
备份三件套（DB/媒体/Markdown 导出）+ 告警；证书；监控；恢复演练。

**验收**（DEPLOYMENT §7）：
- [ ] 全新机 30min 内可复现部署
- [ ] 零停机发布；回滚演练成功
- [ ] 恢复演练通过（30min 内还原）
- [ ] SSL A+ / headers ≥ A / 健康监控生效

---

## Phase 8 — Polish & Long-term（打磨与长期）

**产出**：Revision 历史 UI；Broken Link 检查；Umami 统计；Passkey；R2 可选；
Media 虚拟滚动；旧内容 Import（若迁移）；标签合并工具；v0 配置微调。

**验收**：
- [ ] Revision 对比/回滚可用（E2E）
- [ ] 链接检查报告零坏内链
- [ ] （如迁移）旧文章 301 全覆盖 + 抽查 30 篇渲染正确

---

## Phase 9 — Production Release（正式发布）

**验收**：
- [ ] ACCEPTANCE_CRITERIA.md 全维度签署通过
- [ ] 首月运行：无 P0 故障、备份全成功、CWV 持续达标
- [ ] 作者完成 3 篇真实文章发布体验走查（含 1 篇长文 1 个系列）
