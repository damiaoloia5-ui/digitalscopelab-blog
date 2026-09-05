# DigitalScope Blog 2.0 — UI SPECIFICATION

> 页面级 UI 规范：设计方向探索（3 套）→ 选型 → 关键页面线框图与规格。
> 所有视觉规格以 DESIGN_SYSTEM.md 的 Token 为唯一事实源。

---

## 1. 设计方向探索

### 方向 A — Editorial Minimal（编辑部极简）

| 维度 | 设计 |
|---|---|
| 首页 | 大标题衬线气质 Hero（纯排版，无图形）、单列文章流、日期大字左对齐 |
| Article | 居中窄栏（680px）、章节大留白、首字下沉可选 |
| Header | 细线上下包夹的刊头样式（报纸 masthead） |
| 色彩 | 纸白 + 墨黑 + 单一墨蓝 accent；几乎无底色区分 |
| 字体 | 衬线标题（Source Serif/Noto Serif SC）+ 无衬线正文 |
| 卡片 | 无卡片，纯排版行 |
| 搜索 | 页面右上「Search」文字链 |
| Studio | 白底极简，Inspector 无边框分区 |
| 优点 | 阅读气质极佳、极克制、内容感最强、不趋同 |
| 缺点 | 识别度依赖衬线中文字体（不自托管则不稳）；密度低；Devlog/代码等「工程感」内容显得文气过重；Studio 效率感弱 |

### 方向 B — Developer Documentation（开发者文档）

| 维度 | 设计 |
|---|---|
| 首页 | 三栏文档式：左导航 + 中内容 + 右 TOC；全文案 mono 气质重 |
| Article | 永久左侧栏（分类树）+ 右 TOC，工具感强 |
| Header | 类 Stripe/Docusaurus：顶部导航 + 面包屑体系 |
| 色彩 | 冷灰蓝双主题，accent 绿/蓝，代码块即视觉主角 |
| 字体 | 全 Inter + 大量 mono |
| 卡片 | 信息盒（info grid）、边框卡片、状态胶囊 |
| 搜索 | 常驻 ⌘K（docs 站标配） |
| Studio | 类 GitHub 仓库页：tabs + 列表 + 工具栏 |
| 优点 | 信息密度最高、工程师熟悉、搜索/导航强、移动端套路成熟 |
| 缺点 | 「文档站」气质 ≠ 「出版物」气质；个人博客用文档壳缺乏温度与个性；全站三栏压抑阅读沉浸感 |

### 方向 C — Modern Technical Publication（现代技术出版物）

| 维度 | 设计 |
|---|---|
| 首页 | Compact Hero（定位+搜索）→ Featured 视觉卡 → 高密度列表 → Series/Devlog/Topics 区块，单列杂志节奏 |
| Article | 单栏沉浸正文 44rem + 仅右侧 TOC（<1280 隐藏），顶部进度线 |
| Header | 64px 细边栏：站名 + 5 导航 + ⌘K/主题/GitHub |
| 色彩 | 暖纸白 / 深蓝灰双主题 + Scope Blue accent + mono 刻度母题 |
| 字体 | Inter + 系统 CJK；mono 承担全部「仪表读数」元数据 |
| 卡片 | 仅 Featured 与 Callout/代码块有「面」，列表是「线」 |
| 搜索 | ⌘K Command Palette（一级功能） |
| Studio | Writing Studio：Notion 式专注 + Linear 式键效 + GitHub 式管理 |
| 优点 | 兼具出版物气质与工程密度；阅读沉浸与发现效率平衡；品牌母题（Scope 刻度）自然融入；扩展性好 |
| 缺点 | 若执行不严易「平庸化」；对排版细节要求最高 |

### 选型决策（D5）

**选择方向 C 为主体，融合 A 的两个优点**：

1. Hero 与文章标题的排版节奏吸收 A（大字号对比、充足留白、左对齐编辑韵律）
2. 保持 C 的信息密度、Command Palette、双主题工程基础设施与 Studio 效率取向
3. 拒绝 A 的衬线依赖与 B 的全站三栏文档壳

