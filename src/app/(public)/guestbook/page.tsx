import { Guestbook } from "@/components/article/guestbook";
import { SiteShell } from "@/components/layout/site-shell";

import { loadGuestbook } from "@/features/pages/guestbook-data";

/** 留言板页（BLOG-INTERACTIVITY）：全站级公开留言 */

export const metadata = {
  title: "留言板 · DigitalScope Blog",
  description: "给站点留言——经过审核后公开展示。",
};

export default async function GuestbookPage() {
  const { items, total } = await loadGuestbook();
  return (
    <SiteShell locale="zh-CN">
      <div className="guestbook-page">
        <header className="guestbook-page__head">
          <h1 className="guestbook-page__title">留言板</h1>
          <p className="guestbook-page__desc">
            想说什么就写下来 · 留言经过审核后展示 · 邮箱不会公开
          </p>
        </header>
        <Guestbook initialEntries={items} initialTotal={total} />
      </div>
    </SiteShell>
  );
}
