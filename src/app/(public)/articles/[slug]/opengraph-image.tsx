import { ImageResponse } from "next/og";
import { getContentRepository } from "@/lib/content-repository";

export const alt = "文章分享卡";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

interface Props {
  params: Promise<{ slug: string }>;
}

/** 文章分享卡：分类/日期/时长（拉丁与数字，satori 默认字体无 CJK） */
export default async function OpenGraphImage({ params }: Props) {
  const { slug } = await params;
  const post = await getContentRepository().getPostBySlug(slug);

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
          <div style={{ color: "#5b8cff" }}>{post?.category.name.toUpperCase()}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 30, color: "#5b8cff" }}>
            {post?.series ? `SERIES ${post.series.order}/${post.series.total}` : "ARTICLE"}
          </div>
          <div style={{ fontSize: 22, color: "#9aa0ab", letterSpacing: 2 }}>
            {post?.date} · {post?.readingMinutes} MIN READ · {post?.tags.map((t) => `#${t.name}`).join(" ")}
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
    { ...size }
  );
}
