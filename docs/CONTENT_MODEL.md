# DigitalScope Blog 2.0 — CONTENT MODEL

---

## 1. 设计目标

- 支撑四种内容形态（Article / Note / Devlog / Series）与 Project、Media
- 服务三个消费者：**公开阅读端渲染（本仓库）**、写作端编辑（Deferred：Unified Admin）、搜索引擎索引
- 单一事实源（避免 Metadata 与正文分离导致的双写不一致）
- 长期可迁移（任何时刻可完整导出为 Markdown + Front Matter）

---

## 2. 数据模型（Prisma schema 蓝本）

### 2.1 核心决策 D4：统一 posts 表 + kind 字段

Article / Note / Devlog 共用一套渲染管线、列表、搜索、归档，拆三张表会造成
大量重复查询与 UNION。差异通过 kind + 可空专属字段表达。

```prisma
enum PostKind   { ARTICLE NOTE DEVLOG }
enum PostStatus { DRAFT SCHEDULED PUBLISHED ARCHIVED }

model Post {
  id              String     @id @default(cuid())
  kind            PostKind   @default(ARTICLE)
  title           String
  slug            String     @unique
  description     String?            // 摘要（列表/OG/SEO）
  content         String     @db.LongText  // Markdown 源文
  contentHtml     String?    @db.LongText  // 渲染缓存（可重建）
  status          PostStatus @default(DRAFT)

  // 关联
  categoryId      String?
  category        Category?  @relation(fields: [categoryId])
  tags            PostTag[]
  seriesItems     SeriesItem[]
  projectId       String?            // DEVLOG 专属
  project         Project?   @relation(fields: [projectId])
  coverId         String?            // Media
  cover           Media?     @relation("cover", fields: [coverId])

  // Devlog 专属
  version         String?            // 如 "v0.7.2"
  milestone       String?            // 如 "Chen ER Diagram Support"
  releaseUrl      String?            // GitHub Release 链接

  // 标记
  featured        Boolean    @default(false)
  pinned          Boolean    @default(false)   // Notes/Devlog 置顶

  // 时间（全部 UTC 存储）
  publishedAt     DateTime?
  scheduledAt     DateTime?
  createdAt       DateTime   @default(now())
  updatedAt       DateTime   @updatedAt
  editAt          DateTime?           // 对外展示的「实质更新」时间

  // SEO 覆盖（为空则回退 title/description）
  seoTitle        String?
  seoDescription  String?

  revisions       Revision[]         // Phase 8
  oldSlugs        OldSlug[]          // Slug 变更 301

  @@index([status, publishedAt(sort: Desc)])
  @@index([kind, status])
  @@index([categoryId])
}

model SeriesItem {          // 有序关联
  id        String  @id @default(cuid())
  seriesId  String
  postId    String
  order     Int                // 1-based，拖拽排序
  post      Post    @relation(...)
  series    Series  @relation(...)
  @@unique([seriesId, postId])
}

model Series {
  id          String   @id @default(cuid())
  title       String
  slug        String   @unique
  description String?
  coverId     String?
  status      Enum(DRAFT/PUBLISHED) @default(PUBLISHED)
  createdAt / updatedAt
  items       SeriesItem[]
}

model Project {
  id          String  @id @default(cuid())
  name        String
  slug        String  @unique
  tagline     String?
  description String?
  repoUrl     String?
  homepageUrl String?
  status      Enum(ACTIVE/PAUSED/COMPLETED/ARCHIVED) @default(ACTIVE)
  startedAt   DateTime?
  createdAt / updatedAt
  devlogs     Post[]  @relation("projectDevlogs")
}

model Category { id, name, slug @unique, description?, order Int, posts Post[] }
model Tag     { id, name, slug @unique, description?, posts PostTag[] }
model PostTag { postId, tagId  @@unique([postId, tagId]) }

model Media {
  id        String   @id @default(cuid())
  fileName  String             // 原始名
  storageKey String            // 2026/09/xxx.webp
  mimeType  String
  width     Int?
  height    Int?
  size      Int
  alt       String?            // 无障碍/SEO
  caption   String?
  hash      String?            // 秒传/去重
  createdAt DateTime
  posts     Post[]  @relation("inline")   // 正文引用（宽松，扫描 markdown 统计）
  covers    Post[]  @relation("cover")
}

model OldSlug    { oldSlug @unique, postId, createdAt }         // 301
model Revision   { id, postId, content, note?, createdAt }       // Phase 8
model Author     { id, name, bio, avatarMediaId?, social Json }  // 单条记录
```

