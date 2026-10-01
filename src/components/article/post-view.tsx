import { ArrowLeft, ArrowRight, ExternalLink, Languages } from "lucide-react";
import Link from "next/link";
import { ArticleBody } from "@/components/article/article-body";
import { AuthorCard } from "@/components/article/author-card";
import { CommentSection } from "@/components/article/comment-section";
import { ReadingProgress } from "@/components/article/reading-progress";
import { ReadingToolbar } from "@/components/article/reading-toolbar";
import { TocCollapsible, TocList } from "@/components/article/toc";
import { Badge } from "@/components/common/badge";
import { SectionLabel } from "@/components/common/section-label";
import { siteConfig } from "@/lib/config";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import { localePath } from "@/lib/i18n/routing";
import { breadcrumbJsonLd, jsonLdScript, postJsonLd } from "@/lib/seo/json-ld";
import { postHref, type PostDetail } from "@/types/content";

/** 时效提示阈值（月）：距最后更新超过该值时展示核验提醒（Phase 6.3.8） */
const FRESHNESS_THRESHOLD_MONTHS = 12;

function isPossiblyStale(latestDate: string): boolean {
  const months =
    (Date.now() - new Date(latestDate).getTime()) /
    (1000 * 60 * 60 * 24 * 30.4);
  return months > FRESHNESS_THRESHOLD_MONTHS;
}

interface PostViewProps {
  post: PostDetail;
  locale: Locale;
  dict: Dictionary;
  section: { label: string; href: string };
  /** 面包屑第三节（如系列名 / 项目名） */
  crumbMiddle?: { name: string; href: string };
  /** 对侧语言真实译文链接（服务端已验证存在；缺省不渲染） */
  translationHref?: string;
  /** Phase 6.6.4（B1）：所属系列已发布章节（真实 SeriesDetail） */
  seriesChapters?: { order: number; slug: string; title: string }[];
}

