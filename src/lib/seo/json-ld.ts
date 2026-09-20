import { siteConfig } from "@/lib/config";
import type { Locale } from "@/lib/i18n/dictionaries";
import type { PostDetail } from "@/types/content";

/** Phase 6.3.1：绝对地址一律来自经过校验的 siteConfig.url（不再有占位域名回退） */

/** 结构化数据（SEO.md §3）——RSC 内联输出，无客户端 JS */
export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "DigitalScope Blog",
    url: siteConfig.url,
    inLanguage: "zh-CN",
    potentialAction: {
      "@type": "SearchAction",
      target: "/search?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };
}

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.author.name,
    /** Phase 6.3.3：作者实体指向 /about（站内作者身份页） */
    url: `${siteConfig.url}/about`,
    sameAs: [siteConfig.author.github],
  };
}

export function postJsonLd(post: PostDetail, url: string, locale: Locale = "zh-CN") {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url,
    datePublished: post.date,
    dateModified: post.updatedDate ?? post.date,
    inLanguage: locale,
    wordCount: post.wordCount,
    keywords: post.tags.map((t) => t.name).join(", "),
    articleSection: post.category.name,
    author: { "@type": "Person", name: siteConfig.author.name, url: `${siteConfig.url}/about` },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  };
}

export function breadcrumbJsonLd(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.href,
    })),
  };
}

export function seriesJsonLd(
  series: {
    slug: string;
    title: string;
    description: string;
    items: { published: boolean; post?: { slug: string; title: string } }[];
  },
  /** locale 路由前缀（Phase 8B）：zh-CN 为 ""，en-US 为 "/en" */
  pathPrefix = "",
) {
  const base = siteConfig.url;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: series.title,
    description: series.description,
    url: `${base}${pathPrefix}/series/${series.slug}`,
    hasPart: series.items
      .filter((i) => i.published && i.post)
      .map((i) => ({
        "@type": "BlogPosting",
        headline: i.post!.title,
        url: `${base}${pathPrefix}/articles/${i.post!.slug}`,
      })),
  };
}

/** <script type="application/ld+json"> 内联输出 */
export function jsonLdScript(data: object) {
  return {
    __html: JSON.stringify(data).replace(/</g, "\\u003c"),
  };
}
