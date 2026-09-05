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
| 总纲与核心决策索引 | [docs/MASTER_PLAN.md](./docs/MASTER_PLAN.md) |
| 双核心体验 | [docs/AUTHORING_EXPERIENCE.md](./docs/AUTHORING_EXPERIENCE.md) · [docs/READING_EXPERIENCE.md](./docs/READING_EXPERIENCE.md) |
| 设计系统与页面规范 | [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) · [docs/UI_SPECIFICATION.md](./docs/UI_SPECIFICATION.md) |
| 架构与路线 | [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) · [docs/ROADMAP.md](./docs/ROADMAP.md) |
| 最终验收 | [docs/ACCEPTANCE_CRITERIA.md](./docs/ACCEPTANCE_CRITERIA.md) |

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

- 20 份规划文档完成（含 3 套设计方向对比与选型）
- Design Tokens（Light / Dark / System）与品牌母题「Scope 刻度」落地
- 公开端骨架：首页 / 文章列表 / 文章详情 / About / 404
- Writing Studio 骨架：/studio
- 基础 SEO：metadata 模板 / robots / sitemap

下一阶段见 [docs/ROADMAP.md](./docs/ROADMAP.md) —— Phase 1：Design System & Public Shell。
