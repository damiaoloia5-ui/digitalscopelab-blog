import Link from "next/link";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { postHref } from "@/types/content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Archive",
  description: "按年月浏览全部内容。",
  alternates: { canonical: "/archive" },
};

export default async function ArchivePage() {
  const archive = await getContentRepository().getArchive();

  return (
    <div className="container-page max-w-3xl py-14 md:py-16">
      <SectionLabel>Archive</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">归档</h1>
      <p className="meta-mono mt-2">
        {archive.reduce((n, y) => n + y.count, 0)} posts ·{" "}
        {archive.map((y) => y.year).join(" / ")}
      </p>

      <div className="mt-10 space-y-10">
        {archive.map((year) => (
          <section key={year.year} aria-label={`${year.year} 年`}>
            <h2 className="flex items-baseline gap-3">
              <span className="text-2xl font-bold tracking-tight">{year.year}</span>
              <span className="meta-mono">{year.count}</span>
            </h2>
            <div className="mt-4 space-y-6">
              {year.months.map((month) => (
                <div key={month.month}>
                  <h3 className="meta-mono uppercase">{month.month}</h3>
                  <ul className="mt-1 divide-y">
                    {month.posts.map((post) => (
                      <li key={post.slug}>
                        <Link
                          href={postHref(post)}
                          className="-mx-3 flex items-baseline gap-3 rounded-sm px-3 py-2 transition-colors hover:bg-accent-subtle"
                        >
                          <span className="meta-mono shrink-0">
                            {post.date.slice(5).replace("-", ".")}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-sm font-medium">
                            {post.title}
                          </span>
                          <span className="meta-mono shrink-0">
                            {post.category.name} · {post.readingMinutes} min
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
