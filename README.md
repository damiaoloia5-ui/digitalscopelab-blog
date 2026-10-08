# DigitalScope Blog 2.0

> 生态当前状态与本轮验收边界：[工作区当前状态](../../docs/ECOSYSTEM_CURRENT_STATE.md)（2026-10-08）；历史记录不代表今天的生产状态。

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

**Phase 0–6 ✅（公开阅读端全量实现）· Phase 7 部署准备就绪**

- **渲染管线**（`lib/content`）：Markdown → remark/rehype → Shiki 双主题代码块
  （语言·文件名 / Wrap / Copy / 行号 / 行高亮）、Callout 五档、Mermaid 双主题、
  KaTeX、表格容器、标题锚点、脚注、rehype-sanitize 白名单
- **内容库**（`content/`）：Markdown + Front Matter（内容交换格式），
  经 **ContentRepository** 读取（未来接统一后台换实现不换 UI，D11/ADR-7）
- **全部页面**：首页 / 文章列表+详情 / 系列（在线书）/ Devlogs / Notes /
  Projects / Tags / Categories / Archive / About / 404 / Search
- **阅读体验**：TOC 双目录滚动同步、阅读进度、代码复制/Wrap、Lightbox、
  阅读时长（中文标定）、Related、Prev/Next、系列导航
- **发现**：⌘K Command Palette、/api/search、全文 RSS、全量 sitemap
- **SEO**：JSON-LD 四类、OG Image 动态生成、noindex 策略
- **质量**：Vitest 20 用例（管线+仓储）、lint/typecheck/build 全绿、
  真实浏览器交互实测（Copy/Palette/Mermaid/TOC/主题联动）
- **部署**：deploy.sh / backup.sh / PM2 / Nginx 样例 / Prisma 蓝本

测试 `npm run test`；内容在 `content/` 目录直接用 Markdown 书写。

下一阶段见 [docs/ROADMAP.md](./docs/ROADMAP.md)。
