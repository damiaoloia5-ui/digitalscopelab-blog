# DigitalScope Blog 2.0 — RESPONSIVE DESIGN

> Phase 0.1 修订：**当前项目只验收公开页面响应式**。
> Studio Editor / Media Library / Inspector 等适配规范保留为
> **Future Unified Admin Requirement**（计入 Deferred，不计入当前验收）。

---

## 1. 原则

- **移动端从第一天设计**（不是最后适配）：每个关键页面先画 <768px 再画桌面
- 断点服务于内容行为变化，而非机械等分
- 危险区专项：代码、表格、TOC、搜索、编辑器（见 §3）

## 2. 断点体系（Tailwind 默认对齐）

| 断点 | 宽度 | 布局特征 |
|---|---|---|
| `xs` | <400px | 小屏手机：正文 padding 20px、代码 13px、表格横滑 |
| `sm` | ≥640px | 大手机/小平板：正文 padding 24px |
| `md` | ≥768px | 平板竖屏：首页 Featured 2 列、Header 导航仍折叠 |
| `lg` | ≥1024px | 平板横屏/小笔电：Header 全导航；Series 页侧栏出现 |
| `xl` | ≥1280px | 笔电：文章页右 TOC 出现（44rem 正文 + 232px TOC） |
| `2xl` | ≥1536px | 宽屏：容器仍 1200px 上限（阅读宽度不无限拉伸） |

关键阈值：**1280px = TOC 栏出现**；**768px = Header 导航折叠线**。

## 3. 危险区适配矩阵

| 区域 | <768px | 768–1279px | ≥1280px |
|---|---|---|---|
| Header | 汉堡 Drawer + ⌘K 图标 + 主题 | 同左 | 全导航 + ⌘K 按钮 + 主题 + GitHub |
| TOC | Header 下折叠块 + 浮动「☰ 大纲」BottomSheet | 同左（或 md 起 sticky 顶部条，P2 评估） | 右侧 sticky 同步滚动 |
| 代码块 | 13px / 横滑 / 顶栏只留 lang+copy / wrap 按钮保留 | 14px 横滑 | 14px 横滑 + wrap 切换 |
| 表格 | 容器横滑 + 右缘渐隐指示 | 同左 | 常规（超宽仍容器滚动） |
| Featured 卡 | 1 列 | 2 列 | 2 列（首页 1200px 容器内） |
| 文章 H1 | --text-2xl | --text-3xl | --text-3xl |
| Series 导航 | 上下章纵向堆叠 | 同左 | 左右双卡 |
| 搜索 Palette | 全宽 Sheet（底部升起） | 居中 560px | 居中 640px |
| 编辑器（Deferred） | 单栏 Focus 默认 + 底部模式切换 tab；Inspector 变底部 Sheet | Split 可用（5:5） | Split + 右 Inspector —— Unified Admin |
| Media 库（Deferred） | 2 列网格 | 3–4 列 | 5–6 列 —— Unified Admin |
| 归档 | 年月折叠默认展开当年 | 同左 | 同左 + 右侧年导航（P1） |

## 4. 移动端全局规范

- 正文 padding：20px（<400px 也不小于 16px）
- 触控目标 ≥ 44×44px（列表行整行可点；图标钮 40px 热区+视觉 32px）
- 禁止页面级横向滚动（`overflow-x: hidden` 于 body 兜底 + 每个宽元素自查）
- 图片 `sizes` 属性按断点声明，移动端下发 ≤750px 宽档
- 底部浮动元素（大纲按钮）避开 iOS 安全区（`env(safe-area-inset-bottom)`）
- 滚动性能：TOC 同步用 raf 节流；无 scroll 事件内的同步布局读写

## 5. 响应式验收

1. 375px / 768px / 1280px / 1536px 四档人工走查全部**公开**关键页
2. 任意页面 body 无横向滚动（含 10k 字 + 30 代码块 + 宽表压力文章）
3. 375px 下：代码可读可滑、表格完整、TOC 双入口可用、搜索与阅读全流程可用
4. 真机抽测：iOS Safari / Android Chrome（触摸滚动 60fps）
5. （Deferred：编辑器 / 媒体库 / Inspector 移动端规格 → Unified Admin 验收）
