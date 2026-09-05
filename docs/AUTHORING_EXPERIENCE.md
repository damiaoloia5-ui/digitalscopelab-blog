# DigitalScope Blog 2.0 — AUTHORING EXPERIENCE（写作体验）

```text
STATUS: DEFERRED TO UNIFIED ADMIN

本文档定义 DigitalScope Unified Administration Center 中
Blog Module / Writing Studio 的产品需求。

本文档不代表 digitalscope-blog 仓库需要实现 /studio。

Writing Studio 将在统一后台项目正式启动后实现。
```

> 边界说明（Phase 0.1 / D11）：Write Better 仍是本产品的最高核心之一，
> 只是它的**工程归属**在 Unified Admin → Blog → Writing Studio
> （URL 由统一后台项目决定，本文中所有路径均为逻辑位置）。
> digitalscope-blog 仓库负责 Read Better 与渲染管线（`lib/content`，
> Writing Studio 的真实预览将复用它）。

> 本文档回答一个问题：**一个真正适合长期技术写作的创作工作台应该是什么样？**
> 它不是 CRUD 后台，而是介于 Notion（专注与顺手）、Ghost（写作导向）、
> Linear（键盘效率）、GitHub（Markdown 深度）之间的 **Writing Studio**。

---

## 1. 设计哲学

| # | 原则 | 落地 |
|---|---|---|
| 1 | 写作是主线，管理是支线 | Studio 首页第一屏永远是「Continue Writing + New Post」 |
| 2 | 正文空间神圣 | Metadata 走右侧 Inspector（可收起）；无全局巨型侧栏挤压编辑区 |
| 3 | 所见即所发 | Preview 使用与游客端 100% 相同的渲染管线与布局组件 |
| 4 | 永不丢稿 | 本地 IndexedDB 草稿 + 服务端自动保存双保险 |
| 5 | 键盘效率 | ⌘K 全局命令、⌘S 保存、⌘. 切专注、⌘P 预览、Markdown 快捷键 |
| 6 | 长文友好 | 目录大纲面板、滚动无跳动、性能面向 10k+ 行内容 |

---

## 2. Writing Studio 首页 — Author Dashboard（逻辑位置：Admin Center → Blog → Writing Studio；URL 未定）

**不是**传统 Dashboard（卡片+图表+菜单海）。**是**一个写作工作台首页。

