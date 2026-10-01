"use client";

import { useCallback, useMemo, useRef, useState } from "react";

/**
 * 文章评论区（BLOG-INTERACTIVITY）：
 * - 两级嵌套（顶级+缩进回复）；博主回复带徽标
 * - 匿名评论（昵称+邮箱）；提交后进入审核队列（PENDING → 展示需管理员批准）
 * - 本地状态乐观提示；不依赖登录态
 */

interface CommentItem {
  id: string;
  authorName: string;
  content: string;
  isAdminReply: boolean;
  createdAt: string;
  replies: CommentItem[];
}

interface CommentSectionProps {
  slug: string;
  initialComments: CommentItem[];
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

export function CommentSection({ slug, initialComments }: CommentSectionProps) {
  const [comments] = useState<CommentItem[]>(initialComments);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState({
    authorName: "",
    authorEmail: "",
    content: "",
  });
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const total = useMemo(() => {
    return comments.reduce((sum, c) => sum + 1 + c.replies.length, 0);
  }, [comments]);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current !== null) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 5000);
  }, []);

  async function handleSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    if (submitting) return;
    if (
      form.authorName.trim().length === 0 ||
      form.content.trim().length === 0
    ) {
      showNotice("请填写昵称和评论内容");
      return;
    }
    setSubmitting(true);
    try {
      const body: Record<string, string> = {
        authorName: form.authorName.trim(),
        content: form.content.trim(),
      };
      if (form.authorEmail.trim().length > 0)
        body.authorEmail = form.authorEmail.trim();
      if (replyTo !== null) body.parentCommentId = replyTo;

      const res = await fetch(`${API_BASE}/blog/posts/${slug}/comments`, {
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
        showNotice(json.data?.message ?? "评论已提交，审核通过后将展示");
        setForm((prev) => ({ ...prev, content: "" }));
        setReplyTo(null);
      } else {
        showNotice(json.error?.message ?? "提交失败，请稍后重试");
      }
    } catch {
      showNotice("网络错误，请稍后重试");
    } finally {
      setSubmitting(false);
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
    <section className="comments" aria-label="评论区">
      <h2 className="comments__title">
        评论{" "}
        <span className="comments__count">{total > 0 ? `(${total})` : ""}</span>
      </h2>

      {comments.length === 0 ? (
        <p className="comments__empty">还没有评论，来说点什么吧。</p>
      ) : (
        <ol className="comments__list">
          {comments.map((comment) => (
            <li key={comment.id} className="comments__item">
              <CommentBubble
                comment={comment}
                onReply={setReplyTo}
                formatDate={formatDate}
              />
              {comment.replies.length > 0 && (
                <ul className="comments__replies">
                  {comment.replies.map((reply) => (
                    <li key={reply.id}>
                      <CommentBubble
                        comment={reply}
                        onReply={setReplyTo}
                        formatDate={formatDate}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}

      <form className="comments__form" onSubmit={(e) => void handleSubmit(e)}>
        {replyTo !== null && (
          <div className="comments__replying">
            回复中 ·{" "}
            <button
              type="button"
              className="comments__cancel-reply"
              onClick={() => setReplyTo(null)}
            >
              取消
            </button>
          </div>
        )}
        <div className="comments__fields">
          <input
            className="comments__input comments__input--name"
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
            className="comments__input comments__input--email"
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
          className="comments__textarea"
          placeholder={replyTo !== null ? "写下你的回复…" : "写下你的评论…"}
          maxLength={500}
          rows={3}
          value={form.content}
          onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
          required
        />
        {notice !== null && (
          <p className="comments__notice" role="status">
            {notice}
          </p>
        )}
        <button
          type="submit"
          className="comments__submit"
          disabled={submitting}
        >
          {submitting ? "提交中…" : "提交评论"}
        </button>
        <p className="comments__hint">
          评论经过审核后展示 · 支持 Markdown 无 · 邮箱不会公开
        </p>
      </form>
    </section>
  );
}

function CommentBubble({
  comment,
  onReply,
  formatDate,
}: {
  comment: CommentItem;
  onReply: (id: string) => void;
  formatDate: (iso: string) => string;
}) {
  return (
    <div className="cbubble" data-admin={comment.isAdminReply}>
      <span className="cbubble__avatar" aria-hidden="true">
        {comment.authorName.slice(0, 1)}
      </span>
      <div className="cbubble__body">
        <div className="cbubble__head">
          <span className="cbubble__name">{comment.authorName}</span>
          {comment.isAdminReply && <span className="cbubble__badge">博主</span>}
          <time className="cbubble__time">{formatDate(comment.createdAt)}</time>
        </div>
        <p className="cbubble__content">{comment.content}</p>
        {!comment.isAdminReply && (
          <button
            type="button"
            className="cbubble__reply"
            onClick={() => onReply(comment.id)}
          >
            回复
          </button>
        )}
      </div>
    </div>
  );
}
