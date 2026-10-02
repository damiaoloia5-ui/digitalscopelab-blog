"use client";

import { useEffect, useState } from "react";

/**
 * 平台站点公告横幅（生态级）：
 * 读取平台管理→设置 的「站点公告」（siteNotice，≤200 字），
 * 非空时全站顶部展示；访客可关闭（localStorage 记忆公告文案，
 * 文案变更后重新出现）。API 不可达时静默不展示（非关键功能）。
 */

const DISMISS_KEY = "dsl-platform-notice-dismissed";

export function PlatformNoticeBar() {
  const [notice, setNotice] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetch("/api/blog-proxy/site-config")
      .then((res) => res.json())
      .then((json: { data?: { siteNotice?: string } } | null) => {
        const text = json?.data?.siteNotice?.trim();
        if (text !== undefined && text.length > 0) {
          setNotice(text);
          setDismissed(localStorage.getItem(DISMISS_KEY) === text);
        }
      })
      .catch(() => {
        /* API 不可达时不展示（非关键功能） */
      });
  }, []);

  if (notice === null || dismissed) return null;

  return (
    <div
      role="status"
      className="border-b border-accent/40 text-foreground text-sm"
      style={{ backgroundColor: "var(--accent-subtle)" }}
    >
      <div className="container-page flex items-center gap-3 py-2">
        <span aria-hidden="true">📣</span>
        <p className="flex-1 leading-relaxed">{notice}</p>
        <button
          type="button"
          aria-label="关闭公告"
          className="rounded px-2 py-0.5 text-muted-foreground hover:bg-accent/10"
          onClick={() => {
            localStorage.setItem(DISMISS_KEY, notice);
            setDismissed(true);
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