**身份防线**：全站执行 DESIGN_SYSTEM.md §2「Scope 刻度」母题 + §10 组件规范，
禁止出现 Vercel/Linear/GitHub/Medium 的整体复刻观感。

---

## 2. Homepage 线框图（含尺寸规格）

```
┌───────────────────────────────────────────────────────────────┐
│ Header h=64 sticky, bg=background/85% backdrop-blur(8px),      │
│         border-b 1px --border                                   │
│ ┌──────────────────────────── container 1200px ──────────────┐ │
│ │ ● DigitalScope Blog   Articles Series Devlogs Notes Archive│ │
│ │                        (gap 24, text-sm 500)    [⌘K][◐][GH]│ │
│ └────────────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────────────┤
│ Hero  pt=80 pb=56（移动 pt=48 pb=40）                             │
│  ├ § mono xs muted "DIGITALSCOPE BLOG"（+8px 准星图形）           │
│  ├ h1 --text-4xl 700：Engineering · Software · AI · Notes       │
│  ├ p  --text-lg secondary：记录开发、学习与构建产品的过程。          │
│  └ Search 入口 h=48 w=480 border 1px radius-md                  │
│     "搜索文章…" + 右侧 kbd ⌘K（点击=打开 Palette）                 │
├────────────────────────────────────────────────────────────────┤
│ § 01 · FEATURED    (Section Label: mono xs, mb=24)              │
│  grid 2 列 gap=24（移动 1 列）                                    │
│  ┌ 卡片 radius-lg border 1px ──────────────────────────┐        │
│  │ 封面 16:9（next/image, AVIF）                         │        │
│  │ p=20: mono xs 日期·分类 / 标题 --text-xl 600 /        │        │
│  │       描述 2 行 line-clamp / Tags                    │        │
│  └──────────────────────────────────────────────────────┘        │
├────────────────────────────────────────────────────────────────┤
│ § 02 · LATEST                                                    │
│  ArticleRow（列表行，py=20，border-b，hover bg-accent-subtle）：    │
│  ┌────────────────────────────────────────────────────┐          │
│  │ mono sm muted 2026.09.05            ┌ tags ┐  12min │          │
│  │ 标题 --text-lg 600（hover accent 下划线）              │          │
│  │ 描述 sm secondary line-clamp-1                      │          │
│  └────────────────────────────────────────────────────┘          │
│  …×10                         [全部文章 →]（右对齐 ghost 按钮）     │
├────────────────────────────────────────────────────────────────┤
│ § 03 · SERIES（横向 3 卡：标题+进度条+4/7+最近更新）                  │
│ § 04 · DEVLOGS（紧凑行：#07 · milestone · version · date）         │
│ § 05 · TOPICS（分类格子 3×2 + 标签胶囊流，各带计数）                  │
│ § 06 · CURRENTLY BUILDING（1–2 个项目：名 + tagline + 状态）        │
├────────────────────────────────────────────────────────────────┤
│ Footer: 3 列（简介 / Sections / Elsewhere）+ 底行版权，py=64         │
└────────────────────────────────────────────────────────────────┘
区块间距：--space-16（64px）+ Section Label 统一节奏
```

**首屏承诺（1440×900）**：完整 Header + Hero + Featured 标题可见 + 至少 1 条 Latest 行。

---

## 3. Article List（/articles）

```
┌──────────────────────────────────────────┐
│ § ARTICLES                                │
│ 全部文章 (36)                              │
│ [All][Server][Frontend][AI][DevOps] ──┐  │ 分类 tab 过滤（URL ?category=）
│                                       └─│
│ 2026.09            ─ 年月分组锚点（右侧迷你时间轴，可选 P1）          │
│   09.05  从零搭建…（04）Node.js 与 PM2        Server · 12min        │
│   09.03  Nginx HTTPS：从证书到 A+           Server · 9min          │
│   09.01  Ubuntu 初始化 Checklist           Server · 6min          │
│ 2026.08                                    │
│   …                                       │
│           [ 1 2 3 → ] 或 [Load more]       │ 分页（SSR，?page=）
└──────────────────────────────────────────┘
```

