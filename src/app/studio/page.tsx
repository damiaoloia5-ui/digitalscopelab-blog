import { Plus } from "lucide-react";
import { SectionLabel } from "@/components/common/section-label";
import { samplePosts, sampleSeries } from "@/lib/sample-content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Studio · DigitalScope Blog" },
  robots: { index: false, follow: false },
};

/**
 * Writing Studio 首页骨架（AUTHORING_EXPERIENCE §2）。
 * Phase 4 接入认证与真实数据；此处为布局与信息层级演示。
 */
export default function StudioPage() {
  const drafts = samplePosts.slice(0, 2);
  const published = [...samplePosts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  return (
    <div className="space-y-12">
      <section>
        <h1 className="text-2xl font-bold tracking-tight">下午好。今天写点什么？</h1>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled
            title="编辑器将在 Phase 4 上线"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground"
          >
            <Plus className="size-4" />
            New Post
          </button>
          {["Note", "Devlog", "Series"].map((kind) => (
            <button
              key={kind}
              type="button"
              disabled
              title="Phase 4 上线"
              className="inline-flex h-9 items-center rounded-md border px-3.5 text-sm text-muted-foreground"
            >
              {kind}
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="continue-writing">
        <SectionLabel>
          <span id="continue-writing" className="sr-only">
            Continue Writing
          </span>
          Continue Writing
        </SectionLabel>
        <ul className="mt-4 space-y-3">
          {drafts.map((draft) => (
            <li
              key={draft.slug}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-surface p-4"
            >
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-medium">
                  <span
                    aria-label="草稿"
                    className="size-1.5 shrink-0 rounded-full bg-warning"
                  />
                  <span className="truncate">{draft.title}</span>
                </p>
                <p className="meta-mono mt-1">
                  Draft · {draft.date} · {draft.readingMinutes} min
                </p>
              </div>
              <button
                type="button"
                disabled
                title="Phase 4 上线"
                className="rounded-md border px-3 py-1.5 text-sm text-muted-foreground"
              >
                继续写
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="series-progress">
        <SectionLabel>
          <span id="series-progress" className="sr-only">
            Series Progress
          </span>
          Series Progress
        </SectionLabel>
        <ul className="mt-4 space-y-4">
          {sampleSeries.map((series) => {
            const percent = Math.round(
              (series.publishedCount / series.totalCount) * 100
            );
            return (
              <li key={series.slug}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium">{series.title}</p>
                  <p className="meta-mono">
                    {series.publishedCount}/{series.totalCount}
                  </p>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="recent">
        <SectionLabel>
          <span id="recent" className="sr-only">
            Recent
          </span>
          Recent
        </SectionLabel>
        <ul className="mt-2 divide-y">
          {published.map((post) => (
            <li
              key={post.slug}
              className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3"
            >
              <span className="text-sm font-medium">{post.title}</span>
              <span className="meta-mono">
                Published · {post.date}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
