import { ImageResponse } from "next/og";

import { zhCN } from "@/lib/i18n/dictionaries";

export const alt = "DigitalScope Blog";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** 品牌卡（拉丁字符 + § 母题，satori 默认字体不含 CJK，故不放中文标题） */
export default function OpenGraphImage() {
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
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 14,
              height: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid #5b8cff",
              borderRadius: 999,
            }}
          />
          <div style={{ fontSize: 26, letterSpacing: 6, color: "#9aa0ab" }}>
            DIGITALSCOPE BLOG
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.15 }}>
            Engineering · Software
          </div>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.15 }}>
            AI · Notes
          </div>
          <div style={{ fontSize: 28, color: "#9aa0ab", marginTop: 8 }}>
            {zhCN.site.ogTagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #2f333c",
            paddingTop: 28,
            fontSize: 22,
            color: "#9aa0ab",
          }}
        >
          <div>§ DigitalScope Blog</div>
          <div>Engineering · Software · AI · Notes</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
