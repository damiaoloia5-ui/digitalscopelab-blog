# DigitalScope Blog 2.0 — USER EXPERIENCE

---

## 1. 体验设计总原则

| # | 原则 | 说明 |
|---|---|---|
| 1 | 内容即界面 | 首页/列表页第一屏即呈现真实内容，不用 Giant Hero 遮挡 |
| 2 | 零等待感 | 搜索即时反馈、自动保存静默进行、页面切换快速 |
| 3 | 不迷路 | 永远可感知位置：Breadcrumb、TOC 高亮、Series 进度 |
| 4 | 不打扰 | 阅读页无弹窗、无浮动社交按钮、无自动播放 |
| 5 | 可预期 | 一致的信息架构与交互模式；同样的操作在哪儿都一样 |
| 6 | 尊重偏好 | 记住主题选择；尊重 `prefers-reduced-motion` / `prefers-color-scheme` |
| 7 | 键盘优先 | ⌘K 搜索、`/` 聚焦、Esc 关闭、Tab 顺序合理 |

---

## 2. Future — Author Journey（Deferred：Unified Admin Blog Module）

> Phase 0.1 边界：写作流程仍是本产品最高核心设计成果，但其实现归属未来的
> DigitalScope Unified Administration Center → Blog Module（URL 未定，
> 详见 ADMIN_INTEGRATION.md）。digitalscope-blog 仓库不实现本节。

```
进入 Unified Admin
   → Blog → Writing Studio（具体路径未定）
   │
   ▼
Writing Studio 首页
   ├─ Continue Writing（最近草稿，最多 3 篇，显示更新时间）
   ├─ [+ New Post]（主按钮，永远最显眼）
   ├─ 最近发布 / Series 进度 / 快捷入口
   │
   ▼ 点击 New Post 或草稿
编辑器（默认分屏模式）
   ├─ 写标题 → 写正文（Markdown）
   ├─ 右侧 Inspector：状态/Slug/分类/标签/Series/封面/SEO（可收起）
   ├─ 自动保存进行中（Saving… → Saved）
   ├─ 粘贴图片 → 自动上传 → 插入 Markdown 引用
   ├─ 模式切换：Split ⇄ Focus（⌘.） ⇄ Preview（⌘P）
   │
   ▼ 点击 Publish
Publish Dialog
   ├─ 最终确认：Slug / Description / Category / Tags / Series / Cover
   ├─ SEO 检查（红黄绿提示，可修复）
   ├─ 发布时间：立即 / 定时
   ▼
Published → 可查看真实页面 / 继续维护（Updated At 更新）
```

**写作流程验收点**：从打开后台到敲下第一个字 ≤ 10 秒；
连续写作 1 小时无干扰；任何时刻关掉浏览器不丢超过 5 秒的内容。

---

## 3. Current Product Journey — Reader Journey（digitalscope-blog 实现）

### 3.1 发现路径

```
进入首页
   ├─ Compact Hero（标题 + 定位一句话 + 搜索框）→ 理解博客写什么
   ├─ Featured（精选，视觉更大）→ 优质内容
   ├─ Latest Articles（高密度列表）→ 快速扫视
   ├─ Series / Devlogs / Topics → 体系化入口
   │
   ▼ 任一入口
文章页
   ├─ Header（标题/描述/时间/阅读时长/分类/标签）→ 10 秒决策
   ├─ 正文（TOC 同步滚动）→ 沉浸阅读
   ├─ 文末（Series 导航 / Prev / Next / Related）→ 继续阅读
   ▼
下一篇（循环）
```

### 3.2 搜索路径

```
任意页面按 ⌘K / Ctrl K
   ▼
Command Palette（居中浮层）
   ├─ 输入关键词 → 即时结果（标题/描述/分类高亮）
   ├─ ↑↓ 选择 → Enter 打开
   ├─ Esc 关闭
   └─ 无结果 → 引导到 /search 完整搜索页
```

### 3.3 阅读验收点

- 5000 字文章可一口气读完不疲劳（字号/行高/对比度达标）
- 任何时候知道自己在文章哪个章节（TOC 高亮 + Reading Progress）
- 代码块可复制、可横滑、移动端不出横向溢出
- 读完后 3 秒内能进入下一篇（Prev/Next/Related 可见）

---

## 4. 管理流程（Deferred：Unified Admin Blog Module）

- 分类/标签：在 Inspector 中即时创建与选择；管理页负责合并/重命名
- 媒体：上传（拖拽/粘贴）→ 库（网格 + 搜索 + 引用计数）→ 插入文章
- 归档/恢复：文章可 Archived，前台隐藏、后台保留可恢复

> 以上属于作者侧管理体验，归未来统一后台，当前仓库不实现。

---

## 5. 状态与反馈设计（公开端适用部分）

| 场景 | 反馈 |
|---|---|
| 搜索 | 首字延迟 < 100ms 显示 loading 骨架 |
| 加载失败 | 明确错误态 + 重试按钮，不用空白 |
| 空状态 | 列表无内容时 Empty State + 引导 |

### Deferred（作者侧反馈，随 Unified Admin 实现）

| 场景 | 反馈 |
|---|---|
| 保存 | 顶栏状态胶囊：`Saved` / `Saving…` / `Unsaved changes`（黄点） |
| 发布 | 按钮即时变 Loading → 成功 Toast + 跳转预览 |
| 删除类操作 | 二次确认（Dialog 明确后果），危险操作红色 |
