# DigitalScope Blog 2.0 — TESTING

---

## 1. 分层策略（金字塔，按 ROI 排序）

| 层 | 工具 | 覆盖对象 | 时机 |
|---|---|---|---|
| Unit | Vitest | `lib/content` 渲染管线（★最高价值）、slug/阅读时长、搜索排序、工具函数 | 每次 commit |
| Component | Vitest + Testing Library | TOC 高亮逻辑、CodeBlock 复制/wrap、Callout、Palette 键盘 | 关键组件 |
| Integration | Vitest + Prisma（测试库） | repo 层查询、发布状态机、Series 排序、导入导出 | Phase 3 起 |
| E2E | Playwright | 双核心流程（§3） | 每阶段验收 + CI 夜间 |
| A11y | axe-core（嵌入 Playwright） | 关键页面 | E2E 随行 |
| Visual | Playwright screenshot | 文章页/首页/编辑器（Light+Dark 双主题） | 阶段验收 |
| Perf | Lighthouse CI | 首页/文章页 | 发布前 + 周期 |

## 2. 渲染管线测试集（★ 重点，纯函数好测）

- Markdown 扩展语法全矩阵：callout 五档 / 代码 meta（title/行高亮/行号）/
  图片档位 / 脚注 / 任务列表 / 表格 / Mermaid 围栏 / 数学 / 中文标题锚点
- 安全用例集（SECURITY §10.1）作为管线快照测试
- 快照：标准样文 `tests/fixtures/sample-long.md` 渲染 HTML 快照 diff

## 3. E2E 关键场景（Playwright）

```
写作流程：
 E1 登录 → Studio 首页 ≤2s 可见 Continue Writing
 E2 New Post → 输入标题/正文 → 自动保存（刷新后无损）
 E3 粘贴图片 → 插入引用 → 预览可见
 E4 Preview 模式与公开页 DOM 结构一致（关键组件存在性）
 E5 Publish（含 SEO 检查拦截缺 description 场景）→ 游客可见
 E6 定时发布：mock 时间 → SCHEDULED → 到时 PUBLISHED

阅读流程：
 E7 游客首页 → 列表 → 文章 → TOC 点击滚动 + 高亮
 E8 ⌘K → 搜索 → Enter 打开文章
 E9 文章代码块复制（剪贴板断言）+ 移动视口（375px）无横向滚动
 E10 Series 页 → 章节顺序 → 上一篇/下一篇
 E11 Dark 切换 → 持久化 → 代码主题联动
 E12 归档按年月浏览 / 标签页过滤

回归：
 E13 404 页 / 空状态 / RSS 输出 / sitemap 覆盖
```

## 4. 测试数据

- seed 脚本：3 系列（不同进度）/ 30 篇文章（各状态）/ 压力长文
  （10k 字+30 代码块，`tests/fixtures/sample-long.md`）/ 标签分类若干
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
3. E2E E1–E13 全部通过并纳入 CI
4. Visual 回归双主题基线建立
