import { Guestbook } from "@/components/article/guestbook";
import { SiteShell } from "@/components/layout/site-shell";

import { loadGuestbook } from "@/features/pages/guestbook-data";

/** Guestbook (EN) — site-wide public messages */

export const metadata = {
  title: "Guestbook · DigitalScope Blog",
  description: "Leave a message — visible after moderation.",
};

export default async function GuestbookEnPage() {
  const { items, total } = await loadGuestbook();
  return (
    <SiteShell locale="en-US">
      <div className="guestbook-page">
        <header className="guestbook-page__head">
          <h1 className="guestbook-page__title">Guestbook</h1>
          <p className="guestbook-page__desc">
            Say something · messages appear after moderation · your email stays
            private
          </p>
        </header>
        <Guestbook initialEntries={items} initialTotal={total} />
      </div>
    </SiteShell>
  );
}