### 2.2 派生字段（不落库，运行时计算或渲染期生成）

| 字段 | 来源 | 说明 |
|---|---|---|
| readingTime | `content` 字符数 / 500（中文标定）+ 代码行数加权 | 展示 `12 min` |
| tableOfContents | 渲染时从 Markdown 提取 H2/H3 | 深度 2 级 |
| wordCount | 字符统计 | 后台展示 |
| headings/links/images 统计 | 渲染管线副产物 | SEO 检查用 |

---

## 3. 核心决策 D1：内容存储方案对比与结论

| 维度 | A. 全存 DB | B. Markdown 文件(git) | C. MDX 文件 | D. DB 元数据+文件正文 | **E. DB 为主 + 导出备份（选定）** |
|---|---|---|---|---|---|
| 后台编辑 | ✅ 天然支持自动保存/定时/草稿 | ⚠️ 需写文件+提交 git，竞态复杂 | ⚠️ 同 B | ⚠️ 双源一致性难 | ✅ 同 A |
| Git 版本管理 | ❌ 无（靠 Revision 补） | ✅ 原生 | ✅ 原生 | ✅ 正文有 | ✅ 定期导出 Markdown 入 git 仓库（备份+可迁移） |
| 部署 | ✅ 数据即上线 | ✅ 构建即部署 | ✅ 同 B | ✅ | ✅ 同 A（ISR 重验证） |
| 搜索 | ✅ SQL/全文索引 | ⚠️ 需构建索引 | ⚠️ 同 B | ⚠️ 混合 | ✅ 同 A |
| 图片 | ✅ Media 表关联 | ⚠️ 目录约定 | ⚠️ 同 B | ⚠️ | ✅ 统一 Media |
| 迁移 | ⚠️ 导出脚本 | ✅ 文件即数据 | ✅ 同 B | ✅ | ✅ 导出 = 标准 Markdown+FM，随时走 B/C |
| SEO | ✅ SSR/ISR | ✅ SSG | ✅ 同 B | ✅ | ✅ SSR/ISR + 元数据全覆盖 |
| 备份 | ⚠️ DB dump | ✅ git 远端 | ✅ 同 B | ⚠️ 两处 | ✅ DB dump + Markdown 导出双备份 |
| 可维护性 | ✅ 单源 | ⚠️ 编辑器复杂 | ⚠️ 同 B+编译 | ❌ 最差 | ✅ 单源 |
| 扩展性 | ✅ | ⚠️ | ✅ 组件化强 | ⚠️ | ✅ 渲染管线预留 MDX |

**结论（D1/E）**：数据库为唯一事实源（写作后台的自动保存、草稿、定时发布、
搜索都依赖随机读写，文件方案在这些场景全部需要额外的同步机制）；
同时内置「导出器」——按 `content/yyyy/mm/slug/index.md`（YAML Front Matter）
导出全文与媒体清单，进入独立 git 仓库作为**备份与长期资产**，一举拿到 git 版本管理的优点而不承担双写复杂度。

---

## 4. 核心决策 D2：Markdown vs MDX vs Hybrid

