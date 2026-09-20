---
title: "Devlog #06 · Canvas 性能优化：脏矩形重绘"
slug: devlog-006-dirty-rect
kind: devlog
description: 把全量重绘换成脏矩形，大文档帧率从 24fps 提到 58fps。
date: 2026-08-25
category: Frontend
tags: [canvas, performance]
project: digitalscope-diagram
version: v0.6.0
milestone: 渲染引擎
---

## 做了什么

拖动单个节点时，不再清空整个画布重绘，而是只重绘受影响的脏矩形区域：

```ts title="dirty-rect.ts" {4}
function invalidate(node: Node) {
  dirty.union(node.bounds.inflate(PADDING))
  frame.request()          // 合并到下一帧统一处理
}
```

## 效果

| 文档规模 | 优化前 | 优化后 |
|---|---|---|
| 200 节点 | 60fps | 60fps |
| 2000 节点 | 24fps | 58fps |
| 5000 节点 | 9fps | 41fps |

:::note
脏区合并策略用简单的并集矩形——覆盖率损失一点，
但实现只有 40 行，比四叉树方案好维护得多。
:::
