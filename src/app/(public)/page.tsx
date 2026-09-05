import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ArticleRow } from "@/components/article/article-row";
import { Badge } from "@/components/common/badge";
import { Crosshair } from "@/components/common/crosshair";
import { SearchTrigger } from "@/components/common/search-trigger";
import { SectionLabel } from "@/components/common/section-label";
import { getContentRepository } from "@/lib/content-repository";
import { postHref } from "@/types/content";

export default async function HomePage() {
  const repo = getContentRepository();
  const [featured, latest, series, devlogs, categories, tags, projects] =
    await Promise.all([
      repo.getFeaturedPosts(3),
      repo.getLatestPosts(5),
      repo.getSeries(),
      repo.getPostsByKind("devlog"),
      repo.getCategories(),
      repo.getTags(),
      repo.getProjects(),
    ]);

  return (
    <div className="pb-24">
      {/* § Compact Hero —— 只占 30vh 以内，直接滚到内容 */}
      <section className="container-page pt-16 pb-14 md:pt-20 md:pb-16">
        <p className="meta-mono flex items-center gap-2 uppercase">
          <Crosshair />
          DigitalScope Blog
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-balance md:text-5xl">
          Engineering · Software · AI · Notes
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-secondary">
          记录开发、学习与构建产品的过程。
        </p>
        <div className="mt-9">
          <SearchTrigger variant="hero" />
        </div>
      </section>

      {/* § 01 Featured */}
      <section className="container-page" aria-labelledby="featured-heading">
        <SectionLabel index="01">
          <span id="featured-heading" className="sr-only">
            Featured
          </span>
          Featured
        </SectionLabel>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {featured.map((post, i) =>
            i === 0 ? (
              <Link
                key={post.slug}
                href={postHref(post)}
                className="group rounded-lg border bg-surface p-6 transition-colors duration-(--duration-fast) hover:border-border-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:col-span-2 md:p-7"
              >
                <p className="meta-mono flex flex-wrap items-center gap-2">
                  <span className="!text-accent">Featured</span>
                  <span aria-hidden>·</span>
                  <span className="!text-foreground/75">{post.category.name}</span>
                  <span aria-hidden>·</span>
                  <span>{post.date}</span>
                  <span aria-hidden>·</span>
                  <span>{post.readingMinutes} min</span>
                </p>
                <h2 className="mt-3 text-2xl leading-snug font-bold tracking-tight text-balance group-hover:text-accent md:text-[1.7rem]">
                  {post.title}
                </h2>
                <p className="mt-2.5 max-w-2xl line-clamp-2 text-[0.95rem] leading-relaxed text-text-secondary">
                  {post.description}
                </p>
              </Link>
            ) : (
              <Link
                key={post.slug}
                href={postHref(post)}
                className="group rounded-lg border bg-surface p-5 transition-colors duration-(--duration-fast) hover:border-border-strong focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <p className="meta-mono flex items-center gap-2">
                  <span className="!text-foreground/75">{post.category.name}</span>
                  <span aria-hidden>·</span>
                  <span>{post.date}</span>
                </p>
                <h2 className="mt-2.5 text-xl font-semibold leading-snug tracking-tight group-hover:text-accent">
                  {post.title}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
                  {post.description}
                </p>
                <p className="meta-mono mt-3.5 flex items-center justify-between">
                  <span>{post.readingMinutes} min</span>
                  <span>阅读 →</span>
                </p>
              </Link>
            )
          )}
        </div>
      </section>

      {/* § 02 Latest */}
      <section className="container-page pt-16" aria-labelledby="latest-heading">
        <SectionLabel index="02">
          <span id="latest-heading" className="sr-only">
            Latest Articles
          </span>
          Latest
        </SectionLabel>
        <div className="mt-2 max-w-3xl divide-y">
          {latest.map((post) => (
            <ArticleRow key={post.slug} post={post} />
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <Link
            href="/articles"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            全部文章
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>

      {/* § 03 Series */}
      <section className="container-page pt-16" aria-labelledby="series-heading">
        <SectionLabel index="03">
          <span id="series-heading" className="sr-only">
            Series
          </span>
          Series
        </SectionLabel>
        <div className="mt-8 grid max-w-4xl gap-5 sm:grid-cols-2">
          {series.map((s) => {
            const percent = Math.round(
              (s.publishedCount / s.totalCount) * 100
            );
            return (
              <Link
                key={s.slug}
                href={`/series/${s.slug}`}
                className="group rounded-lg border bg-surface p-5 transition-colors hover:border-border-strong"
              >
                <h3 className="font-semibold tracking-tight group-hover:text-accent">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                  {s.description}
                </p>
                <div
                  className="mt-4 h-1 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-valuenow={s.publishedCount}
                  aria-valuemin={0}
                  aria-valuemax={s.totalCount}
                  aria-label={`${s.title}：已发布 ${s.publishedCount} / ${s.totalCount} 章`}
                >
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="meta-mono mt-2">
                  {s.publishedCount}/{s.totalCount} 已发布
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* § 04 Devlogs */}
      {devlogs.length > 0 && (
        <section className="container-page pt-16" aria-labelledby="devlogs-heading">
          <SectionLabel index="04">
            <span id="devlogs-heading" className="sr-only">
              Devlogs
            </span>
            Devlogs
          </SectionLabel>
          <ul className="mt-4 max-w-3xl divide-y">
            {devlogs.slice(0, 4).map((log) => (
              <li key={log.slug} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3.5">
                <span className="meta-mono !text-accent">
                  #{log.title.split("·")[0].replace(/[^#\d]/g, "").trim()}
                </span>
                <Link
                  href={`/devlogs/${log.slug}`}
                  className="text-sm font-medium transition-colors hover:text-accent"
                >
                  {log.title}
                </Link>
                <span className="meta-mono">
                  {log.version} · {log.date}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* § 05 Topics */}
      <section className="container-page pt-16" aria-labelledby="topics-heading">
        <SectionLabel index="05">
          <span id="topics-heading" className="sr-only">
            Topics
          </span>
          Topics
        </SectionLabel>
        <div className="mt-6 flex max-w-3xl flex-wrap gap-2.5">
          {categories.map((topic) => (
            <Badge
              key={topic.slug}
              href={`/categories/${topic.slug}`}
              className="px-3.5 py-1.5"
            >
              {topic.name}
              <span className="!text-muted-foreground">{topic.count}</span>
            </Badge>
          ))}
          {tags.slice(0, 8).map((tag) => (
            <Badge key={tag.slug} href={`/tags/${tag.slug}`} className="px-3.5 py-1.5">
              {tag.name}
            </Badge>
          ))}
        </div>
      </section>

      {/* § 06 Currently Building */}
      <section className="container-page pt-16" aria-labelledby="building-heading">
        <SectionLabel index="06">
          <span id="building-heading" className="sr-only">
            Currently Building
          </span>
          Currently Building
        </SectionLabel>
        <ul className="mt-4 max-w-3xl divide-y">
          {projects.map((project) => (
            <li
              key={project.slug}
              className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3.5"
            >
              <Link
                href={`/projects/${project.slug}`}
                className="font-medium transition-colors hover:text-accent"
              >
                {project.name}
              </Link>
              <span className="text-sm text-text-secondary">{project.tagline}</span>
              <span className="meta-mono !text-success">{project.status}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
