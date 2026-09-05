# DigitalScope Blog 2.0

一个以「写作体验」和「阅读体验」为绝对核心的个人技术出版平台。
从零重建：告别个人主页式博客，转向内容优先的技术出版物。

> **两个核心行为：写博客（Write Better）· 看博客（Read Better）**
> 其他一切功能都必须回答「它提升了写或读吗？」——否则降级。

## 技术栈

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui 契约组件 ·
Prisma + MySQL（Phase 3）· Markdown 渲染管线（remark/rehype/Shiki，Phase 2）

## 项目规划（先读这里）

完整产品规划位于 [`docs/`](./docs)，共 20 份文档，是所有开发决策的事实源：

| 入口 | 文档 |
|---|---|
| 总纲与核心决策索引（D1–D11） | [docs/MASTER_PLAN.md](./docs/MASTER_PLAN.md) |
| 双核心体验 | [docs/AUTHORING_EXPERIENCE.md](./docs/AUTHORING_EXPERIENCE.md)（Deferred） · [docs/READING_EXPERIENCE.md](./docs/READING_EXPERIENCE.md) |
| 统一管理边界 | [docs/ADMIN_INTEGRATION.md](./docs/ADMIN_INTEGRATION.md) |
| 设计系统与页面规范 | [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) · [docs/UI_SPECIFICATION.md](./docs/UI_SPECIFICATION.md) |
| 架构与路线 | [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) · [docs/ROADMAP.md](./docs/ROADMAP.md) |
| 最终验收 | [docs/ACCEPTANCE_CRITERIA.md](./docs/ACCEPTANCE_CRITERIA.md) |

## 架构边界（Phase 0.1 / D11）

本仓库 = **Blog Public Application**（公开阅读端 + 阅读内核 + 公开 SEO/搜索）。
**不包含任何管理后台**：Writing Studio、编辑器、登录、上传等全部归属未来的
**DigitalScope Unified Administration Center → Blog Module**（单独立项）。
公开端经 ContentRepository 读抽象与写入方解耦，未来接入统一后台时无需重写前台。

## 开发

```bash
npm install
cp .env.example .env.local   # 按需修改站点 URL
npm run dev                  # 开发服务器
npm run lint                 # ESLint
npm run typecheck            # tsc --noEmit
npm run build                # 生产构建
```

## 当前状态

**Phase 0 — Product Blueprint & Foundation** ✅
**Phase 0.1 — Unified Administration Architecture Correction** ✅
**Phase 1 — Design System & Public Shell** ✅

- 21 份规划文档（含 ADMIN_INTEGRATION 统一管理边界规划）
- Design Tokens（Light / Dark / System，中文优先排版参数）与品牌母题「Scope 刻度」
- 组件库：SectionLabel / Badge / Kbd / EmptyState / SearchTrigger / ArticleRow / CodeBlock / Callout / TOC
- 公开端：首页（Featured lead 卡 + 高密度列表）/ 文章列表 / 文章详情 / About / 404（含搜索）/ /search（临时实现）
- Header 完整响应式（Radix Sheet 移动抽屉）+ 主题三态切换
- 双主题视觉走查通过（桌面 1440 + 移动 375，零横向溢出）
- 基础 SEO：metadata 模板 / robots / sitemap

下一阶段见 [docs/ROADMAP.md](./docs/ROADMAP.md) —— Phase 2：Reading Experience Core。
