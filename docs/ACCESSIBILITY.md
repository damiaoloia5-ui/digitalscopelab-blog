# DigitalScope Blog 2.0 — ACCESSIBILITY

> Phase 0.1 修订：本规范当前范围 = **公开阅读端**。
> Studio / Editor 相关条目标记 **Deferred**，作为 Future Unified Admin
> Blog Module Requirements 保留（不删除设计）。

---

## 1. 目标

- 对标 WCAG 2.1 AA（正文对比度冲刺 AAA 7:1）
- 键盘用户可完成全流程：导航 → 搜索 → 阅读 → 章节跳转
- 读屏用户可获得等价信息（技术文章的代码/表格/图示有文本替代）

---

## 2. 键盘

| 场景 | 支持 |
|---|---|
| 全局 | Tab 顺序=视觉顺序；可见 focus ring（2px accent，offset 2px），永不 `outline: none` 裸删 |
| Skip Link | 首个 Tab 焦点：「跳到正文」（仅 focus 时可见） |
| Command Palette | ⌘K/Ctrl K 开；↑↓ 移动；Enter 确认；Esc 关闭；Tab 不逃离（focus trap） |
| Modal/Sheet | 打开聚焦首个可交互元素；Esc 关闭；关闭后焦点返还触发元素 |
| 文章 | J/K 或方向键滚动；Heading Anchor Enter 可达（真实 `<a>`） |
| 编辑器（Deferred） | CodeMirror 原生键盘；工具栏按钮均带 aria-label 与快捷键 —— Unified Admin 实现 |
| 下拉/菜单 | 方向键 + Esc 语义（Radix 提供） |

## 3. 读屏（ARIA / 语义）

- 语义地标：`header/nav/main/article/aside(TOC)/footer`；每个页面唯一 `h1`
- TOC：`nav aria-label="本文目录"`；当前章节 `aria-current="location"`
- 图标按钮全部 `aria-label`（主题切换/搜索/复制/GitHub…）
- 复制按钮：状态用 `aria-live="polite"` 播报「已复制」
- 保存状态胶囊：`role="status"`（Saved/Saving 播报）
- Callout：`role="note|tip|important"` 语义映射（caution/warning 用 note+文本）
- 表格：`<caption>`（caption 文本）+ `<th scope>`
- 代码块：`<figure role="figure" aria-label="代码：bash, deploy.sh">`；代码文本天然可读
- 表单（Deferred）：label 关联 + 错误 `aria-describedby` + `aria-invalid` —— 随 Unified Admin 表单实现
- 分页/面包屑：`nav aria-label` + `aria-current="page"`

## 4. 对比度

- Token 体系已保证（DESIGN_SYSTEM §5.3）：正文 ≥7:1、secondary ≥4.5:1、
  accent 文字 ≥4.5:1（双主题）；Shiki 双主题逐色校验 ≥4.5:1
- 禁用态：至少 3:1 且视觉可辨（灰 + no-opacity 方案）
- Focus ring 与背景 ≥ 3:1

## 5. 动效与感知

- `prefers-reduced-motion: reduce`：全局关闭过渡/动画（Progress 条、Palette 缩放、
  滚动平滑），见 DESIGN_SYSTEM §9
- 无自动播放、无闪烁 > 3Hz 内容、无纯动效传达的信息

## 6. 图片与替代文本

- 所有内容图 alt 必填（发布检查黄牌）；装饰图 `alt=""`
- Caption 不重复 alt（caption 补充语境）
- Lightbox：`role="dialog"` + Esc 关闭 + 左右按钮 aria-label

## 7. 字体与缩放

- 全部 rem 布局；浏览器 200% 缩放无横向滚动（代码块内部滚动除外）
- 200% 缩放下管理端可用（Deferred：Unified Admin，Inspector 可收起）
- 不用 `<small>` 滥用；mono 元数据 ≥12px

## 8. 验收

1. 零工具键盘走查：首页→列表→文章→TOC 跳转→复制代码→返回，全程无鼠标
2. axe-core（CI）：error=0（warning 评估记录）
3. Lighthouse Accessibility ≥ 95（文章页/首页等公开页）
4. NVDA/VoiceOver 抽查：文章页标题层级/代码块/Callout/TOC 播报正确
5. 200% 缩放 + reduced-motion 模拟无破坏
