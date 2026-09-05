# DigitalScope Blog 2.0 — ADMIN INTEGRATION（统一管理中心接口边界规划）

> STATUS: **PLANNING ONLY — 禁止在本仓库实现任何管理功能**
> 本文档定义 digitalscope-blog 与未来 DigitalScope Unified Administration Center
> 之间的产品边界与集成契约方向。对应总决策见 MASTER_PLAN.md **D11**。

---

## 1. Background（为什么博客内部不开发后台）

DigitalScopeLab 未来是一个多产品矩阵：

- Personal Main Site（个人主站）
- Blog（本博客）
- Diagram / Drawing Products（图表产品）
- Image Generation Website（图片生成网站）
- Developer Tools（开发者工具）
- 其他未来服务

如果每个网站各自维护一套后台，会出现：

```
blog.example.com/studio
image.example.com/admin
main.example.com/admin
tool.example.com/admin
```

即：N 套登录、N 套权限、N 套 UI、N 份运维成本，且各产品间媒体/分析/设置无法复用。

因此 DigitalScopeLab 已做出最高级架构决策（Phase 0.1）：

**所有管理页面统一进入一个 DigitalScope Administration Center。**

当前图片生成网站等产品正在开发；待其产品端达到合适阶段后，将**单独立项**
启动 Unified Administration Center 项目，统一设计全局登录、权限、Dashboard、
Blog Writing Studio、各平台管理、Analytics 与 Settings。

在此之前，digitalscope-blog **禁止抢先建设独立后台**（包括登录、编辑器、
管理 UI、上传接口等）。

## 2. Unified Admin Principle（统一管理中心原则）

目标形态（最终结构在 Admin 项目立项时统一规划）：

```
DigitalScope Admin Center
│
├─ Dashboard
├─ Main Site
├─ Blog
│  ├─ Writing Studio
│  ├─ Posts / Drafts
│  ├─ Series / Devlogs / Notes
│  ├─ Categories / Tags
│  └─ Media
├─ Image Platform
├─ Diagram Platform
├─ Projects
├─ Media（跨产品）
├─ Analytics
└─ Settings
```

原则：

1. **一次登录，处处管理**：统一认证、统一权限模型
2. **产品归产品，管理归管理**：各站点游客端/产品端独立演进，不受后台耦合
3. **后台晚于产品建设**：先跑通产品价值，再沉淀管理效率
4. **不提前锁死技术方案**：Admin 的最终架构必须同时权衡全部产品，不能只按
   Blog 的需要定全局架构

## 3. Blog Module Responsibilities（未来后台中的 Blog 模块）

即 AUTHORING_EXPERIENCE.md 全部设计成果的归属：

- Writing Studio（Continue Writing / New Post 优先级）
- Markdown 编辑器（CodeMirror 6，Split / Focus / Preview 三模式）
- 自动保存（IndexedDB + 服务端双层）与崩溃恢复
- Metadata Inspector（状态/Slug/分类/标签/Series/封面/SEO）
- 图片粘贴 / 拖拽上传 / 媒体库引用
- 发布流程（Draft → Preview → SEO Check → Publish，含定时发布）
- 文章 / 草稿 / 归档管理
- Series 管理（拖拽排序 / 完成度）
- Devlog 管理（Project 关联 / version / milestone / Release）
- Categories / Tags 管理（含合并重命名）
- Revision 历史（对比 / 回滚）
- 内容导入 / 导出（Markdown + Front Matter）

## 4. Blog Public App Responsibilities（当前 digitalscope-blog 仓库）

- 公开阅读体验：Homepage / Articles / Article Detail / Series / Devlogs /
  Notes / Projects / Categories / Tags / Archive / About / Search
- 阅读内核（Reading Engine）：Markdown 渲染、Shiki、Mermaid、KaTeX、表格、
  Callout、代码块、Heading Anchor、TOC、图片渲染、阅读时长、Related 规则
- 公开搜索体验（/api/search + Command Palette + /search）
- 公开 SEO（metadata / JSON-LD / RSS / Sitemap / robots）
- 响应式 / 无障碍 / 性能（公开端预算）
- `lib/content` 纯函数渲染管线（保持可复用，供 Admin 预览复用）
- **ContentRepository 读取抽象**（见 §6）

## 5. Ownership Boundary（所有权边界）

```
digitalscope-blog（本仓库）
= Public Experience
+ Reading Engine
+ Public SEO
+ Public Search Experience
+ Content Rendering（lib/content 纯管线）

Unified Admin（未来独立项目）
= Authoring UI（Writing Studio / Editor）
+ Content Management（Posts / Series / Taxonomy）
+ Media Management UI + Upload
+ Publishing Workflow（Draft / Publish / Scheduled / Revision）
+ Authentication（全局登录 / 权限 / Session）
+ Administration（Settings / Analytics）
```