```
┌──────────────────────────────────────────────────────────────┐
│ Studio                                    [⌘K]  ◐  Avatar     │ 56–64px
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  下午好。                                      [+ New Post]    │
│  今天写点什么？                                                │
│                                                              │
│  CONTINUE WRITING ──────────────────────────────────────     │
│  ┌────────────────────────────────────────────────────┐      │
│  │ ● 从零搭建个人服务器（04）：Node.js 与 PM2   Draft · 2h前 │      │
│  │   3200 字 · 编辑至 § 部署守护进程                [继续写 →]  │      │
│  ├────────────────────────────────────────────────────┤      │
│  │ ○ Chen ER Diagram 支持                    Draft · 3d前 │      │
│  └────────────────────────────────────────────────────┘      │
│                                                              │
│  QUICK CREATE ──────────────────────────────────────────     │
│  [Article] [Note] [Devlog] [Series]                          │
│                                                              │
│  SERIES PROGRESS ───────────────────────────────────────     │
│  从零搭建个人服务器   ▓▓▓▓▓▓▓▓░░ 4/7 · 下一篇：MySQL        │
│                                                              │
│  RECENT ────────────────────────────────────────────────     │
│  Published  09.03  Nginx HTTPS 完整配置        1.2k views    │
│  Published  09.01  Ubuntu 初始化 Checklist                  │
│  Draft     08.30  Mermaid 双主题实践                         │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

- 左侧无巨型菜单：细导航条（Posts / Series / Media / Taxonomy / Settings），
  收起为图标列（72px），编辑器全屏时完全隐藏
- 「New Post」按钮永远在右上角 + 首屏主 CTA，双入口
- Series Progress 直接给出「下一篇该写什么」，驱动长期体系化创作

---

## 3. 编辑器 — Writing Studio 中最重要的页面（逻辑位置：Writing Studio 内；URL 未定）

### 3.1 布局：Topbar + Editor + Inspector 三区

```
┌──────────────────────────────────────────────────────────────────┐
│ ← Posts │ Split ⇄ Focus ⇄ Preview │ ⌘S Saved ✓ │ ⚙Inspector │ Publish │
├──────────────────────────────────────────────────────────────────┤
│                        (可编辑大标题区)                            │
│   从零搭建个人服务器（04）：Node.js 与 PM2                           │
├───────────────────────────────┬──────────────────┤ (Inspector 可收起→)
│   MARKDOWN                    │  PREVIEW          │
│                               │                   │
│   ## 部署守护进程               │  部署守护进程       │
│   使用 PM2 保持服务在线：        │  使用 PM2 保持…    │
│   ```bash title="ecosystem…"   │  ┌─────────────┐ │
│   pm2 start app.js             │  │ ecosystem…  ▤│ │
│   ```                          │  └─────────────┘ │
│                               │                   │
├───────────────────────────────┴──────────────────┤
│ 状态栏：1,204 行 · 8,932 字 · ⌘/ 快捷键 · 大纲 ▤      │
└──────────────────────────────────────────────────┘
```

### 3.2 三种模式与切换（决策）

| 模式 | 布局 | 快捷键 | 适用 |
|---|---|---|---|
| **Split 分屏**（默认） | 左 Markdown / 右 Preview，可拖分隔条（记忆比例），可 5:5 / 3:7 | `⌘\` | 日常写作主力 |
| **Focus 专注** | 单栏 Markdown 居中（同正文宽度），当前段落高亮、其余降不透明度 0.4；隐藏 Inspector | `⌘.` | 沉浸写初稿 |
| **Preview 预览** | 完整模拟游客文章页（真实 Header/TOC/字体/宽度），顶部设备切换 Desktop / Mobile / Dark | `⌘P` | 发布前检查 |

- 切换为瞬时（无重载），编辑位置（光标/滚动）双向保持
- Preview 面板渲染 = 调用与公开页**同一个** `renderMarkdown()` 服务（内部 API，
  节流 300ms 增量请求 + 结果缓存），保证 100% 真实

### 3.3 编辑器技术选型（决策）

**CodeMirror 6**（markdown language + 自研扩展）：

| 对比项 | CodeMirror 6（选定） | textarea | TipTap/ProseMirror | Monaco |
|---|---|---|---|---|
| Markdown 源文编辑 | ✅ 原生优秀 | ✅ 但无高亮 | ⚠️ 富文本优先，MD 源文非其模型 | ✅ |
| 体积 | ✅ 按需 ~150KB | ✅ 0 | ❌ ~400KB+ | ❌ ~2MB |
| 移动端 | ✅ 好 | ✅ | ⚠️ 一般 | ❌ 差 |
| 定制（slash/toolbar） | ✅ 扩展体系成熟 | ❌ 手写 | ✅ | ⚠️ 重 |
| 性能（10k 行） | ✅ 虚拟滚动 | ⚠️ | ⚠️ | ✅ |

理由：本产品是 **Markdown-first** 写作，不是块编辑器；CM6 在高亮、性能、
扩展性、体积上最平衡，且源文本对导出/迁移/diff 最友好。

### 3.4 编辑能力清单

**基础 Markdown**：Heading / Bold / Italic / Strike / Quote / Ordered·Unordered·Task List /
Table / Link / Image / Inline Code / Code Fence / Horizontal Rule / Footnote（gfm）

**扩展语法**（管线支持，编辑器提供插入模板）：
- Callout：`:::note|tip|important|warning|caution`
- Mermaid 围栏；KaTeX 公式；Embed（Bilibili / YouTube / CodePen，安全白名单）
- 图片宽度档位：`![alt](src "caption"){wide|full}`

**输入辅助**：

| 能力 | 交互 |
|---|---|
| Toolbar | 选中即上下文浮动条（B / I / `code` / link / ↔列表），固定工具栏次要 |
| Slash Command | 行首输入 `/` 弹出插入菜单（Heading…Callout…Mermaid…），支持拼音首字母过滤 |
| Markdown 快捷键 | `⌘B` `⌘I` `⌘K`(链接) `⌘⇧K`(代码块) `⌘⌥1..6`(标题) Tab/Shift-Tab（列表缩进） |
| 智能续行 | 列表/引用回车自动续行，空项回车取消 |
| 粘贴净化 | 粘贴富文本自动转 Markdown（表格/链接/图片） |
| 自动配对 | 括号/引号配对，markdown 语法对包裹选中内容 |
| Command Palette | ⌘K 全局：跳转文章 / 执行命令（发布、切模式、插入组件） |

### 3.5 代码块体验（作者侧）

- 输入 ```` ```ts ```` 回车 → 自动补全围栏 + 语言检测
- 围栏信息栏内可直接编辑 `title="..."` 与 `{3,5-7}` 行高亮，编辑器提供
  代码块悬浮操作条：**改语言 / 加文件名 / 标记当前行高亮**（点行号即标记）
- 粘贴大段代码自动识别语言（按扩展名/内容启发式）

### 3.6 图片管理（作者侧）

| 场景 | 行为 |
|---|---|
| 粘贴截图 | `⌘V` → 压缩（sharp，质量 82）→ 转 WebP/AVIF → 上传 Media → 光标处插入 `![alt](url)`，alt 预填文件名提示补充 |
| 拖拽 | 拖入编辑器 → 同上，落点插入 |
| `/image` 命令 | 打开 Media Picker（库内搜索、筛选、查看引用数） |
| 引用已有图 | Picker 中「Insert」直接引用，不重复上传（hash 秒传去重） |
| Alt / Caption | 选中图片浮动条可编辑 alt 与 caption（写入 title） |
| 封面 | Inspector → Cover → Picker 或 URL；建议 16:9 / 1200×630 |

