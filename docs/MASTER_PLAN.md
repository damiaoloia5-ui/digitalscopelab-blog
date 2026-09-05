# DigitalScope Blog 2.0 — MASTER PLAN

> 本文件是整个项目的总规划书。所有后续开发决策若与本文冲突，以本文的核心原则为准；
> 若核心原则本身需要修订，必须先更新本文并说明理由。

---

## 1. 产品背景

### 1.1 旧博客的问题

旧版 DigitalScope Blog 本质上是一个「个人主页型博客」，存在以下结构性问题：

| 问题 | 表现 | 后果 |
|---|---|---|
| 重展示、轻内容 | 首页是大面积 Hero、个人介绍、视觉特效 | 内容被挤到次要位置，读者难以发现文章 |
| 视觉噪音 | 毛玻璃、光效、粒子、动画堆砌 | 阅读时注意力被干扰，长时间阅读疲劳 |
| 无真正写作系统 | 后台接近简单 CRUD | 长篇技术文章写作痛苦，不愿长期创作 |
| 内容组织弱 | 缺少系列、专题、Devlog、Notes 等内容形态 | 技术知识无法体系化沉淀 |
| 信息密度低 | 大卡片、大图片 | 读者扫视效率低，找不到感兴趣的内容 |

### 1.2 为什么从零重建

这不是重构，而是**重新定位产品**：从「个人主页 + 附带文章」转向「个人技术出版平台」。
旧架构的首页逻辑、视觉语言、内容模型都无法支撑新目标，从零开始的成本低于改造，
且不被历史包袱束缚。

### 1.3 转型方向

```
旧：个人主页型博客          新：技术内容出版平台
─────────────────          ─────────────────
个人介绍为中心     ──►      内容发现为中心
视觉炫技           ──►      Typography / Layout / Hierarchy
简单 CRUD 后台     ──►      Writing Studio（创作工作台）
单一文章类型       ──►      Article / Series / Devlog / Note
一次性阅读         ──►      连续阅读、体系化知识库
```

---

## 2. 产品定位

### 2.1 DigitalScope Blog 2.0 是

- **个人技术博客**：长期输出高质量技术文章的唯一阵地
- **技术知识库**：按分类 / 标签 / 系列组织的、可检索的知识体系
- **开发日志平台**：记录项目研发过程（Devlog）
- **技术教程平台**：支持多章节系列教程的连续写作与连续阅读
- **项目研发记录平台**：Project 与 Devlog 关联，沉淀构建过程

### 2.2 DigitalScope Blog 2.0 不是

- ✕ 炫技型作品集
- ✕ 个人简历网站
- ✕ 社交平台（无评论/关注/私信优先级）
- ✕ 新闻门户
- ✕ CMS 商业 SaaS（单作者，不做多租户）

### 2.3 一句话定位

> **一个以「写作体验」和「阅读体验」为绝对核心的、可维护 3~5 年以上的个人技术出版平台。**

---

## 3. 产品核心价值

### Write Better（更好地写）

| 价值 | 含义 |
|---|---|
| 进入写作快 | 打开后台即见「Continue Writing」，一键 New Post |
| 写长文不痛苦 | 专注模式、自动保存、真实预览、Metadata 侧栏不抢空间 |
| 写代码舒服 | 代码块语法（title / 行高亮）原生支持，粘贴即用 |
| 体系化写作 | Series 进度管理、Devlog 与 Project 关联 |
| 不丢稿 | 自动保存 + 草稿本地恢复 + 后台草稿双保险 |

### Read Better（更好地读）

| 价值 | 含义 |
|---|---|
| 快速理解博客写什么 | Compact Hero + 内容直接呈现 |
| 快速找到内容 | ⌘K Command Palette + 分类/标签/专题/归档 |
| 舒服读长文 | 正文宽度、行高、字号专为中文技术长文调校 |
| 舒服读代码 | Shiki 高亮、文件名、行号、行高亮、一键复制、移动端横滑 |
| 连续阅读 | Series 上一篇/下一篇、进度、相关文章 |
| 任何设备都好读 | 移动端 TOC、响应式表格、夜间模式 |

### 优先级裁决规则

每新增一个功能，必须回答：「它提升了写博客的体验，还是看博客的体验？」
两者皆无 → 不做或降级。据此明确降级：评论系统、账号系统、社交功能、炫酷动画、
个人介绍页、作品集均**不是第一优先级**。

---

## 4. 文档体系导航

