# DigitalScope Blog 2.0 — PERFORMANCE

---

## 1. 目标（Core Web Vitals，生产环境 75 分位）

| 指标 | 目标 | 关键手段 |
|---|---|---|
| LCP | < 2.0s（冲刺 2.5s 内垫裕量） | ISR 预渲染、首图 eager+priority、字体 swap |
| INP | < 150ms | 轻交互组件、rAF 节流、无长任务 |
| CLS | < 0.05 | 图片尺寸预留（width/height + aspect-ratio）、代码块高度策略、无注入式布局 |
| TTFB | < 200ms（Nginx 同机） | ISR 缓存命中 + PM2 cluster |
| Lighthouse | Performance ≥ 90（移动）文章页 ≥ 95 | — |

## 2. 渲染与缓存

- 公开页 ISR（ARCHITECTURE §3）：发布动作 `revalidateTag('posts')` 精准失效
- `contentHtml` 落库：命中路径零渲染（ADR-3）
- Nginx：`/media/*` 与 `/_next/static/*` 长缓存 immutable；HTML 不缓存（交给 ISR）
- 搜索 API：内存 LRU（60s）+ 请求防抖 150ms

## 3. 资源策略

| 资源 | 策略 |
|---|---|
| 字体 | next/font 自托管 + `display:swap` + 拉丁子集预载；CJK 系统栈零下载 |
| 图片 | next/image：AVIF/WebP 自动、宽度档位 640/750/1080/1200/2000、`sizes` 按断点、lazy（首屏 eager） |
| JS | RSC 优先：阅读页客户端 JS 预算 **≤ 90KB gzip**（Lightbox/复制/TOC 高亮/主题） |
| 代码高亮 | Shiki SSR 纯 HTML 零运行时；主题变量 CSS 不双份 |
| Mermaid | 动态 import（出现 mermaid 围栏才加载），SSR SVG 方案 Phase 2 实测后定 |
| KaTeX | CSS 按需（含公式才注入），字体子集 |
| Bundle | 路由级 code splitting（Next 默认）+ `bundle-analyzer` 检查每页无越界依赖 |

## 4. 交互性能

- TOC 滚动同步：IntersectionObserver + rAF；禁止 scroll handler 直接改样式
- 长列表（归档）：分页优先
- 动画只用 transform/opacity；`content-visibility: auto` 应用于长文正文区（Phase 2 验证）
- 编辑器性能（CodeMirror 10k+ 行 / 预览节流）：**Deferred — Unified Admin**，不在本仓库预算内

## 5. 预算与门禁（CI）

| 预算 | 限制 |
|---|---|
| 文章页首屏 JS | ≤ 90KB gzip |
| 首页首屏 JS | ≤ 100KB gzip |
| 单图片 | 渲染侧尺寸受控（上传压缩管线属 Deferred：Unified Admin） |
| Lighthouse CI | Performance < 90 / a11y < 95 阻断（公开关键页） |
| ~~编辑器页~~ | ~~≤ 350KB gzip~~ → **Deferred — Unified Admin Requirement** |

## 6. 验收

1. 生产环境 CWV（CrUX/自测 75 分位）达标
2. 压力文章（10k 字+30 代码块+5 图+2 表+3 Mermaid）：LCP<2.5s、CLS<0.05、滚动 60fps
3. 3G Fast 模拟 + 中端安卓（Moto G 级）走查文章页可用性
4. Lighthouse：首页/文章页 Performance≥90、SEO=100、A11y≥95