关键推论：

- Blog 公开端**无认证面**（没有登录、没有管理员 Session、没有写接口）
- Blog 的数据访问全部经 **ContentRepository（读）**，UI 不直接依赖 Prisma
- Write ownership（谁写入内容数据库）**待定**，见 §6

## 6. Future Integration Contract（未来集成契约方向）

### 6.1 集成方案候选（分析记录，不决策）

| 维度 | A. 共享数据库 | B. Admin → Blog 独立 API | C. 统一 Content Service | D. 共享 DB + 事件/Revalidation |
|---|---|---|---|---|
| 复杂度 | ✅ 最低 | ⚠️ Blog 需自建并维护一套写 API | ❌ 最高（新服务/团队协议） | ✅ 低（A + 轻量事件） |
| 安全 | ⚠️ Admin 直连库凭据；审计弱 | ✅ API 层可审计可限流 | ✅ 服务边界最清晰 | ⚠️ 同 A，事件侧需防护 |
| 部署 | ✅ 无新增 | ⚠️ Blog 常驻写 API 面 | ❌ 新服务全链路 | ✅ 无新增（事件可极简） |
| 耦合 | ⚠️ Schema 双方共享 | ✅ 契约显式（API） | ✅ 契约显式（Service） | ⚠️ Schema 共享但读侧解耦于写入方 |
| 备份 | ✅ 单库 | ✅ 单库 | ⚠️ Service 数据归属需理清 | ✅ 单库 |
| 性能 | ✅ 读直连最快 | ⚠️ 写经 HTTP，量小可忽略 | ⚠️ 多一跳 | ✅ 同 A；事件驱动失效精准 |
| 多产品扩展 | ❌ 每接入一产品都直连库 | ⚠️ 每站点都要开写 API | ✅ 天然多产品内容中台 | ⚠️ 可扩展但事件治理需纪律 |

**初步倾向（非决策）**：单运营者、同机部署的当前规模下 **D（共享数据库 +
发布事件驱动 ISR revalidation）** 复杂度与收益最平衡；当产品矩阵扩大到
多服务共写内容时，演进路径指向 **C（统一 Content Service）**。

**当前禁止实际实现其中任何一个。** 最终方案在 Unified Admin 立项时，
综合 Main Site / Image Platform / Diagram Platform 等全部产品统一决定。

### 6.2 Blog 侧为此刻意保持的开放点

1. **ContentRepository 接口**：公开 UI 只依赖领域查询
   （`getFeaturedPosts / getLatestPosts / getPostBySlug / getSeries /
   getSeriesBySlug / getDevlogs / getNotes / getTags / getCategories / search` 等），
   未来无论 A/B/C/D，Public App 换实现不换 UI
2. **渲染管线纯函数化**（`lib/content` 无 DB 依赖）：Admin 的真实预览可复用
   package / 调 service / 调 endpoint，现在不锁死
3. **内容契约以 Markdown + Front Matter 为交换格式**（CONTENT_MODEL §6），
   与写入方解耦
4. **失效契约预留**：Phase 6 定义 revalidation / cache invalidation /
   media URL / search indexing 契约草案，仅为对接准备，不实现 Admin

## 7. Deferred Admin Security Requirements（自 SECURITY.md 迁入，设计保留）

以下安全设计思想保留为 Admin 项目输入，当前 Blog 不实现：

- 管理员认证：argon2id 密码 + Passkey（WebAuthn）优先评估
- 服务端 Session 表 + HttpOnly/Secure/SameSite=Lax Cookie + 登录轮换 + 滑动过期
- 登录暴力破解防护（IP+账号维度限速 + 退避 + 告警）
- Admin 写接口 CSRF（Origin 校验 + 双提交 Cookie）
- 上传安全（类型白名单 / sharp 重编码 / SVG 净化 / hash 路径 / 私有凭据）
- Studio/Editor 中无障碍与 200% 缩放要求（自 ACCESSIBILITY/RESPONSIVE 迁入）

## 8. Deferred Admin Test Specification（索引）

原 TESTING.md 中写作流程 E2E（登录 Studio、New Post、自动保存、粘贴图片、
发布、定时发布）整体迁出为 Admin Blog Module 测试规范，见 TESTING.md §7。

---

## 附：与本文档相关的其他文档

- AUTHORING_EXPERIENCE.md —— Admin Blog Module 的完整产品需求（Deferred）
- ARCHITECTURE.md —— Blog Public 架构 + Future/Deferred 集成图
- CONTENT_MODEL.md —— Blog 领域数据模型蓝图（Data Ownership Pending）
- ROADMAP.md —— 当前 Blog 路线 + External Future Track
