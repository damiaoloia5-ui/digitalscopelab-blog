# DigitalScope Blog 2.0 — INFORMATION ARCHITECTURE

---

## 1. 内容实体与关系

```
                        ┌────────────┐
                        │   Author   │ 单作者（唯一）
                        └─────┬──────┘
                              │ 1:n（所有权，隐性）
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
   ┌────▼─────┐          ┌────▼─────┐          ┌────▼─────┐
   │  Series  │ 1:n      │  Media   │ n:m      │ Project  │ 1:n
   │  (系列)   ├──────────► (媒体库) ◄──────────┤ (项目)    │
   └────┬─────┘  引用封面   └────┬─────┘  文章插图   └────┬─────┘
        │ 1:n 有序                │ 引用                     │ 1:n
        │                         │                         │
   ┌────▼─────────────────────────▼─────────────────────────▼────┐
   │                        Post (posts 表)                        │
   │   kind = ARTICLE | NOTE | DEVLOG                             │
   │   ARTICLE：正式长文 / 教程                                     │
   │   NOTE：轻量短记（踩坑/命令/快知识）                             │
   │   DEVLOG：项目开发日志（可选关联 project）                       │
   └───┬──────────┬──────────┬──────────────┬────────────────────┘
       │ n:1      │ n:m      │ n:m          │ n:1（封面）
   ┌───▼───┐  ┌───▼───┐  ┌───▼───┐     ┌────▼────┐
   │Category│  │  Tag  │  │Revision│    │  Media  │
   │ (分类)  │  │ (标签) │  │(版本,P8)│     │         │
   └────────┘  └───────┘  └────────┘     └─────────┘
```

### 关系规则

- **Series ↔ Post**：有序多对多（`seriesOrder`），一篇文可属多个系列（规划允许，UI 先按单系列简化）
- **Category**：一棵浅分类树（深度 ≤ 2），一篇文章一个分类
- **Tag**：扁平、自由、n:m；提供标签管理（合并/重命名）
- **Project ↔ Devlog**：一个项目多条 Devlog；Devlog 带 version / milestone / status
- **Note**：可独立存在，也可挂 Series（如「命令速查」系列）

---

## 2. 内容分层（首页自上而下）

```
L0 导航层    Header（全局）
L1 定位层    Compact Hero（博客名 + 定位 + 搜索）——只占 ~30vh 以内
L2 精选层    Featured（1–3 篇，视觉卡片）
L3 流量层    Latest Articles（高密度列表，默认 10 篇 + More）
L4 体系层    Series（进行中的系列 + 进度）/ Devlogs（最近动态）
L5 主题层    Topics（分类入口 + 标签云）
L6 动态层    Currently Building（正在构建的项目，微型）
L7 订阅层    RSS / Newsletter（后期）
L0' 导航层   Footer
```

---

## 3. 导航结构

### 3.1 Header（桌面）

```
DigitalScope Blog        Articles  Series  Devlogs  Notes  Archive        ⌘K  ◐  GitHub
└─ 左：Logo/站名          └─ 中：主导航（5 项，不超过 6）                      └─ 右：搜索/主题/外链
```

- 移动端：Logo + ⌘K 图标 + 主题 + 汉堡菜单（Drawer 展开主导航）
- Header 高度 64px（移动 56px），sticky，底部 1px 边框

### 3.2 Footer

```
DigitalScope Blog          Sections              Elsewhere
记录开发、学习与构建          Articles / Series      GitHub / RSS / Email
© 2026 · Powered by Next.js Devlogs / Notes / About   (少量外链，克制)
```

### 3.3 面包屑

文章页 / 系列页 / 标签页展示 Breadcrumb（同时输出 Breadcrumb JSON-LD）：

```
Home › Articles › 从零搭建个人服务器（01）：VPS 选购与初始化
```

---

## 4. URL 结构（语义化、可读、稳定）

| URL | 页面 |
|---|---|
| `/` | 首页 |
| `/articles` | 文章列表（可带 `?page=` `?tag=` `?category=`） |
| `/articles/[slug]` | 文章详情 |
| `/series` | 系列列表 |
| `/series/[slug]` | 系列详情（在线技术书） |
| `/devlogs` | Devlog 列表 |
| `/devlogs/[slug]` | Devlog 详情 |
| `/notes` | Notes 列表 |
| `/notes/[slug]` | Note 详情 |
| `/projects` | 项目列表 |
| `/projects/[slug]` | 项目详情（含其 Devlog 时间线） |
| `/categories/[slug]` | 分类页 |
| `/tags` | 标签索引 |
| `/tags/[slug]` | 标签页 |
| `/archive` | 归档（按年月） |
| `/about` | 关于（简洁） |
| `/search` | 完整搜索页 |
| `/rss.xml` `/sitemap.xml` `/robots.txt` | 订阅与爬虫 |

> 本仓库不含任何管理路由。Writing Studio 等管理页面的信息结构归属未来
> Unified Administration Center（逻辑：Admin Center → Blog → Writing Studio，
> URL 未定；见 ADMIN_INTEGRATION.md / AUTHORING_EXPERIENCE.md）。

**Slug 规则**：小写、连字符分隔、ASCII（中文标题转拼音或英文短语，作者可改）；
发布后 Slug 变更自动生成 301（旧 Slug 表）。

---

## 5. 归档模型（Archive）

```
2026
 ├─ September (3)
 │   ├─ 09.05  从零搭建个人服务器（03）：Nginx
 │   └─ ...
 ├─ August (5)
 └─ ...
2025
 └─ ...
```

- 按年分组、按月折叠，行内信息：日期 / 标题 / 分类 / 阅读时长
- 高信息密度：无图、紧凑行距、对齐网格

---

## 6. 信息架构原则

1. **三种内容形态、一个阅读内核**：Article / Note / Devlog 共用渲染管线与阅读组件，仅列表展示与元数据不同
2. **不超过两次点击到达任何公开内容**：首页 → 列表/搜索 → 详情
3. **URL 即 API**：URL 结构稳定、可猜测、可分享，未来可直出 JSON
4. **导航不超过 6 项**：多余的入口放 Footer 与搜索