| 方案 | 评估 |
|---|---|
| 纯 Markdown + remark/rehype 指令扩展 | ✅ 选定。扩展语法（callout、代码块 meta、Mermaid 代码围栏）全部用 remark 插件以**指令/围栏属性**表达，作者在后台编辑器中始终是纯文本，粘贴迁移无损 |
| MDX | 组件能力强，但：后台编辑器中 JSX 组件对纯文本写作是干扰、错误恢复差、SSR 编译增加构建复杂度。**预留**：渲染管线抽象为 `render(content) → html`，未来可在受信任内容上启用 MDX（Phase 8+，仅作者本人内容，无第三方注入面） |
| 数据库富文本(ProseMirror JSON) | ❌ 锁定格式，导出迁移困难，放弃 |

### 4.1 扩展 Markdown 语法约定（渲染管线职责）

````markdown
```ts title="src/app.ts" {3,5-7} showLineNumbers
const app = express()      // 文件名 + 行高亮 + 行号
```

:::note|tip|important|warning|caution
Callout 内容（五档语义，样式统一）
:::

```mermaid
graph LR; A-->B;          // Mermaid 围栏，SSR 渲染 SVG，双主题
```

![alt](/media/xxx.webp "caption")   // title 作为 Caption
![alt](...wide)                      // 图片宽度档位（normal/wide/full）

$$ E = mc^2 $$                        // KaTeX（Phase 2 管线预留）
[^1] 脚注                            // remark-gfm
````

---

## 5. 内容状态机

```
DRAFT ──publish──► SCHEDULED ──到时──► PUBLISHED ──archive──► ARCHIVED
  ▲                   │定时取消            │恢复              │恢复
  └────── unpublish ───┴───────────────────┴──────────────────┘
```

- 只有 `PUBLISHED` 对游客可见（含 RSS/Sitemap）
- `ARCHIVED`：前台隐藏 + `noindex`，后台保留，URL 仍可直达（410 伤外链）
- `publishedAt` 决定排序；`editAt` 决定「本文有更新」标记（编辑后由发布对话确认是否更新）
- 内容变更 → 重新渲染 `contentHtml` + ISR revalidate

---

## 6. 内容导入/导出（预留，本阶段不实现）

- **导出**：`content/posts/<slug>/index.md`（FM: title/slug/kind/status/tags/series/order/publishedAt/editAt）+ `manifest.json`
- **导入**：接受同样的目录结构（旧博客迁移路径：Markdown / JSON / 旧 DB → 先转标准 FM 格式 → 导入）
- 原则：**Markdown + Front Matter 是跨系统的内容交换格式**
- 注意：导入/导出操作由未来 Unified Admin 执行（写侧能力）；本仓库仅消费导出格式的稳定性
- **当前 `content/` 目录的 FM 字段规范**：更新时间的规范字段为 `updatedDate`；
  历史内容曾使用 `updated`，读取侧（`fixtures.ts resolveUpdatedDate`）长期兼容该别名
  （`updatedDate` 优先），新内容与导出一律使用 `updatedDate`，不再新增 `updated`

## 7. Data Ownership Pending（Phase 0.1 / D11）

> 本文档当前定位是 **Blog Domain Data Model Blueprint（博客领域模型事实源）**，
> 而不是「digitalscope-blog 必须自己拥有数据库迁移所有权」。

以下所有权待 Unified Administration Center 立项后统一决定：

| 所有权 | 待定内容 |
|---|---|
| Schema ownership | schema.prisma 由谁维护（Blog 仓库 / Admin / 独立 Content Service） |
| Migration ownership | `prisma migrate` 的执行方与迁移目录归属 |
| Write ownership | 内容写入方（Admin 直写库 / 写 API / Content Service，见 ADMIN_INTEGRATION §6.1） |
| Read ownership | 公开端始终经 ContentRepository 读取（本仓库已承诺的边界） |

在此之前：本仓库以 **Fixtures/Seed/只读 Adapter** 推进公开端开发，
**不建立任何写入路径，也不为写入锁定架构**。