| 文档 | 职责 |
|---|---|
| MASTER_PLAN.md（本文） | 总纲：定位、原则、裁决规则、规划总览 |
| PRODUCT.md | 产品定义：用户画像、用户故事、功能范围、非目标 |
| USER_EXPERIENCE.md | 用户体验：三大关键流程、体验原则 |
| INFORMATION_ARCHITECTURE.md | 信息架构：内容实体、关系、导航、URL 结构 |
| CONTENT_MODEL.md | 内容模型：数据结构、Markdown/MDX 决策、存储决策 |
| AUTHORING_EXPERIENCE.md | 写作体验：Writing Studio 完整设计（**Deferred：Unified Admin Blog Module**） |
| ADMIN_INTEGRATION.md | 统一管理中心接口边界规划（所有权边界 / 集成方案候选） |
| READING_EXPERIENCE.md | 阅读体验：游客端完整设计（最高优先级之一） |
| DESIGN_SYSTEM.md | 设计系统：Tokens、字体、色彩、圆角、阴影、动效 |
| UI_SPECIFICATION.md | 页面级 UI 规范：3 套设计方向对比 + 选型 + 线框图 |
| ARCHITECTURE.md | 技术架构：技术栈、渲染策略、搜索抽象、目录结构 |
| ROUTES.md | 全部前台 / 后台路由与页面职责 |
| SEO.md | SEO 架构：元数据、结构化数据、RSS、Sitemap |
| ACCESSIBILITY.md | 无障碍：键盘、读屏、对比度、Reduced Motion |
| RESPONSIVE_DESIGN.md | 响应式：断点体系与各页面适配策略 |
| PERFORMANCE.md | 性能：Core Web Vitals 目标与优化策略 |
| SECURITY.md | 安全：认证、会话、XSS、上传、CSP |
| DEPLOYMENT.md | 部署：Ubuntu 22.04 / Nginx / PM2 / 备份 |
| TESTING.md | 测试：分层策略与关键 E2E 场景 |
| ROADMAP.md | 阶段规划 Phase 0–9 与各阶段验收 |
| ACCEPTANCE_CRITERIA.md | 最终产品验收标准（按维度拆分） |

---

## 5. 主动发现的问题清单（规划阶段自检）

以下为规划阶段主动识别、并已纳入规划的「容易被遗漏」的问题：

| # | 问题 | 决策 |
|---|---|---|
| 1 | 文章版本管理（Revision） | 本阶段仅规划数据结构预留，Phase 8 实现 |
| 2 | 草稿本地恢复（浏览器崩溃丢稿） | IndexedDB 本地草稿 + 恢复提示，Phase 4 实现 |
| 3 | 移动端代码块体验 | 横向滚动 + 可选 Wrap Toggle，禁止页面整体横滚 |
| 4 | 长表格移动端 | 容器横向滚动 + 视觉边界，不做拍扁堆叠 |
| 5 | Broken Link 检查 | Phase 8 增加构建期/定时链接检查脚本 |
| 6 | 404 页面 | 定制 404（提供搜索与热门文章入口），Phase 1 |
| 7 | RSS | 全文 RSS（技术博客习惯），Phase 6 |
| 8 | Print Style | 文章页打印样式（隐藏 TOC/Header，展开链接），Phase 6 |
| 9 | 数学公式 | remark-math + rehype-katex 支持技术写作公式，Phase 2 渲染管线预留 |
| 10 | 阅读时长（中文） | 以「字符数」而非英文 word count 计算，标定 ~500 字/分钟 |
| 11 | OG Image 自动生成 | 用 satori/opengraph-image 动态生成，Phase 6 |
| 12 | 定时发布 | Scheduled 状态 + 服务端定时任务（node-cron / systemd timer），Phase 4 |
| 13 | 图片盗链 / 缓存 | Nginx referer 校验（宽松）+ 长缓存，Phase 7 |
| 14 | 数据备份恢复演练 | 备份必须可恢复，Phase 7 验收含恢复演练 |
| 15 | 旧内容迁移 | 预留 Import 接口（Markdown/JSON/DB），本阶段不实现 |
| 16 | Analytics | 自托管 Umami（隐私友好），Phase 8，非核心不阻塞 |

---

## 6. 开发边界与阶段门禁

### 6.1 本轮（Phase 0）产出

1. 完整规划文档体系（本目录 20 份文档）
2. 基础工程骨架：Next.js + TypeScript + Tailwind + shadcn 基础配置
3. Design Tokens / 主题（Light / Dark / System）/ 字体加载
4. 基础布局：Header / Footer / Homepage / Article / Studio 骨架
5. 基础 SEO（metadata / robots / sitemap）
6. `lint` / `typecheck` / `build` 全部通过
7. Git 初始提交（**禁止 push**）

### 6.2 本轮明确不做

Auth、数据库 CRUD、评论、Analytics、搜索引擎、上传、Meilisearch、Redis、R2、
完整编辑器、完整后台功能。这些按 ROADMAP 分阶段实现。

### 6.3 Phase 0.1 修订 — Unified Administration Boundary（2026-09-05）

Phase 0 完成后，DigitalScopeLab 做出全局架构决策（详见 ADMIN_INTEGRATION.md
与下文 D11）：

