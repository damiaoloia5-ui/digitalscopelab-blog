# DigitalScopeLab Blog

> **DigitalScopeLab 技术博客平台**
> 用 Markdown 写作，用工程化交付 —— 一个现代、快速、可长期维护的技术内容发布与阅读平台。

[![Next.js](https://img.shields.io/badge/Next.js-16-000000)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2d3748)](https://www.prisma.io/)

## 项目简介

**DigitalScopeLab Blog** 是 DigitalScopeLab 生态的内容发布与阅读平台，线上地址 `blog.digitalscopelab.com`。项目基于 **Next.js 16 App Router + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui** 构建，使用 **Prisma + MySQL** 管理内容数据，通过 Markdown 管道（remark / rehype / Shiki）提供接近「出版级」的技术文章阅读体验。

平台聚焦两大体验：

- **写作体验**：以 Markdown + frontmatter 为内容源，支持导入、来源对账与规范化渲染；管理侧操作收敛至 DigitalScopeLab 统一管理后台。
- **阅读体验**：代码块双主题高亮、Callout 提示块、数学公式、图表、目录同步、阅读进度与相关推荐等一应俱全。

## 核心特性

### 内容渲染管线

- **Shiki 双主题代码块**：支持语言标注、文件名标题、自动换行、一键复制、行号显示与行高亮
- **Callout 提示块**：5 种语义变体（提示 / 注意 / 警告 / 重要 / 自定义）
- **Mermaid 图表**：亮暗双主题自适应渲染
- **KaTeX 数学公式**：行内与块级公式支持
- **表格容器**：宽表格横向滚动，保障移动端可读性
- **标题锚点**：自动生成可分享的段落定位链接
- **脚注**：完整的脚注引用与回链
- **rehype-sanitize 白名单过滤**：在保留丰富表达能力的同时确保内容安全

### 页面与内容模型

- 首页、文章列表、文章详情、系列、开发日志、读书笔记、项目、标签、分类、归档、关于、404、搜索
- 基于 `ContentRepository` 的统一内容访问层，Markdown 文件与 frontmatter 作为内容源
- 支持系列文章导航、上一篇 / 下一篇、相关文章推荐
- 阅读进度条、阅读时长估算、目录与正文双向滚动同步、图片灯箱、代码复制 / 换行切换
- 站内搜索（`/api/search`）与 ⌘K 命令面板
- RSS 订阅与自动站点地图（sitemap）

### SEO 与分享

- **JSON-LD 结构化数据**（4 类 Schema）
- **动态 OG 图**生成
- 页面级 metadata、canonical、robots 与 noindex 控制

### 工程质量

- **Vitest** 单元测试（20 条用例），覆盖渲染与工具逻辑
- ESLint、TypeScript 严格类型检查
- Prisma 迁移与内容导入脚本
- 部署脚本、PM2 与 Nginx 配置

## 技术栈

| 领域 | 选型 |
|---|---|
| 框架 | Next.js 16（App Router） |
| 语言 | React 19 + TypeScript 5.9 |
| 样式 | Tailwind CSS v4 + shadcn/ui |
| 数据 | Prisma + MySQL |
| 内容 | Markdown + frontmatter + remark / rehype |
| 代码高亮 | Shiki（双主题） |
| 图表 / 公式 | Mermaid、KaTeX |
| 安全 | rehype-sanitize 白名单 |
| 测试 | Vitest |
| 包管理 | pnpm / npm（见 package.json） |

## 仓库结构

```text
.
├── app/                       # Next.js App Router 页面与 API 路由
│   ├── api/search/            # 站内搜索接口
│   ├── articles/              # 文章列表与详情
│   ├── series/                # 系列
│   ├── tags/ categories/      # 标签与分类
│   ├── archive/ about/        # 归档与关于
│   └── rss / sitemap          # 订阅与站点地图
├── components/                # UI 与文章渲染组件
├── content/                   # Markdown 内容与 frontmatter
├── lib/                       # 内容仓库、Markdown 管道、SEO 工具
├── prisma/                    # Prisma schema 与迁移
├── scripts/
│   ├── import-markdown.mjs
│   └── reconcile-sources.mjs
├── docs/                      # 设计、架构、内容模型与验收文档
├── public/                    # 静态资源
└── .env.example
```

## 快速开始

> 环境要求：Node.js ≥ 20，可用的 MySQL 数据库。

```bash
# 1. 安装依赖
pnpm install

# 2. 配置环境变量
cp .env.example .env
# 填写 DATABASE_URL 等数据库连接信息

# 3. 生成 Prisma Client 并执行迁移
pnpm db:generate
pnpm db:migrate

# 4. 启动开发服务器
pnpm dev

# 5. 生产构建与启动
pnpm build
pnpm start

# 6. 质量检查
pnpm lint
pnpm typecheck
pnpm test

# 内容相关脚本
pnpm import:markdown        # 导入 Markdown 内容
pnpm reconcile:sources      # 对账内容来源
```

### 常用脚本一览

| 脚本 | 作用 |
|---|---|
| `pnpm dev` / `build` / `start` | 开发 / 构建 / 生产启动 |
| `pnpm lint` / `typecheck` | 代码规范与类型检查 |
| `pnpm test` | Vitest 单元测试 |
| `pnpm db:generate` | 生成 Prisma Client |
| `pnpm db:migrate` / `db:migrate:dev` | 执行迁移 / 开发迁移 |
| `pnpm import:markdown` | 从 Markdown 导入内容 |
| `pnpm reconcile:sources` | 内容来源对账 |

## 内容与后台协作

- 本仓库只包含**面向读者的公开站点**；文章撰写、审核与发布等管理能力由 [`digitalscopelab-admin`](https://github.com/damiaoloia5-ui/digitalscopelab-admin) 统一提供。
- 管理端完成发布后会通过统一 API 触发 Webhook 重建，站点以构建期快照方式读取已发布内容。
- 内容模型、来源对账与旧 slug 处理等设计见 `docs/` 下的 `CONTENT_MODEL.md`、`OLDSLUG_DECISION.md` 等文档。

## 文档导航

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — 系统架构
- [`docs/CONTENT_MODEL.md`](docs/CONTENT_MODEL.md) — 内容模型
- [`docs/INFORMATION_ARCHITECTURE.md`](docs/INFORMATION_ARCHITECTURE.md) — 信息架构
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — 设计系统
- [`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md) — 无障碍说明
- [`docs/AUTHORING_EXPERIENCE.md`](docs/AUTHORING_EXPERIENCE.md) — 写作体验
- [`docs/ADMIN_INTEGRATION.md`](docs/ADMIN_INTEGRATION.md) — 后台集成说明
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — 部署文档
- [`docs/ACCEPTANCE_CRITERIA.md`](docs/ACCEPTANCE_CRITERIA.md) — 验收标准
- [`docs/MASTER_PLAN.md`](docs/MASTER_PLAN.md) — 总体规划

## DigitalScopeLab 生态

| 仓库 | 角色 |
|---|---|
| [digitalscopelab-main](https://github.com/damiaoloia5-ui/digitalscopelab-main) | 品牌官网 |
| [digitalscopelab-admin](https://github.com/damiaoloia5-ui/digitalscopelab-admin) | 管理后台 |
| [digitalscopelab-api](https://github.com/damiaoloia5-ui/digitalscopelab-api) | 统一后端 |
| [digitalscopelab-diagram](https://github.com/damiaoloia5-ui/digitalscopelab-diagram) | 在线绘图 |
| [digitalscopelab-blog](https://github.com/damiaoloia5-ui/digitalscopelab-blog) | 博客系统（本仓库） |
| [digitalscopelab-intelligence](https://github.com/damiaoloia5-ui/digitalscopelab-intelligence) | 情报平台 |
| [digitalscopelab-open](https://github.com/damiaoloia5-ui/digitalscopelab-open) | 开源中心 |
| [digitalscopelab-tools](https://github.com/damiaoloia5-ui/digitalscopelab-tools) | 开发者工具箱 |
| [digitalscopelab-yanxi](https://github.com/damiaoloia5-ui/digitalscopelab-yanxi) | 研析考研平台 |
| [ambient-translate](https://github.com/damiaoloia5-ui/ambient-translate) | 语境翻译 |
| [InkRealm](https://github.com/damiaoloia5-ui/InkRealm) | 墨境小说创作台 |

## 项目状态

- 当前版本：`v0.13.0`
- 阶段进展：Phase 0 ~ Phase 6 已完成，Phase 7 部署准备就绪
- 维护状态：持续迭代中
- 许可证：未提供开源许可证文件，保留所有权利。

## 贡献与反馈

欢迎通过 Issue 提出建议或报告问题；内容与代码贡献请先开 Issue 讨论。

---

© DigitalScopeLab. All rights reserved.
