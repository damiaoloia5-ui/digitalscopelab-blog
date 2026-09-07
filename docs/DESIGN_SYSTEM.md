# DigitalScope Blog 2.0 — DESIGN SYSTEM

> DigitalScope Design System（DS-DS）：基于 shadcn/ui 的组件契约扩展，
> 但视觉语言完全自定义 —— 禁止「默认 shadcn Demo」观感。
> 高级感来自：Typography / Layout / Spacing / Hierarchy / Grid / Contrast /
> Micro-interaction / Rhythm / Detail，不来自特效。

---

## 1. 设计支柱

1. **纸感与墨感**：浅色如优质技术书纸张，深色如专业编辑器界面
2. **等宽的仪式感**：元数据、标签、序号、Section Label 用 mono —— 「仪表读数」气质
3. **克制的品牌母题**：Scope 刻度（见 §2），全站出现频率受控
4. **密度可调**：阅读端舒适密度（管理端高密度规范保留为 Deferred 需求）
5. **一切可缩放**：全部尺寸基于 4px 网格与 rem

> Phase 0.1 注：本设计系统服务于 **Blog Public 端**。未来统一后台是否完全
> 复用 Blog DS，将在 Unified Administration Center 项目统一设计时**再次评估**
> ——统一后台还要服务其他 DigitalScope 产品，**不强制与 Blog 视觉一致**。

---

## 2. 品牌识别母题 —「Scope 刻度」（决策 D6）

灵感来自示波器/测量仪器的刻度与准星，呼应 "DigitalScope"：

| 元素 | 规格 | 使用位置（克制清单） |
|---|---|---|
| Section Label | mono 小写 + 序号，如 `§ 02 · LATEST` | 首页每区标题、列表页标题 |
| 文章编号 | mono，如 `№ 042` | 文章 Header 右上角（可选开启） |
| 细准星 | 8px 十字线图形（CSS 绘制，非图片） | Hero 角标、404 装饰 |
| 刻度分隔线 | 细线 + 中心 `§` 符号 | 正文 `<hr>` |
| TOC 指示线 | 2px accent + 左侧短刻度 | 文章 TOC 当前项 |
| 测量感数字 | mono 数字（日期/时长/计数） | 全部 meta 数据 |

**红线**：母题元素单页出现 ≤ 3 类；不做成背景水印；不动、不闪、不发光。

---

## 3. Typography（决策 D7）

### 3.1 字体栈

```css
/* 拉丁正文/UI：Inter（next/font 自托管，含中文回退系统栈） */
--font-sans: "Inter", ui-sans-serif, system-ui, "PingFang SC",
             "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
/* 等宽：JetBrains Mono（代码/元数据/Section Label） */
--font-mono: "JetBrains Mono", ui-monospace, "SF Mono", Consolas, monospace;
```

- 拉丁与 CJK 分工：拉丁字形用 Inter 精致渲染；CJK 走系统栈（PingFang/雅黑/Noto），
  零字体下载成本、无 FOUT —— 决策：**Phase 1 不自托管 CJK 字体**（体积 >5MB 得不偿失），
  Phase 8 若需品牌化标题可评估字体子集化方案
- 加载：`next/font/google`（构建期自托管 + `font-display: swap` + 预拉丁子集），
  构建机无法访问 Google 时回退 `@fontsource-variable/*`

### 3.2 字号体系（Major Third-ish，1.2 节奏）

| Token | px/rem | 用途 |
|---|---|---|
| `--text-xs` | 12 / 0.75 | 辅助 meta、kbd |
| `--text-sm` | 14 / 0.875 | 列表 meta、TOC、Studio 密集区 |
| `--text-base` | 16 | UI 默认 |
| `--text-prose` | 17 / 1.0625 | 正文阅读 |
| `--text-lg` | 18 | 列表标题 |
| `--text-xl` | 20 / 1.25 | H3、卡片标题 |
| `--text-2xl` | 24 / 1.5 | H2、列表页标题 |
| `--text-3xl` | 30 | H1（文章页桌面） |
| `--text-4xl` | 36 | Hero 标题 |
| `--text-5xl` | 48 | 404/极少数 |

中文标题 `letter-spacing: -0.01em`（纯中文 0）；标题行高 1.3；拉丁标题 1.2。

### 3.3 字重

`400` 正文 / `500` 次强调（UI）/ `600` 强调·H3·H4 / `700` H1·H2 / `450` 中文正文微调（可选）。
Inter 使用 variable font（wdth/wght 可变轴备用）。