- **本仓库永久不建设独立管理后台**。所有 Admin UI / 登录 / 编辑器 / 上传 /
  发布工作流统一归属未来的 **DigitalScope Unified Administration Center**
  （单独立项，另行启动）
- Phase 0 产生的 `/studio` 骨架已在 Phase 0.1 删除
- AUTHORING_EXPERIENCE.md 全部设计成果保留，作为未来 Admin Blog Module 的
  正式需求输入（STATUS: DEFERRED）
- 公开端通过 **ContentRepository 读取抽象** 与数据写入方解耦，确保未来接入
  统一后台时不需要重写前台

### 6.3 阶段门禁

每个 Phase 必须满足 ROADMAP.md 中对应验收标准才能进入下一阶段；
每个功能必须回答「Write Better / Read Better」裁决问题才能进入排期。

---

## 7. Planning Review（规划自检，进入编码前执行）

在编写基础骨架之前，按以下清单复查了全部规划：

- **Product**：所有功能均可追溯到「写」或「读」。✅
- **UX**：写作路径（登录→Continue Writing→编辑→发布）与阅读路径（首页→列表/搜索→文章→连续阅读）均无多余步骤。✅
- **UI**：已明确禁止渐变堆砌/毛玻璃/粒子/复杂 3D/过度光效；视觉语言来自 Typography/Layout/Grid/Micro-interaction。✅
- **Editor**：三种模式（分屏/专注/预览）+ 自动保存 + 真实预览 + 代码块体验，面向 3000–10000+ 字长文设计。✅
- **Reader**：正文宽度 44rem/行高 1.85/TOC 滚动同步/代码块完整功能/移动端专项设计，面向长文阅读设计。✅
- **Mobile**：代码（横滑+Wrap）、表格（容器滚动）、TOC（顶部 Outline 入口）均已专项规划。✅
- **Architecture**：支持后台（/studio 独立布局）、搜索（Provider 抽象可换 Meilisearch）、SEO（SSR/ISR + 结构化数据）。✅
- **Scope**：评论/社交/账号降级；Revision/Analytics 放后期；本轮仅骨架。✅

复查结论：规划稳定，无互相冲突的关键决策（关键决策一致性由第 8 节索引表保证）。

---

## 8. 关键决策索引（一致性基准）

| # | 决策 | 结论 | 详细论证 |
|---|---|---|---|
| D1 | 内容存储 | 数据库（MySQL）为唯一事实源 + 定期导出 Markdown 备份 | CONTENT_MODEL.md §3 |
| D2 | 内容格式 | Markdown 为主（remark/rehype 管线），预留 MDX 扩展点 | CONTENT_MODEL.md §4 |
| D3 | 代码高亮 | Shiki（SSR，双主题，行高亮/行号/文件名） | READING_EXPERIENCE.md §6 |
| D4 | 内容表结构 | 统一 posts 表 + kind 字段（article/note/devlog） | CONTENT_MODEL.md §2 |
| D5 | 设计方向 | 方向 C「Modern Technical Publication」为主，融合 A 的排版 | UI_SPECIFICATION.md §3 |
| D6 | 品牌识别 | 「Scope 刻度」母题：§ 编号、等宽 Section Label、细线、十字准星微标记 | DESIGN_SYSTEM.md §2 |
| D7 | 字体 | Inter（拉丁）+ 系统 CJK 栈；JetBrains Mono（代码/标签）；next/font 自托管 | DESIGN_SYSTEM.md §3 |
| D8 | 正文宽度 | 44rem（~704px），中文 ~40 字/行 | DESIGN_SYSTEM.md §4 |
| D9 | 搜索 | SearchProvider 接口抽象，Phase 1–4 用 DB LIKE，Phase 8 换 Meilisearch | ARCHITECTURE.md §6 |
| D10 | 主题 | next-themes，Light / Dark / System，class 策略，防 FOUC | DESIGN_SYSTEM.md §8 |
| **D11** | **统一管理边界** | **本仓库不拥有 Studio/Admin。所有管理界面统一进入 DigitalScope Unified Administration Center（未来独立项目）。Blog 仓库聚焦 Public Reading Experience + Reading Engine；AUTHORING_EXPERIENCE 保留为其 Blog Module 设计输入；公开端经 ContentRepository 与写入方解耦。本决策覆盖 Phase 0 的「Public + Studio 单体」旧决策（原 ADR-1/ADR-4 已标记 SUPERSEDED）** | ADMIN_INTEGRATION.md |
| **D12** | **中文优先受众** | **目标受众以中文技术读者为主**：中文排版参数为准（17px/1.85/44rem）、CJK 系统字体栈零下载、服务性文案中文（英文 Section Label 保留为设计母题）、搜索按中文分词（ngram→Meilisearch）、日期 YYYY.MM.DD、部署与第三方服务选型考虑国内访问 | PRODUCT.md §2.2 / DESIGN_SYSTEM §3 |
