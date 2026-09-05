# DigitalScope Blog 2.0 — PRODUCT DEFINITION

---

## 1. 产品概述

| 项 | 内容 |
|---|---|
| 产品名 | DigitalScope Blog 2.0 |
| 类型 | 单作者个人技术出版平台 |
| 生产地址 | `https://blog.<主域名>` |
| 核心用户 | ① 作者（唯一）② 游客（技术读者） |
| 寿命预期 | ≥ 3–5 年，长期写作、长期积累、长期维护 |

### 1.1 工程归属（Phase 0.1 / D11）

产品层面，作者与读者两种体验**共同组成完整的 DigitalScope Blog Experience**；
工程仓库层面，两者分离：

| 体验 | 实现归属 |
|---|---|
| Reader Experience（看博客） | **digitalscope-blog（本仓库）**：Public Reading Experience |
| Author Experience（写博客） | **DigitalScope Unified Administration Center → Blog Module**（未来独立项目，Deferred） |

---

## 2. 用户画像

### 2.1 作者（The Author）— 唯一写作角色

- 资深开发者，写长篇技术文章（3000–10000+ 字）、系列教程、Devlog
- 痛点：普通 CRUD 后台写长文极易疲劳；担心丢稿；Metadata 与正文混杂；
  发布前无法确认最终效果；系列文章进度失控
- 期望：打开后台就想写、写着舒服、发得放心、改得安心

### 2.2 游客（The Reader）— 核心阅读角色

> **目标受众：以中文技术读者为主**（Phase 1 确认）。落地含义：
> 正文与界面服务性文案以中文为准（导航/Section Label 保留英文等宽作为设计母题，
> 与用户既定设计一致）；排版参数按中文长文调校（17px / 1.85 / 44rem）；
> 搜索按中文分词设计（MySQL ngram → Meilisearch）；CJK 字体走系统栈零下载；
> 日期用 `YYYY.MM.DD` 无歧义格式；未来评论/统计选型考虑国内可用性。


细分三类：

| 画像 | 行为 | 产品责任 |
|---|---|---|
| 扫视者 | 从搜索引擎/友链进入，10 秒内判断去留 | 首页/列表页高信息密度，文章 Header 信息完整 |
| 深读者 | 连续阅读 30 分钟以上的长文 | 正文排版、TOC、代码块、移动端、夜间模式 |
| 回访者 | 关注系列更新、追 Devlog | Series 进度、Prev/Next、RSS、归档 |

### 2.3 非用户（明确不服务）

- 需要注册/评论/互动的访客（无账号系统，评论后期评估）
- 多作者团队（单作者架构，不做多租户）

---

## 3. 用户故事（按优先级）

### 3.1 P0 — 写博客（Author）

> 工程归属：**Unified Admin → Blog Module（Deferred）**。以下用户故事仍是
> 正式产品需求（设计输入=AUTHORING_EXPERIENCE.md），但不在本仓库实现。

1. 作为作者，我打开后台就能看到「Continue Writing」，一键回到最近草稿
2. 作为作者，我能在 3 秒内开始写一篇新文章（New Post 一键直达）
3. 作为作者，我能用 Markdown 舒适地写长文，并在分屏/专注/预览三种模式切换
4. 作为作者，我输入 ```` ```ts title="app.ts" ```` 就能得到带文件名的代码块
5. 作为作者，我能粘贴截图/拖拽图片直接插入文章并自动上传
6. 作为作者，Metadata（slug/分类/标签/SEO）在侧边 Inspector 管理，不干扰正文
7. 作为作者，编辑过程自动保存，我能看到 Saved / Saving / Unsaved 状态
8. 作为作者，预览 100% 还原游客看到的文章页（字体/宽度/TOC/暗色/移动）
9. 作为作者，发布前有 SEO 检查（标题长度/描述/封面/Slug 规范）
10. 作为作者，我能创建 Series、拖拽排序章节、查看完成度
11. 作为作者，我能写 Devlog 并关联 Project、版本、GitHub Release
12. 作为作者，我能安排定时发布（Scheduled）
13. 作为作者，我能归档过时文章而不删除（Archived）

### 3.2 P0 — 看博客（Reader）

1. 作为游客，我打开首页 5 秒内理解这个博客写什么，并看到最新内容
2. 作为游客，我能按 ⌘K 呼出搜索，输入关键词立刻找到文章
3. 作为游客，我能按分类/标签/Series/归档浏览全部内容
4. 作为游客，我读 5000 字长文时眼睛不累、不迷路（TOC 滚动同步）
5. 作为游客，我能舒服地阅读长代码块（高亮/行号/复制/横滑）
6. 作为游客，我能在手机上获得同等质量的阅读体验
7. 作为游客，我能在夜间舒适阅读（Dark 不是颜色反转）
8. 作为游客，读完一篇能自然找到 上一篇/下一篇/相关文章/系列目录
9. 作为游客，我能订阅 RSS 获取更新

### 3.3 P1 — 提升项

- 图片库管理与复用、文章 Revision 历史、Broken Link 检查、OG Image 自动生成、
  Umami 统计、Print Style、Notes 快速记录

### 3.4 明确不做 / 长期降级

- 评论系统（Phase 8 后再评估 giscus）、账号系统、社交功能、多语言、
  Newsletter 营销、炫技动画

---

## 4. 功能范围总表

| 模块 | 功能 | 优先级 | 阶段 |
|---|---|---|---|
| 阅读端 | 首页（内容发现） | P0 | Phase 1–2 |
| 阅读端 | 文章列表/文章详情 | P0 | Phase 2–3 |
| 阅读端 | TOC / 代码块 / 表格 / 图片 / Callout / Mermaid | P0 | Phase 2 |
| 阅读端 | Series / Devlog / Note / Archive / Tag / About | P0 | Phase 3–4 |
| 阅读端 | 搜索（⌘K Command Palette） | P0 | Phase 4 |
| 内容引擎 | Markdown 渲染管线（remark/rehype/Shiki） | P0 | Phase 2–3 |
| 内容引擎 | ContentRepository 抽象 + 数据接入（只读） | P0 | Phase 3 |
| 平台 | SEO / RSS / Sitemap / 结构化数据 | P0 | Phase 5 |
| 平台 | Admin 集成契约（revalidation/media/search） | P0 | Phase 6 |
| 平台 | 部署 / 备份 / 恢复演练 | P0 | Phase 7 |
| 平台 | 链接检查 / Umami / Polish | P1 | Phase 8 |
| ~~写作端~~ | ~~Writing Studio / 编辑器 / 上传 / 发布~~ | ~~Deferred~~ | **Unified Admin → Blog Module（External Future Track）** |
| ~~平台~~ | ~~认证 / 会话 / 权限~~ | ~~Deferred~~ | **Unified Admin（全局统一认证）** |

---

## 5. 产品原则（长期有效）

1. **两个核心行为优先**：写博客、看博客。其他一切让路。
2. **内容优先但不朴素**：高级、惊艳、克制；惊喜来自排版与细节，不来自特效。
3. **长期主义**：所有架构决策按「维护 3–5 年」评估，不为短期炫技引入复杂度。
4. **渐进增强**：搜索可替换实现、内容可导出 Markdown、渲染管线可扩展 MDX。
5. **单作者高效**：不为想象中的「多用户需求」增加复杂度。