---

## 4. 布局与间距

### 4.1 宽度体系（决策 D8）

| Token | 值 | 用途 |
|---|---|---|
| `--container-page` | 1200px | 页面主容器（Header/列表/首页区） |
| `--width-prose` | 44rem（704px） | 文章正文 |
| `--width-toc` | 232px | 桌面 TOC 右栏 |
| `--width-wide-media` | 60rem | wide 图片破格宽 |
| `--gutter-toc` | 48px | 正文与 TOC 间距 |

- 桌面文章页 grid：`1fr min(44rem, 100%) 232px` 于 1200px 容器内居中；
  <1280px 隐藏 TOC 栏
- 移动端正文 padding：20px（≥375px）；24px（≥768px）

### 4.2 间距体系（4px 网格）

`--space-1..12` = 4/8/12/16/20/24/32/40/48/64/80/96px
关键节奏：区块间距（首页 Section 间）`--space-16`（64px）+ 顶部 Section Label；
卡片内边距 `--space-5`；正文段距 1em。

---

## 5. 色彩系统（决策见 D5/D6）

### 5.1 Light（纸感：极浅暖灰纸 + 墨黑）

```css
--background:        oklch(0.982 0.003 95);   /* 暖白纸 */
--surface:           oklch(1.000 0 0);         /* 卡片/代码块底 */
--surface-elevated:  oklch(1.000 0 0);         /* Modal/浮层（靠阴影区分）*/
--foreground:        oklch(0.215 0.008 95);   /* 墨黑 */
--text-secondary:    oklch(0.460 0.008 95);   /* Reader Polish v1.0 提档 */
--muted:             oklch(0.955 0.004 95);    /* 弱底色 */
--muted-foreground:  oklch(0.480 0.012 95);   /* Reader Polish v1.0 提档（surface 6.5:1）*/
--border:            oklch(0.906 0.005 95);
--border-strong:     oklch(0.840 0.006 95);
--accent:            oklch(0.530 0.155 254);   /* Scope Blue（链接 5.2:1）*/
--accent-hover:      oklch(0.470 0.155 254);
--accent-subtle:     oklch(0.955 0.022 254);   /* 淡蓝底（选中/hover 行）*/
--code-bg:           oklch(0.968 0.003 95);
--selection:         oklch(0.900 0.045 254);
--success: oklch(0.62 0.14 150); --warning: oklch(0.72 0.14 75);
--danger:  oklch(0.58 0.19 25);  --info: var(--accent);
```

### 5.2 Dark（专业编辑器：深蓝灰，非纯黑非霓虹）

```css
--background:        oklch(0.168 0.008 255);   /* 深蓝灰 #17191e 近似 */
--surface:           oklch(0.205 0.009 255);   /* 代码块/卡片 */
--surface-elevated:  oklch(0.230 0.010 255);
--foreground:        oklch(0.930 0.004 95);
--text-secondary:    oklch(0.760 0.010 95);   /* Reader Polish v1.0 提档 */
--muted:             oklch(0.235 0.009 255);
--muted-foreground:  oklch(0.720 0.012 95);   /* Reader Polish v1.0 提档（surface 7.2:1）*/
--border:            oklch(0.330 0.010 255);  /* Reader Polish v1.0 提档（卡片边界可辨）*/
--border-strong:     oklch(0.380 0.012 255);
--accent:            oklch(0.700 0.135 250);   /* 提亮的蓝，暗底可读 */
--accent-hover:      oklch(0.760 0.120 250);
--accent-subtle:     oklch(0.260 0.045 252);
--code-bg:           oklch(0.195 0.009 255);
--selection:         oklch(0.340 0.070 252);
```

### 5.3 对比度要求

- 正文 `foreground/background` ≥ 7:1（AAA）；secondary ≥ 4.5:1
- accent 作为文字时在两种主题下均 ≥ 4.5:1（暗色提亮即为此）
- 代码高亮主题（Shiki css-variables）逐主题校验 ≥ 4.5:1
- **禁止用 opacity / color-mix 透明度模拟灰色文字**（Reader Polish v1.0 起：
  实测 60–75% 透明度会把 6:1 的 token 拉到 ≈3:1 以下；辅助文字一律走
  `--text-secondary` / `--muted-foreground`，计算器见 `scripts/contrast-audit.mjs`）

---

## 6. 圆角