export function PostView({
  post,
  locale,
  dict,
  section,
  crumbMiddle,
  translationHref,
  seriesChapters,
}: PostViewProps) {
  const canonical = `${siteConfig.url}${localePath(locale, postHref(post))}`;

  const crumbs: { name: string; href: string }[] = [
    { name: dict.post.home, href: localePath(locale, "/") },
    { name: section.label, href: section.href },
    ...(crumbMiddle ? [crumbMiddle] : []),
    {
      name: post.category.name,
      href: localePath(locale, `/categories/${post.category.slug}`),
    },
  ];

  const tocLabels = {
    navAria: dict.post.tocAria,
    toggle: dict.post.tocToggle,
  };

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(
          postJsonLd(post, canonical, locale),
        )}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(crumbs))}
      />

      <div className="container-page grid gap-12 py-10 xl:grid-cols-[minmax(0,1fr)_var(--width-toc)] md:py-14">
        <article className="min-w-0 xl:col-start-1 xl:row-start-1 xl:w-[var(--width-prose)] xl:justify-self-end">
          <nav
            aria-label={dict.post.breadcrumbAria}
            className="meta-mono flex flex-wrap gap-y-1"
          >
            {crumbs.map((crumb, i) => (
              <span key={crumb.href}>
                {i > 0 && <span aria-hidden> › </span>}
                {i === crumbs.length - 1 ? (
                  <span className="!text-text-secondary">{crumb.name}</span>
                ) : (
                  <Link href={crumb.href} className="hover:text-foreground">
                    {crumb.name}
                  </Link>
                )}
              </span>
            ))}
          </nav>

          <h1 className="motion-load mt-4 text-3xl leading-tight font-bold tracking-tight text-balance">
            {post.title}
          </h1>
          <p className="motion-load-up mt-3 text-lg leading-relaxed text-text-secondary">
            {post.description}
          </p>

          <div className="meta-mono mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{siteConfig.author.name}</span>
            <span aria-hidden>·</span>
            <time dateTime={post.date}>{dict.post.publishedOn(post.date)}</time>
            {post.updatedDate && (
              <>
                <span aria-hidden>·</span>
                <time dateTime={post.updatedDate}>
                  {dict.post.updatedOn(post.updatedDate)}
                </time>
              </>
            )}
            <span aria-hidden>·</span>
            <span>{post.readingMinutes} min</span>
            {translationHref && (
              <>
                <span aria-hidden>·</span>
                <Link
                  href={translationHref}
                  hrefLang={locale === "zh-CN" ? "en-US" : "zh-CN"}
                  className="inline-flex items-center gap-1 !text-accent hover:!text-accent-hover"
                >
                  <Languages aria-hidden className="size-3.5" />
                  {dict.post.readTranslation}
                </Link>
              </>
            )}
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
                <Badge
                  key={tag.slug}
                  href={localePath(locale, `/tags/${tag.slug}`)}
                >
                  {tag.name}
                </Badge>
              ))}
            </p>
          )}

          {/* 阅读工具行（Phase 6.6.2）：紧凑工具条（Aa 字号弹层 · 分享 · RSS） */}
          <div className="not-prose mt-4 flex flex-wrap items-center justify-between gap-3">
            <ReadingToolbar
              url={canonical}
              title={post.title}
              rssHref="/rss.xml"
              labels={{
                sizeAria: dict.post.readingSizeAria,
                sizeLabel: dict.post.readingSizeLabel,
                sizeOptionsAria: dict.post.readingSizeAria,
                s: dict.post.readingSizeS,
                m: dict.post.readingSizeM,
                l: dict.post.readingSizeL,
                copyLink: dict.post.copyLink,
                copyLinkDone: dict.post.copyLinkDone,
                shareAria: dict.post.shareAria,
                rssLabel: dict.post.rssLabel,
              }}
            />
          </div>

          {isPossiblyStale(post.updatedDate ?? post.date) && (
            <p className="not-prose mt-4 rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground">
              {dict.post.freshness(post.updatedDate ?? post.date)}
            </p>
          )}

          <div className="mt-6">
            <TocCollapsible items={post.toc} labels={tocLabels} />
          </div>

          <hr className="not-prose my-8 border-t" />

          <ArticleBody
            post={post}
            copySuccess={dict.post.copySuccess}
            copyFailed={dict.post.copyFailed}
          />

          <hr className="not-prose my-10 border-t" />

          {/* 文末导航 */}
          <nav aria-label={dict.post.postNavAria} className="not-prose">
            {/* Phase 6.6.4（B1）：系列块去卡化——左规线 + 完整章节索引（开放列表） */}
            {post.series && (
              <div className="mb-8 border-l-2 border-accent/70 pl-5">
                <p className="meta-mono flex flex-wrap items-center gap-x-2">
                  <Link
                    href={localePath(locale, `/series/${post.series.slug}`)}
                    className="font-medium hover:!text-foreground"
                  >
                    {dict.post.seriesChapters}
                  </Link>
                  <span aria-hidden>·</span>
                  <Link
                    href={localePath(locale, `/series/${post.series.slug}`)}
                    className="hover:!text-foreground"
                  >
                    {post.series.title}
                  </Link>
                  <span aria-hidden>·</span>
                  <span className="!text-accent">
                    {post.series.order}/{post.series.total}
                  </span>
                </p>
                {seriesChapters && seriesChapters.length > 0 && (
                  <ol className="mt-2 divide-y">
                    {seriesChapters.map((chapter) => {
                      const current = chapter.slug === post.slug;
                      return (
                        <li key={chapter.slug}>
                          <Link
                            href={localePath(
                              locale,
                              `/articles/${chapter.slug}`,
                            )}
                            className="-mx-3 flex items-baseline gap-3 rounded-xs px-3 py-2.5 transition-colors hover:bg-accent-subtle"
                          >
                            <span className="meta-mono w-6 shrink-0 !text-muted-foreground">
                              {String(chapter.order).padStart(2, "0")}
                            </span>
                            <span
                              className={`min-w-0 flex-1 text-sm ${
                                current
                                  ? "font-semibold !text-accent"
                                  : "font-medium"
                              }`}
                            >
                              {chapter.title}
                            </span>
                            {current && (
                              <span className="meta-mono shrink-0 !text-accent">
                                {dict.post.chapterCurrent}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                )}
                <div className="meta-mono mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  {post.series.prev ? (
                    <Link
                      href={localePath(
                        locale,
                        `/articles/${post.series.prev.slug}`,
                      )}
                      className="inline-flex items-center gap-1.5 hover:!text-foreground"
                    >
                      <ArrowLeft className="size-3" /> {post.series.prev.title}
                    </Link>
                  ) : (
                    <span />
                  )}
                  {post.series.next ? (
                    <Link
                      href={localePath(
                        locale,
                        `/articles/${post.series.next.slug}`,
                      )}
                      className="inline-flex items-center gap-1.5 hover:!text-foreground"
                    >
                      {post.series.next.title} <ArrowRight className="size-3" />
                    </Link>
                  ) : (
                    <span className="!text-muted-foreground">
                      {dict.post.seriesNextComingSoon}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* 同类上一篇/下一篇（去卡化：规线开放行） */}
            {(post.prev || post.next) && (
              <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
                {post.prev ? (
                  <Link
                    href={localePath(
                      locale,
                      postHref({ slug: post.prev.slug, kind: post.kind }),
                    )}
                    className="group -mx-2 rounded-xs px-2 py-1.5 transition-colors hover:bg-accent-subtle"
                  >
                    <p className="meta-mono flex items-center gap-1.5">
                      <ArrowLeft className="size-3" /> {dict.post.prev}
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {post.prev.title}
                    </p>
                  </Link>
                ) : (
                  <span />
                )}
                {post.next && (
                  <Link
                    href={localePath(
                      locale,
                      postHref({ slug: post.next.slug, kind: post.kind }),
                    )}
                    className="group -mx-2 rounded-xs px-2 py-1.5 text-right transition-colors hover:bg-accent-subtle"
                  >
                    <p className="meta-mono flex items-center justify-end gap-1.5">
                      {dict.post.next} <ArrowRight className="size-3" />
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {post.next.title}
                    </p>
                  </Link>
                )}
              </div>
            )}

            {post.related.length > 0 && (
              <div className="mt-8">
                <SectionLabel>{dict.post.relatedLabel}</SectionLabel>
                <ul className="mt-3 divide-y">
                  {post.related.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={localePath(locale, postHref(p))}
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
              <time dateTime={post.updatedDate ?? post.date}>
                {dict.post.lastUpdated(post.updatedDate ?? post.date)}
              </time>
            </p>
          </nav>

          {/* 作者署名（Phase 6.3.3）：文末身份区块，与 Person JSON-LD 同源 */}
          <div className="not-prose mt-8">
            <AuthorCard locale={locale} dict={dict} />
          </div>

          {/* 评论区（BLOG-INTERACTIVITY）：两级嵌套+审核制 */}
          <div className="not-prose mt-8">
            <CommentSection slug={post.slug} initialComments={[]} />
          </div>
        </article>

        {/* 桌面右侧 TOC（≥xl）+ 轻量上下文 rail（Phase 6.6.4 B2） */}
        <aside className="hidden xl:col-start-2 xl:row-start-1 xl:block">
          <div className="sticky top-24 max-h-[calc(100vh-8rem)] space-y-5 overflow-y-auto">
            {post.series && (
              <div className="border-t pt-3">
                <p className="meta-mono uppercase">{dict.post.railSeries}</p>
                <Link
                  href={localePath(locale, `/series/${post.series.slug}`)}
                  className="mt-1.5 block text-sm font-medium hover:text-accent"
                >
                  {post.series.title}
                </Link>
                <p className="meta-mono mt-0.5 !text-accent">
                  {String(post.series.order).padStart(2, "0")} /{" "}
                  {String(post.series.total).padStart(2, "0")}
                </p>
              </div>
            )}
            <div className="border-t pt-3">
              <p className="meta-mono uppercase">{dict.post.railUpdated}</p>
              <p className="mt-1.5 font-mono text-xs text-text-secondary">
                <time dateTime={post.updatedDate ?? post.date}>
                  {post.updatedDate ?? post.date}
                </time>
              </p>
            </div>
            <div className="border-t pt-3">
              <p className="meta-mono uppercase">{dict.post.railReading}</p>
              <p className="mt-1.5 font-mono text-xs text-text-secondary">
                {post.readingMinutes} min
              </p>
            </div>
            <TocList items={post.toc} labels={tocLabels} />
          </div>
        </aside>
      </div>
    </>
  );
}
