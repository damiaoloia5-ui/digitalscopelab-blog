# DigitalScope Blog 2.0 — ACCEPTANCE CRITERIA

> Phase 0.1 修订：验收拆为两轨。
> **Blog Public Acceptance**（当前项目正式验收）与
> **Deferred Unified Admin Acceptance**（未来统一后台 Blog Module 验收，
> 不阻塞本仓库上线）。

---

# Part 1 — Blog Public Acceptance（当前项目正式验收）

## 1. Product（产品）

- [ ] 首页 5 秒内传达「博客写什么」并有真实内容可点
- [ ] 全部功能可追溯至「写/读」裁决（MASTER_PLAN §3）
- [ ] 四种内容形态（Article/Note/Devlog/Series）公开侧全流程可浏览
- [ ] 无过度设计：无评论/社交/多用户等超范围功能混入
- [ ] **无任何管理后台功能混入本仓库**（D11）

## 2. UI（界面）

- [ ] 视觉与 DESIGN_SYSTEM/UI_SPECIFICATION 一致（双主题走查）
- [ ] Scope 刻度母题克制出现（单页 ≤3 类），无渐变堆砌/毛玻璃/粒子/过度光效
- [ ] 组件状态完整：default/hover/focus/active/disabled/error
- [ ] 404/空状态/加载态/错误态全覆盖
- [ ] Visual 回归双主题基线通过

## 3. Responsive（响应式 · 仅公开页面）

- [ ] 375/768/1280/1536 四档走查全部公开关键页通过
- [ ] 任意页面无横向滚动（压力样文验证）
- [ ] 触控目标 ≥44px；iOS 安全区适配
- [ ] 真机 iOS Safari + Android Chrome 抽测通过

## 4. Reading（阅读）

- [ ] 10k 字压力样文：60fps 滚动、CLS<0.05、TOC 同步准确
- [ ] 代码块九项能力全可用（READING §3.6）
- [ ] 表格/图片/Callout/Mermaid 双主题正确
- [ ] 读完任意文章 3 秒内可进下一篇（Prev/Next/Related 可见）
- [ ] Dark 对比度：正文 ≥7:1、代码 ≥4.5:1，主题切换无闪变
- [ ] 移动端 TOC 双入口可用

## 5. SEO

- [ ] 每页 title/description/canonical/OG 完整；文章 JSON-LD 三类零错误
- [ ] sitemap 覆盖率 100%；RSS 全文正常
- [ ] 分页 noindex；Archived noindex；Slug 变更 301
- [ ] Lighthouse SEO = 100（首页/文章页）

## 6. Accessibility（仅公开端范围）

- [ ] 零工具键盘完成 Reader Journey（导航/搜索/阅读/章节跳转）
- [ ] axe 零 error；Lighthouse a11y ≥95
- [ ] 读屏抽查（NVDA/VoiceOver）关键页面播报正确
- [ ] reduced-motion / 200% 缩放通过

## 7. Performance（仅 Public App 预算）

- [ ] CWV 75 分位：LCP<2.0s / INP<150ms / CLS<0.05（生产实测）
- [ ] Lighthouse 移动端：首页≥90、文章页≥95
- [ ] 首屏 JS 预算达标（阅读页 ≤90KB gzip / 首页 ≤100KB gzip）

## 8. Security（公开端面）

- [ ] 渲染 XSS 用例集全中和（rehype-sanitize 白名单）
- [ ] 无认证面暴露：仓库无登录/Session/写接口/上传
- [ ] `/api/*` 限速生效；安全响应头达标（securityheaders ≥ A）
- [ ] 秘密不入 git；日志脱敏；媒体直出安全（Nginx）

## 9. Deployment & Ops

- [ ] 全新机 30min 复现部署（Public Application）；零停机发布 + 回滚演练
- [ ] 备份（DB/媒体/导出）齐备 + 恢复演练通过
- [ ] 健康监控/告警生效；首月无 P0

---

# Part 2 — Deferred Unified Admin Acceptance（未来 Blog Module 验收）

> 不阻塞 digitalscope-blog Public Release。完整设计输入：AUTHORING_EXPERIENCE.md。

## Writing（写作 — Unified Admin Blog Module）

- [ ] 进入 Admin → Blog → Writing Studio 到敲字 ≤10s（登录态下）
- [ ] 三模式切换瞬时且位置保持；预览与公开页同渲染管线（复用 lib/content）
- [ ] 自动保存双层 + 状态指示 + 冲突恢复（E2E 覆盖）
- [ ] 发布流程含 SEO 检查；定时发布误差 <1min
- [ ] 图片粘贴/拖拽/库引用全通；压缩 ≤300KB；SVG 净化
- [ ] Series 拖拽排序 + 进度；Devlog 模板与关联
- [ ] 编辑器 10k 行无卡顿；Revision 对比/回滚

## Admin Security（未来统一认证）

- [ ] 管理员认证（密码+Passkey）与会话轮换/防暴力破解
- [ ] Admin 写接口 CSRF；上传安全用例集全拒绝
- [ ] 未认证访问全部拦截

## Admin Responsive / A11y / Performance

- [ ] Studio 核心页面键盘全流程 + 读屏可用；200% 缩放可用
- [ ] 编辑器 Bundle ≤350KB gzip 预算

---

## 签署

| 维度 | 范围 | 结论 | 日期 |
|---|---|---|---|
| Product / UI / Responsive / Reading / SEO / A11y / Perf / Security / Deployment | Blog Public（Part 1） | ☐ | |
| Writing / Admin Security / Admin A11y | Unified Admin（Part 2，Deferred） | ☐（Admin 立项时） | |