| Token | 值 | 用于 |
|---|---|---|
| `--radius-xs` | 4px | 内联代码、kbd、小标签 |
| `--radius-sm` | 6px | 按钮、输入框、Tag 胶囊 |
| `--radius-md` | 8px | 代码块、下拉、列表 hover 底 |
| `--radius-lg` | 12px | 卡片、Callout |
| `--radius-xl` | 16px | Modal、Command Palette |
| 圆形 | 50% | 头像、图标按钮 |

克制原则：全站主视觉矩形为主（编辑感），圆角只用于「浮起」的元素。

---

## 7. 阴影（3 档，仅浮层）

| Token | 值 | 用于 |
|---|---|---|
| `--shadow-sm` | `0 1px 2px rgb(0 0 0 / .05)` | 卡片 hover 微浮（浅色） |
| `--shadow-md` | `0 4px 16px -4px rgb(0 0 0 / .12)` | Dropdown、Sticky 栏 |
| `--shadow-lg` | `0 16px 48px -12px rgb(0 0 0 / .22)` | Modal、Command Palette |

暗色阴影加深并配合 surface 提亮；**文章正文区禁止阴影**。

---

## 8. 主题机制（决策 D10）

- `next-themes`，`attribute="class"`，三态 Light / Dark / System，localStorage 持久化
- 根 `<html suppressHydrationWarning>` + 内联防 FOUC 脚本（next-themes 自带）
- Token 全部定义于 `:root` 与 `.dark`；Tailwind v4 `@theme inline` 桥接（组件用语义类：`bg-background text-foreground`）
- 图片/代码/Mermaid 全部跟随主题联动（见 READING_EXPERIENCE.md）

---

## 9. 动效（Motion）

### 9.1 时长与缓动

| Token | 值 | 用于 |
|---|---|---|
| `--duration-fast` | 120ms | hover、按键反馈 |
| `--duration-normal` | 200ms | 下拉、Toast、主题切换 |
| `--duration-slow` | 320ms | Modal、Palette、Drawer |
| `--ease-out` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | 默认出场 |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | 位移/缩放 |

### 9.2 规范

- 页面切换：无全页转场动画（快即体验），仅内容 `opacity 0→1`（120ms）
- Command Palette/Modal：scale 0.98→1 + fade（320ms，`--ease-out`）
- 主题切换：颜色 200ms 过渡，无闪变
- Hover 仅允许：色变/边框/下划线/1px 位移（≤ 2px）；禁止旋转缩放乱飞
- `prefers-reduced-motion: reduce` → 全部动画/过渡归零（Progress 条改纯色）

---

## 10. 组件规范速览（详细交互见 UI_SPECIFICATION.md）

| 组件 | 要点 |
|---|---|
| Button | 高度 32/36/40（sm/md/lg）；primary=accent 实底白字；ghost 用于图标钮 |
| Input | 36px 高，focus ring 2px accent-subtle + border accent |
| Badge/Tag | mono xs，胶囊，border 1px，hover 填充 accent-subtle |
| Card | Featured 卡片：surface 底 + 1px border + lg 圆角；**无边框阴影卡片泛滥** |
| Callout | lg 圆角 + 左 3px 色条 + 淡色底（五档） |
| CodeBlock | md 圆角 + 顶栏（语言·文件名 | wrap·copy）+ 行号列 |
| Dialog/Sheet | xl 圆角 + shadow-lg + 遮罩 `rgb(0 0 0/.5)`；Sheet 用于移动 TOC/菜单 |
| Command Palette | 居中 640px，xl 圆角，分组结果，kbd 提示 |
| Table of Contents | 232px，两级缩进，2px accent 指示线 |
| Empty State | 居中 mono 图形 + 一句话 + 动作按钮 |

---

## 11. Token 命名契约（globals.css 实现映射）

```
色彩：--background --foreground --surface --surface-elevated --muted
      --muted-foreground --text-secondary --border --border-strong
      --accent --accent-hover --accent-subtle --code-bg --selection
      --success --warning --danger --info
圆角：--radius-xs/sm/md/lg/xl
阴影：--shadow-sm/md/lg
动效：--duration-fast/normal/slow --ease-out --ease-in-out
布局：--container-page --width-prose --width-toc --gutter-toc --width-wide-media
字号：--text-xs…--text-5xl --text-prose
间距：--space-1…12（Tailwind spacing 兼容）
字体：--font-sans --font-mono
```

shadcn 语义变量（--primary/--card/--popover…）由上述 token 别名映射，
保证 shadcn 组件零改造接入但视觉受控于 DS-DS。