**Media Library（/studio/media）**：网格 + 搜索 + 按文章筛选 + 引用计数 +
批量删除（有引用则警告）；上传流水显示压缩前后体积。

### 3.7 Metadata Inspector（右侧，可收起，`⌘⇧I`）

```
┌ POST SETTINGS ────────┐
│ Status      ● Draft ▾ │ Draft/Scheduled/Published/Archived
│ Slug        /articles/…  [编辑]  实时唯一性校验
│ Description [textarea 2行]  字数计数（120–160 建议）
│ Category    [Server ▾] [管理]
│ Tags        [nginx] [pm2] +  输入即时创建/联想
│ Series      [从零搭建个人服务器 ▾] Order: 4  [↑↓]
│ Cover       [上传/选择]  16:9 预览
│ Featured    [toggle]
│ ── SEO ─────────────  │
│ SEO Title   [覆盖默认]  长度条 (≤60)
│ SEO Desc    [覆盖默认]  长度条 (≤120)
│ ── 时间 ─────────────  │
│ Published   2026-09-05 10:00
│ Updated     —
│ Google 预览            │ SERP snippet 实时预览
└───────────────────────┘
```

原则：Inspector 默认展开于 ≥1280px，写作时一键收起（Focus 模式自动收起）。

### 3.8 自动保存与防丢稿（决策）

| 层 | 机制 |
|---|---|
| 本地层 | 每次变更防抖 800ms 写入 IndexedDB（content + title + 光标位置）；打开文章时若本地比服务端新 → 顶部横条「检测到未同步的本地修改 [恢复] [丢弃]」 |
| 服务端层 | 变更停顿 3s 后 PATCH 草稿（增量字段）；失焦/切模式/关页前强制 flush（`navigator.sendBeacon`） |
| 状态指示 | Topbar 胶囊：`Unsaved changes`（黄）→ `Saving…`（转圈）→ `Saved`（绿✓ + 相对时间） |
| 冲突 | 携带 `updatedAt` 乐观锁；冲突时弹出双栏 diff 选择保留版本 |
| 版本 | 每次进入「已发布文章编辑」自动创建 Revision 快照（Unified Admin 实现时提供历史对比/回滚 UI） |

### 3.9 发布流程（Draft → Preview → SEO Check → Publish）

```
[Publish] 点击
   ▼
Publish Dialog（分两步）
 Step 1 内容检查
   ├─ 标题长度 / Slug 规范与唯一 / Description 存在
   ├─ 封面是否设置（缺失仅黄牌提醒，可继续）
   ├─ 图片 alt 覆盖率 / 空链接 / heading 层级跳跃 / 裸 URL
   └─ SEO 预览（SERP 卡片）+ 结构化数据校验
 Step 2 发布设置
   ├─ Category / Tags / Series(+order) 最终确认
   ├─ 发布时间：立即发布 | 定时（datetime picker → SCHEDULED）
   └─ 已发布文章额外选项：☐ 更新 editAt（展示「本文已更新」）
   ▼
[Publish now] → 成功 Toast → 两个按钮：[查看文章] [分享（复制链接）]
```

### 3.10 Series 写作体验

- `/studio/series`：系列卡片（封面/进度条/章节数/最近更新）
- 系列详情：章节**拖拽排序**（乐观更新 order）、显示每章状态（草稿/已发）、
  「新增章节」直接创建 Article 并预填 series + order
- 进度：`已发布/总章节`，首页 Studio 与游客端 Series 页共用同一进度组件

### 3.11 Devlog 写作体验

- Devlog 模板：`Devlog #<序号>` 自动编号（按项目递增）
- Inspector 增加：关联 Project（必选其一/可无）、version、milestone、
  GitHub Release 链接、status（planning/building/shipped）
- 正文模板可选：`## 做了什么 / ## 为什么 / ## 下一步`

### 3.12 Studio 视觉语言

- 与前台同一 Design System（同字体/色彩/圆角），密度更高（紧凑列表、小字号 meta）
- 灵感来自 Notion/Ghost/Linear/GitHub：安静的中性色、清晰的键位提示、
  克制的微交互；**不复制任何一家的 UI**，信息层级与专注体验是其老师
- 危险操作（删除/归档）红色 + 二次确认；所有列表支持键盘 j/k 移动 + Enter 打开（Phase 8）

---

## 4. 写作体验验收（详见 ACCEPTANCE_CRITERIA.md §5）

1. 打开 Studio → 敲下第一个字 ≤ 10s（含登录态）
2. 粘贴 5MB 截图 → 3s 内插入成功（压缩后 < 300KB）
3. 连续写 1h，自动保存全程静默，刷新/崩溃后内容无损（≤ 5s 损耗）
4. Split 模式编辑 10k 行文档无卡顿（输入延迟 < 16ms 目标）
5. Preview 与公开页像素级一致（同一渲染管线）
6. 发布流程含 SEO 检查，定时发布到时自动上线（误差 < 1min）
7. Series 拖拽排序即时生效且游客端顺序同步