- 行结构与首页 Latest 一致（同组件 `ArticleRow`）；置顶系列行可选（P1）
- 空分类：Empty State + 建议其他分类

---

## 4. Article Detail（/articles/[slug]）

（结构总览见 READING_EXPERIENCE.md §3.1，此处补 UI 规格）

```
页面 grid（≥1280px，容器 1200px）：
[ 1fr | 44rem 正文 | 48px gutter | 232px TOC ] → 左侧 1fr 居中配重

Reading Progress：fixed top-0 h-2px accent，宽度=滚动进度
Breadcrumb：mono xs muted，Home › Articles › Server
H1：--text-3xl 700 lh-1.3 mt-16px mb-12px（自动 text-wrap: balance）
Description：--text-lg secondary lh-1.7 max-w-60ch
Meta 行：flex gap-16 items-center，分隔符 "·"，mono 数字；
  头像 24px 圆形
tags：Badge 胶囊 xs mono，gap-8，mt-16
正文：pt-40（hr 分隔线在 meta 与正文间，带 § 母题刻度）
代码块：full-bleed 不出正文栏（同宽 44rem，宽代码靠横滑）
wide 图：breakout 至 60rem（负 margin 技巧）
TOC（sticky top=88px, max-h=calc(100vh-120px) overflow-auto）：
  "ON THIS PAGE" mono xs muted
  H2 项：py-6 text-sm；H3：pl-16
  当前项：text-accent + 左 2px accent 指示线（::before 刻度短线）
文末 hr → Series 导航块（surface 卡片，含进度条与 ←/→ 两章卡）
  → Prev/Next 行（若无系列）→ Related 3 卡（小）→ Tags → 更新时间
```

**移动 Article（<768px）**：

```
┌─────────────────────────┐
│ Header 56px（汉堡+站名+◐） │
│ Home › Articles › Server│
│ H1 --text-2xl           │
│ Description…            │
│ meta 行（wrap）           │
│ tags（wrap）             │
│ [▤ 本文目录 ▾]（折叠 TOC） │
│ ────────                │
│ 正文 px-20               │
│  代码块：13px，横滑，     │
│   顶栏压缩为 [lang][⧉]    │
│  表格：容器横滑+边缘渐隐   │
│ …                       │
│ 阅读中浮动按钮（右下 44px   │
│ 圆钮 ☰ 大纲 → BottomSheet）│
│ 文末 Series 导航（上下章   │
│ 纵向排列）                │
└─────────────────────────┘
```

---

## 5. Series Detail（/series/[slug]）

```
┌──────────────────────────────────────┐
│ § SERIES · 7 PARTS                    │
│ 从零搭建个人服务器（--text-3xl）        │
│ 系列介绍（secondary，max 3 行 + 展开）   │
│ ▓▓▓▓▓▓░░░ 4/7 已发布     [RSS?]       │
│ ──────────────────────────────────── │
│ 01 │ VPS 选购与初始化     09.01 ✓已读?  │ ← 已发布：可点击行
│ 02 │ Ubuntu 系统初始化    09.01        │    hover bg-accent-subtle
│ 03 │ Nginx 反向代理       09.03        │
│ 04 │ Node.js 与 PM2       09.05 ← 当前 │ ← accent 左指示线
│ 05 │ MySQL 与备份         即将推出      │ ← 灰色 mono，不可点
│ 06 │ SSL / HTTPS          —            │
│ 07 │ 监控与告警            —            │
│ 右侧(≥1024)：系列封面 + 开始阅读按钮     │
└──────────────────────────────────────┘
```

---

## 6. Search（Command Palette + /search）

