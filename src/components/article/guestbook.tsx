"use client";

import { useCallback, useRef, useState } from "react";

/**
 * 留言板组件（BLOG-INTERACTIVITY）：全站级公开留言。
 * 与文章评论共用审核制（PENDING→APPROVED）+ 匿名 + 限流。
 */

interface GuestbookEntry {
  id: string;
  authorName: string;
  content: string;
  isAdminReply: boolean;
  createdAt: string;
}

interface GuestbookProps {
  initialEntries: GuestbookEntry[];
  initialTotal: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
const PAGE_SIZE = 20;

export function Guestbook({ initialEntries, initialTotal }: GuestbookProps) {
  const [entries, setEntries] = useState<GuestbookEntry[]>(initialEntries);
  const [total] = useState(initialTotal);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState({
    authorName: "",
    authorEmail: "",
    content: "",
  });
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current !== null) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 5000);
  }, []);

  async function handleSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const body: Record<string, string> = {
        authorName: form.authorName.trim(),
        content: form.content.trim(),
      };
      if (form.authorEmail.trim().length > 0)
        body.authorEmail = form.authorEmail.trim();

      const res = await fetch(`${API_BASE}/blog/guestbook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { message?: string };
        error?: { message?: string };
      };
      if (res.ok && json.success) {
        showNotice(json.data?.message ?? "留言已提交，审核通过后将展示");
        setForm((prev) => ({ ...prev, content: "" }));
      } else {
        showNotice(json.error?.message ?? "提交失败");
      }
    } catch {
      showNotice("网络错误");
    } finally {
      setSubmitting(false);
    }
  }

  async function loadMore(): Promise<void> {
    const res = await fetch(
      `${API_BASE}/blog/guestbook?page=${Math.floor(entries.length / PAGE_SIZE) + 1}&pageSize=${PAGE_SIZE}`,
    );
    const json = (await res.json()) as { data?: { items?: GuestbookEntry[] } };
    if (json.data?.items !== undefined) {
      setEntries((prev) => [...prev, ...json.data!.items!]);
    }
  }

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  return (
    <div className="guestbook">
      <form className="guestbook__form" onSubmit={(e) => void handleSubmit(e)}>
        <div className="guestbook__fields">
          <input
            className="guestbook__input"
            type="text"
            placeholder="昵称 *"
            maxLength={40}
            value={form.authorName}
            onChange={(e) =>
              setForm((p) => ({ ...p, authorName: e.target.value }))
            }
            required
          />
          <input
            className="guestbook__input"
            type="email"
            placeholder="邮箱（不公开，选填）"
            maxLength={120}
            value={form.authorEmail}
            onChange={(e) =>
              setForm((p) => ({ ...p, authorEmail: e.target.value }))
            }
          />
        </div>
        <textarea
          className="guestbook__textarea"
          placeholder="写点什么…（留言经过审核后展示）"
          maxLength={500}
          rows={3}
          value={form.content}
          onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
          required
        />
        {notice !== null && (
          <p className="guestbook__notice" role="status">
            {notice}
          </p>
        )}
        <button
          type="submit"
          className="guestbook__submit"
          disabled={submitting}
        >
          {submitting ? "提交中…" : "写留言"}
        </button>
      </form>

      {entries.length === 0 ? (
        <p className="guestbook__empty">还没有留言，来坐第一个沙发。</p>
      ) : (
        <>
          <ol className="guestbook__list">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="gentry"
                data-admin={entry.isAdminReply}
              >
                <span className="gentry__avatar" aria-hidden="true">
                  {entry.authorName.slice(0, 1)}
                </span>
                <div className="gentry__body">
                  <div className="gentry__head">
                    <span className="gentry__name">{entry.authorName}</span>
                    {entry.isAdminReply && (
                      <span className="gentry__badge">博主</span>
                    )}
                    <time className="gentry__time">
                      {formatDate(entry.createdAt)}
                    </time>
                  </div>
                  <p className="gentry__content">{entry.content}</p>
                </div>
              </li>
            ))}
          </ol>
          {entries.length < total && (
            <button
              type="button"
              className="guestbook__more"
              onClick={() => void loadMore()}
            >
              加载更多（{entries.length}/{total}）
            </button>
          )}
        </>
      )}
    </div>
  );
}
