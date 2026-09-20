import { ImageResponse } from "next/og";

import type { PostDetail } from "@/types/content";

/**
 * 分享卡模板（Phase 6.3.2 抽取）：articles / devlogs / notes 三类内容共用。
 * 约束：satori 默认字体无 CJK 字形——卡片只用拉丁与数字元素
 * （品牌标 / 类型 / 分类 / 日期 / 时长 / 标签），标题不上卡。
 */
export const OG_SIZE = { width: 1200, height: 630 } as const;

const KIND_LABEL: Record<PostDetail["kind"], string> = {
  article: "ARTICLE",
  note: "NOTE",
  devlog: "DEVLOG",
};

export function postOgImage(post: PostDetail | null): ImageResponse {
  const kind = post ? KIND_LABEL[post.kind] : "POST";
  const seriesLabel = post?.series
    ? `SERIES ${post.series.order}/${post.series.total}`
    : kind;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#17191e",
          color: "#ecebe7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24 }}>
          <div style={{ letterSpacing: 4, color: "#9aa0ab" }}>
            § DIGITALSCOPE BLOG
          </div>
          <div style={{ color: "#5b8cff" }}>{post?.category.name.toUpperCase() ?? "NOTES"}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 30, color: "#5b8cff" }}>{seriesLabel}</div>
          {/* satori 约束：多段文本拼为单字符串子节点（div 多子节点必须显式 flex） */}
          <div style={{ fontSize: 22, color: "#9aa0ab", letterSpacing: 2 }}>
            {[
              post?.date,
              post ? `${post.readingMinutes} MIN READ` : undefined,
              post?.tags.map((t) => `#${t.name}`).join(" "),
            ]
              .filter(Boolean)
              .join(" · ")}
          </div>
          <div
            style={{
              marginTop: 12,
              width: 120,
              height: 6,
              background: "#5b8cff",
              borderRadius: 999,
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #2f333c",
            paddingTop: 28,
            fontSize: 22,
            color: "#9aa0ab",
          }}
        >
          <div>by DigitalScope</div>
          <div>blog.digitalscopelab</div>
        </div>
      </div>
    ),
    { ...OG_SIZE },
  );
}
