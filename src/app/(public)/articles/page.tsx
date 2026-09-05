import { ArticleRow } from "@/components/article/article-row";
import { SectionLabel } from "@/components/common/section-label";
import { samplePosts } from "@/lib/sample-content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Articles",
  description: "全部技术文章：按时间倒序浏览。",
  alternates: { canonical: "/articles" },
};

export default function ArticlesPage() {
  const posts = [...samplePosts].sort((a, b) => b.date.localeCompare(a.date));
  const total = posts.length;

  const byMonth = new Map<string, typeof posts>();
  for (const post of posts) {
    const key = post.date.slice(0, 7);
    const list = byMonth.get(key) ?? [];
    list.push(post);
    byMonth.set(key, list);
  }

  return (
    <div className="container-page py-14 md:py-16">
      <SectionLabel>Articles</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">全部文章</h1>
      <p className="meta-mono mt-2">{total} posts</p>

      <div className="mt-10 max-w-3xl">
        {[...byMonth.entries()].map(([month, monthPosts]) => (
          <section key={month} className="mb-8">
            <h2 className="meta-mono mb-1 uppercase">{month}</h2>
            <div className="divide-y">
              {monthPosts.map((post) => (
                <ArticleRow key={post.slug} post={post} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
