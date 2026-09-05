# DigitalScope Blog 2.0 — TESTING

> Phase 0.1 修订：当前项目测试范围 = **Blog Public Application（Reader 侧）**。
> 写作流程（Studio/Editor/Publish）测试规范保留为 Future Unified Admin
> Blog Module 规格（§7），当前不执行。

---

## 1. 分层策略（金字塔，按 ROI 排序）

| 层 | 工具 | 覆盖对象 | 时机 |
|---|---|---|---|
| Unit | Vitest | `lib/content` 渲染管线（★最高价值）、`lib/content-repository` 查询逻辑、slug/阅读时长、搜索排序、工具函数 | 每次 commit |
| Component | Vitest + Testing Library | TOC 高亮逻辑、CodeBlock 复制/wrap、Callout、Palette 键盘 | 关键组件 |
| Integration | Vitest + Prisma（测试库，只读） | ContentRepository 各 Adapter（fixtures/db）一致性、分页/过滤/归档查询 | Phase 3 起 |
| E2E | Playwright | **Reader Journey**（§3） | 每阶段验收 + CI 夜间 |
| A11y | axe-core（嵌入 Playwright） | 关键公开页面 | E2E 随行 |
| Visual | Playwright screenshot | 文章页/首页（Light+Dark 双主题） | 阶段验收 |
| Perf | Lighthouse CI | 首页/文章页 | 发布前 + 周期 |

## 2. 渲染管线测试集（★ 重点，纯函数好测）

- Markdown 扩展语法全矩阵：callout 五档 / 代码 meta（title/行高亮/行号）/
  图片档位 / 脚注 / 任务列表 / 表格 / Mermaid 围栏 / 数学 / 中文标题锚点
- 安全用例集（SECURITY §9.1）作为管线快照测试
- 快照：标准样文 `tests/fixtures/sample-long.md` 渲染 HTML 快照 diff

## 3. E2E 关键场景（Reader Journey · Playwright）

```
E1 首页 → 理解定位（Hero 文案存在）→ Featured/Latest 可见可点
E2 首页 → 列表页 → 文章 → TOC 点击滚动 + 当前章节高亮
E3 ⌘K → 搜索关键词 → 结果高亮 → Enter 打开文章
E4 文章代码块复制（剪贴板断言）+ 移动视口（375px）无横向滚动
E5 Series 页 → 章节顺序正确 → 文内系列导航 → 上一篇/下一篇
E6 主题切换（Light/Dark）→ 持久化 → 代码主题联动无闪白
E7 归档按年月浏览 / 标签页过滤 / 分类页过滤
E8 404 页（含搜索入口）/ 空状态 / RSS 输出 / sitemap 覆盖
E9 键盘全流程：Tab 到搜索 → 打开 → 选择 → 章节 → 无鼠标完成
```

## 4. 测试数据

- seed 脚本：3 系列（不同进度）/ 30 篇文章/ Devlog / Note / 标签分类若干 /
  压力长文（10k 字+30 代码块，`tests/fixtures/sample-long.md`）
- E2E 跑在独立 DB（`blog_test`），每轮 reset

## 5. CI 门禁（Phase 2 起逐步启用）

```
PR/commit：lint → typecheck → unit → component
阶段验收：+ integration + E2E(chromium) + a11y + visual
发布前：+ Lighthouse CI + E2E(webkit/firefox 抽查)
```

## 6. 验收

1. `npm run lint / typecheck / test / e2e` 一键全绿
2. 渲染管线覆盖率 ≥ 90%（它是内容安全的边界）
3. E2E E1–E9 全部通过并纳入 CI
4. Visual 回归双主题基线建立

## 7. Future Unified Admin Blog Module Test Specification（Deferred）

> 保留为未来统一后台的测试需求，当前不执行、不阻塞 Public Release。

```
A1 登录 Unified Admin → Blog → Writing Studio ≤2s 可见 Continue Writing
A2 New Post → 输入标题/正文 → 自动保存（刷新后无损）
A3 粘贴图片 → 上传 → 插入引用 → 预览可见
A4 Preview 与公开页 DOM 结构一致（同一渲染管线）
A5 Publish（含 SEO 检查拦截缺 description 场景）→ 游客端可见
A6 定时发布：mock 时间 → SCHEDULED → 到时 PUBLISHED
A7 崩溃恢复：杀浏览器进程重开，本地草稿恢复提示出现
A8 Series 拖拽排序后游客端顺序同步
A9 未认证访问 Admin 全部拦截；CSRF/XSS/上传攻击用例通过
```
