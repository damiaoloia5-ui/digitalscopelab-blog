import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { ArticleBody } from "@/components/article/article-body";
import { ReadingProgress } from "@/components/article/reading-progress";
import { TocCollapsible, TocList } from "@/components/article/toc";
import { Badge } from "@/components/common/badge";
import { SectionLabel } from "@/components/common/section-label";
import { siteConfig } from "@/lib/config";
import {
  breadcrumbJsonLd,
  jsonLdScript,
  postJsonLd,
} from "@/lib/seo/json-ld";
import { postHref, type PostDetail } from "@/types/content";

interface PostViewProps {
  post: PostDetail;
  section: { label: string; href: string };
  /** 面包屑第三节（如系列名 / 项目名） */
  crumbMiddle?: { name: string; href: string };
}

export function PostView({ post, section, crumbMiddle }: PostViewProps) {
  const canonical = `${siteConfig.url}${postHref(post)}`;

  const crumbs: { name: string; href: string }[] = [
    { name: "首页", href: "/" },
    { name: section.label, href: section.href },
    ...(crumbMiddle ? [crumbMiddle] : []),
    { name: post.category.name, href: `/categories/${post.category.slug}` },
  ];

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(postJsonLd(post, canonical))}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(crumbs))}
      />

      <div className="container-page grid gap-12 py-10 xl:grid-cols-[minmax(0,1fr)_var(--width-toc)] md:py-14">
        <article className="min-w-0 xl:col-start-1 xl:row-start-1 xl:w-[var(--width-prose)] xl:justify-self-end">
          <nav aria-label="面包屑" className="meta-mono flex flex-wrap gap-y-1">
            {crumbs.map((crumb, i) => (
              <span key={crumb.href}>
                {i > 0 && <span aria-hidden> › </span>}
                {i === crumbs.length - 1 ? (
                  <span className="!text-foreground/70">{crumb.name}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-foreground">
                    {crumb.name}
                  </Link>
                )}
              </span>
            ))}
          </nav>

          <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight text-balance">
            {post.title}
          </h1>
          <p className="mt-3 text-lg leading-relaxed text-text-secondary">
            {post.description}
          </p>

          <div className="meta-mono mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{siteConfig.author.name}</span>
            <span aria-hidden>·</span>
            <time dateTime={post.date}>{post.date} 发布</time>
            {post.updatedDate && (
              <>
                <span aria-hidden>·</span>
                <time dateTime={post.updatedDate}>{post.updatedDate} 更新</time>
              </>
            )}
            <span aria-hidden>·</span>
            <span>{post.readingMinutes} min</span>
          </div>

          {(post.version || post.milestone) && (
            <p className="meta-mono mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
              {post.version && (
                <span className="!text-accent">{post.version}</span>
              )}
              {post.milestone && <span>{post.milestone}</span>}
              {post.releaseUrl && (
                <a
                  href={post.releaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:!text-foreground"
                >
                  Release <ExternalLink className="size-3" />
                </a>
              )}
            </p>
          )}

          {post.tags.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag.slug} href={`/tags/${tag.slug}`}>
                  {tag.name}
                </Badge>
              ))}
            </p>
          )}

          <div className="mt-6">
            <TocCollapsible items={post.toc} />
          </div>

          <hr className="not-prose my-8 border-t" />

          <ArticleBody post={post} />

          <hr className="not-prose my-10 border-t" />

          {/* 文末导航 */}
          <nav aria-label="文章导航" className="not-prose">
            {post.series && (
              <div className="mb-8 rounded-lg border bg-surface p-5">
                <p className="meta-mono">
                  <Link
                    href={`/series/${post.series.slug}`}
                    className="hover:!text-foreground"
                  >
                    {post.series.title}
                  </Link>
                  <span aria-hidden> · </span>
                  <span className="!text-accent">
                    {post.series.order}/{post.series.total}
                  </span>
                </p>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{
                      width: `${Math.round((post.series.order / post.series.total) * 100)}%`,
                    }}
                  />
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {post.series.prev ? (
                    <Link
                      href={`/articles/${post.series.prev.slug}`}
                      className="group rounded-md border p-3 transition-colors hover:border-border-strong"
                    >
                      <p className="meta-mono flex items-center gap-1.5">
                        <ArrowLeft className="size-3" /> 上一章
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {post.series.prev.title}
                      </p>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {post.series.next ? (
                    <Link
                      href={`/articles/${post.series.next.slug}`}
                      className="group rounded-md border p-3 text-right transition-colors hover:border-border-strong"
                    >
                      <p className="meta-mono flex items-center justify-end gap-1.5">
                        下一章 <ArrowRight className="size-3" />
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {post.series.next.title}
                      </p>
                    </Link>
                  ) : (
                    <span className="self-center text-right text-sm text-muted-foreground">
                      下一章即将推出
                    </span>
                  )}
                </div>
              </div>
            )}

            {(post.prev || post.next) && (
              <div className="grid gap-3 sm:grid-cols-2">
                {post.prev ? (
                  <Link
                    href={postHref({ slug: post.prev.slug, kind: post.kind })}
                    className="group rounded-lg border p-4 transition-colors hover:border-border-strong"
                  >
                    <p className="meta-mono flex items-center gap-1.5">
                      <ArrowLeft className="size-3" /> 上一篇
                    </p>
                    <p className="mt-1.5 text-sm font-medium">{post.prev.title}</p>
                  </Link>
                ) : (
                  <span />
                )}
                {post.next && (
                  <Link
                    href={postHref({ slug: post.next.slug, kind: post.kind })}
                    className="group rounded-lg border p-4 text-right transition-colors hover:border-border-strong"
                  >
                    <p className="meta-mono flex items-center justify-end gap-1.5">
                      下一篇 <ArrowRight className="size-3" />
                    </p>
                    <p className="mt-1.5 text-sm font-medium">{post.next.title}</p>
                  </Link>
                )}
              </div>
            )}

            {post.related.length > 0 && (
              <div className="mt-8">
                <SectionLabel>Related</SectionLabel>
                <ul className="mt-3 divide-y">
                  {post.related.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={postHref(p)}
                        className="-mx-2 flex items-baseline justify-between gap-3 rounded-xs px-2 py-2.5 transition-colors hover:bg-accent-subtle"
                      >
                        <span className="text-sm font-medium">{p.title}</span>
                        <span className="meta-mono shrink-0">
                          {p.readingMinutes} min
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="meta-mono mt-8">
              最后更新于{" "}
              <time dateTime={post.updatedDate ?? post.date}>
                {post.updatedDate ?? post.date}
              </time>
            </p>
          </nav>
        </article>

        {/* 桌面右侧 TOC（≥xl） */}
        <aside className="hidden xl:col-start-2 xl:row-start-1 xl:block">
          <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
            <TocList items={post.toc} />
          </div>
        </aside>
      </div>
    </>
  );
}