```
⌘K / Ctrl K / 点击 Header 搜索框
┌────────────────────────────────┐
│ 🔍 [搜索 DigitalScope Blog…   ] │ 640px，xl 圆角，shadow-lg
├────────────────────────────────┤
│ ARTICLES（分组 label mono xs）    │
│ ▸ 从零配置 Nginx                 │ 标题命中 <mark> 高亮
│   Server · 2026.09.03           │
│ ▸ Nginx + Node.js 反向代理       │
│ SERIES                          │
│ ▸ 从零搭建个人服务器  4/7         │
│ TAGS                            │
│ ▸ nginx (12)                    │
├────────────────────────────────┤
│ ↑↓ 导航  ↵ 打开  esc 关闭        │ footer kbd 行
└────────────────────────────────┘
无结果态：'没有找到 "xxx"' + [在全部内容中搜索 →]（跳 /search）
```

---

# Deferred UI — Unified Admin / Blog Module（不参与当前 Blog Public 实现）

> 以下 §7–§9 为写作端 UI 规范，**保留为未来统一后台的设计输入**，
> 不进入 digitalscope-blog 的 Phase 1–9 实现范围（Phase 0.1 / D11）。
> 完整交互设计见 AUTHORING_EXPERIENCE.md。

## 7. Studio Dashboard — Writing Studio 首页（Deferred）

（完整线框见 AUTHORING_EXPERIENCE.md §2；逻辑位置：Admin Center → Blog →
Writing Studio，URL 未定）

规格补充：容器 max-w-960 居中（写作工具不要超宽）；左导航条 72px 图标列
（Posts/Series/Media/Taxonomy/Settings，tooltip 显示全名）；区块标题统一
Section Label 母题；Continue Writing 行 = 列表卡（surface + border，
含：标题 / 状态点 / 更新时间 / 字数 / [继续写] primary 按钮）。

---

## 8. Post Editor（Deferred — Unified Admin / Blog Module）

（完整线框与交互见 AUTHORING_EXPERIENCE.md §3）

```
规格补充：
Topbar h=56 sticky，三段式：[← Posts] [Split|Focus|Preview 分段控件]
  [Saved ✓ | Publish]
标题区：可编辑 div，--text-2xl 700，placeholder="无标题草稿"
编辑区：CodeMirror，--text-prose，lh 1.7（编辑态略紧于阅读态）
  行号列 mono xs muted
Preview 区：44rem 排版组件与公开页同源（共享 <ArticleBody/>）
Inspector：w=320，border-l，可收起（⌘⇧I），分区折叠面板
底部状态栏 h=32：字数·行数 | 快捷键提示 | [大纲 ▤]开关
Focus 模式：仅正文栏 44rem 居中，Topbar 半透明收窄，Inspector 隐藏
Publish Dialog：两步式（检查→设置），560px，见 AUTHORING §3.9
```

---

## 9. Media Library（Deferred — Unified Admin / Blog Module）

```
┌──────────────────────────────────────────────┐
│ MEDIA                    [上传] [⇪ 拖拽到此处]  │
│ [搜索文件名/alt…]  [全部|图片|SVG]  [按引用排序] │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐           │
│ │img │ │img │ │img │ │img │ │ +  │           │ 网格 160px 卡
│ │16.2K│ │引用3│     │     │     │           │ 底部：名/体积/引用数
│ └────┘ └────┘ └────┘ └────┘ └────┘           │
└──────────────────────────────────────────────┘
点击卡片 → 详情 Sheet（右滑 480px）：大图预览 / alt / caption 编辑 /
  尺寸信息 / 引用文章列表 / [复制 Markdown] [删除(有引用则警告)]
拖拽上传区：整页 dragover 高亮 + 虚线框；批量上传进度条
```

---

## 10. 组件与状态备忘

| 通用 | 规格 |
|---|---|
| ArticleRow | 首页/列表/搜索复用；props：date/title/desc/tags/readingTime/href/featured |
| SectionLabel | `§ 0X · NAME`，mono xs uppercase muted，前置 12px 细准星（仅首页首区与 404 用准星） |
| StatusDot | Draft=琥珀 / Scheduled=蓝 / Published=绿 / Archived=灰 |
| Skeleton | 文章列表加载骨架 = ArticleRow 灰条（避免 CLS，SSR 下少出现） |
| 404 | 大号 mono `404` + 准星图形 + 搜索框 + 热门 5 篇 |
| Empty State | mono 图形 + 一句话 + primary 动作 |
