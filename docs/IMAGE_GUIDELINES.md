# 文章图片与视觉资产规范（Phase 6.3.7）

> 本规范为**内容生产约定**：当前内容零图片，本文先立规矩再入资产——
> 不制造占位假图。作者（本仓 + Admin Writing Studio）发文时执行。

## 1. 尺寸与格式

| 场景 | 宽度（2x 供给） | 显示宽度 | 格式优先级 |
| --- | --- | --- | --- |
| 正文插图（默认） | 1664px（=2×832） | ≤832px（正文栏） | AVIF > WebP > PNG |
| wide（`title="wide"`） | 1920px | 视口 90% | 同上 |
| full（`title="full"`） | 2400px | 视口 100% | 同上 |
| 架构图/图表导出 | SVG 优先（矢量缩放） | — | SVG |

- 高度不设上限；单图 **≤ 400KB**（AVIF/WebP 下通常远小于此）。
- 截图先降采样到目标显示宽度的 2x，再压缩（工具不限，avifenc/cwebp/在线均可）。

## 2. 命名与存放

```
public/images/posts/<post-slug>/fig01-<short-desc>.avif
public/images/posts/<post-slug>/fig02-<short-desc>.webp
```

- 一图一文件，图号 `figNN` 按出现顺序；`short-desc` 用 kebab-case 英文。
- 系列/页面级资产（非单篇）：`public/images/<scope>/...`。
- 禁止外链图床（长期归属原则：图片与文字同仓同部署）。

## 3. Markdown 写法与加载策略

渲染管线（rehypeImages）已自动处理：

```markdown
![架构总览](/images/posts/server-from-scratch-03/fig01-https-flow.avif "请求从浏览器到上游的完整链路")
![逐模块火焰图](/images/posts/xxx/fig02-flame.avif "wide")
```

- `loading="lazy"` + `decoding="async"` 自动注入（无需手写）；
- `title` 有值 → 自动生成 `<figure><figcaption>`（图注 = SEO 可读文本）；
- `title="wide" / "full"` → 突破正文栏宽（不生成图注）；
- 正文首屏图（前 1 张）如为 LCP 元素，可在渲染管线后续版本切换
  `fetchpriority="high"`（当前零图片，暂无需要）。

## 4. alt 与 SEO 约束

- **alt 必填**：描述图片内容本身（读屏可懂），不复述标题；
- **title（图注）写信息增量**：解释图中数据的含义，而非「图 1」；
- 装饰性图（纯视觉）alt 留空字符串 `""` 且不给 title；
- 图片路径必须站内相对路径（`/images/...`），管线对外链图片不注入懒载。

## 5. next/image 与管线的关系

- **Markdown 内图片**：经 unified 管线输出原生 `<img>`（懒载/图注/宽度档
  由管线统一处理）。不在此处替换 next/image——rehype 层无法产出 React
  组件，且 SSG 静态 HTML 的 `<img>` + 构建期压缩已满足性能要求。
- **React 组件内图片**（作者头像 / 未来 About 配图等）：一律使用
  `next/image`（自动 AVIF/WebP 响应式 + 懒载）。
- 未来 Admin 媒体库（api 仓 media.routes，图片哈希键）上线后：
  管线追加「媒体键 → URL」的改写步骤即可，本文尺寸/alt 约定不变。

## 6. 首批资产建议（内容计划，非本阶段交付）

- `server-from-scratch` 系列：每章 1 张终态架构图（SVG，Mermaid 导出后清理）；
- `llm-eval-basics`：评测漏斗示意图 1 张；
- 首页/精选页头图：暂不需要（保持文字为主的工程气质）。
