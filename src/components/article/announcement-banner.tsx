"use client";

import { useEffect, useState } from "react";

/**
 * 公告横幅（BLOG-INTERACTIVITY）：
 * 单条活跃公告 + 时间范围 + 可关闭（localStorage 记忆已关闭的公告 id）。
 * 设计汲取：UserGuiding/Userpilot 最佳实践——一句话/移动优先/不过度打扰。
 */

interface Announcement {
  id: string;
  title: string;
  content: string;
  level: "INFO" | "WARN" | "UPDATE";
  endsAt: string | null;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
const DISMISS_KEY = "dsl-blog-announcement-dismissed";

export function AnnouncementBanner() {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const dismissedIds: string[] = JSON.parse(
      localStorage.getItem(DISMISS_KEY) ?? "[]",
    );
    fetch(`${API_BASE}/blog/announcements/active`)
      .then((res) => res.json())
      .then((json: { data?: Announcement | null }) => {
        const data = json.data;
        if (data !== null && data !== undefined) {
          setAnnouncement(data);
          setDismissed(dismissedIds.includes(data.id));
        }
      })
      .catch(() => {
        /* API 不可达时不展示公告（非关键功能） */
      });
  }, []);

  function dismiss(): void {
    if (announcement === null) return;
    const existing: string[] = JSON.parse(
      localStorage.getItem(DISMISS_KEY) ?? "[]",
    );
    existing.push(announcement.id);
    localStorage.setItem(DISMISS_KEY, JSON.stringify(existing.slice(-10)));
    setDismissed(true);
  }

  if (announcement === null || dismissed) return null;

  return (
    <aside className="announce" data-level={announcement.level} role="status">
      <div className="announce__body">
        <span className="announce__title">{announcement.title}</span>
        <span className="announce__content">{announcement.content}</span>
      </div>
      <button
        type="button"
        className="announce__close"
        aria-label="关闭公告"
        onClick={dismiss}
      >
        ✕
      </button>
    </aside>
  );
}
