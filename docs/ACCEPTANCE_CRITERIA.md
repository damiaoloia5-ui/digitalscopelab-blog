# DigitalScope Blog 2.0 — ACCEPTANCE CRITERIA

> 最终产品验收（Phase 9 签署）+ 各维度长期底线。分阶段验收见 ROADMAP.md。

---

## 1. Product（产品）

- [ ] 首页 5 秒内传达「博客写什么」并有真实内容可点
- [ ] 全部功能可追溯至「写/读」裁决（MASTER_PLAN §3）
- [ ] 四种内容形态（Article/Note/Devlog/Series）全流程可用
- [ ] 无过度设计：无评论/社交/多用户等超范围功能混入

## 2. UI（界面）

- [ ] 视觉与 DESIGN_SYSTEM/UI_SPECIFICATION 一致（双主题走查）
- [ ] Scope 刻度母题克制出现（单页 ≤3 类），无渐变堆砌/毛玻璃/粒子/过度光效
- [ ] 组件状态完整：default/hover/focus/active/disabled/error
- [ ] 404/空状态/加载态/错误态全覆盖
- [ ] Visual 回归双主题基线通过

## 3. Responsive（响应式）

- [ ] 375/768/1280/1536 四档走查全关键页通过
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

## 5. Writing（写作）

- [ ] 登录态打开 Studio 到敲字 ≤10s
- [ ] 三模式切换瞬时且位置保持；预览与公开页同管线
- [ ] 自动保存双层 + 状态指示 + 冲突恢复（E2E 覆盖）
- [ ] 发布流程含 SEO 检查；定时发布误差 <1min
- [ ] 图片粘贴/拖拽/库引用全通；压缩 ≤300KB；SVG 净化
- [ ] Series 拖拽排序 + 进度；Devlog 模板与关联
- [ ] 编辑器 10k 行无卡顿

## 6. SEO

- [ ] 每页 title/description/canonical/OG 完整；文章 JSON-LD 三类零错误
- [ ] sitemap 覆盖率 100%；RSS 全文正常
- [ ] 分页 noindex；Archived noindex；Slug 变更 301
- [ ] Lighthouse SEO = 100（首页/文章页）

## 7. Accessibility

- [ ] 零工具键盘全流程（导航/搜索/阅读/Studio 核心）
- [ ] axe 零 error；Lighthouse a11y ≥95
- [ ] 读屏抽查（NVDA/VoiceOver）关键页面播报正确
- [ ] reduced-motion / 200% 缩放通过

## 8. Performance

- [ ] CWV 75 分位：LCP<2.0s / INP<150ms / CLS<0.05（生产实测）
- [ ] Lighthouse 移动端：首页≥90、文章页≥95
- [ ] 首屏 JS 预算达标（阅读页 ≤90KB gzip）
- [ ] 压力样文全指标通过

## 9. Security

- [ ] XSS 用例集全中和；上传攻击全拒绝
- [ ] 未认证访问全部拦截；CSRF 通过
- [ ] securityheaders ≥ A；SSL A+
- [ ] 秘密不入 git；日志脱敏

## 10. Deployment & Ops

- [ ] 全新机 30min 复现部署；零停机发布 + 回滚演练
- [ ] 备份三元齐备 + 季度恢复演练通过
- [ ] 健康监控/告警生效；首月无 P0

---

## 签署

| 维度 | 结论 | 日期 |
|---|---|---|
| Product / UI / Responsive / Reading / Writing | ☐ | |
| SEO / A11y / Performance / Security / Deployment | ☐ | |
