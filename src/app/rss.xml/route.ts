import { getContentRepository } from "@/lib/content-repository";
import { siteConfig } from "@/lib/config";
import { postHref } from "@/types/content";

export const dynamic = "force-static";

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** 全文 RSS（技术读者在阅读器内读代码的习惯）。
 *  Phase 8B：RSS 仅输出中文内容（zh-CN 树，getContentRepository 默认 locale）；
 *  en-US 内容出现前不做机器假翻译输出。 */
export async function GET() {
  const repo = getContentRepository();
  const posts = (await repo.getAllPosts()).slice(0, 20);

  const items = await Promise.all(
    posts.map(async (post) => {
      const detail = await repo.getPostBySlug(post.slug);
      const contentHtml = (detail?.contentHtml ?? "")
        .replace(/]]>/g, "]]&gt;")
        .replace(/&(?!(?:amp|lt|gt|quot|apos);)/g, "&amp;");
      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${siteConfig.url}${postHref(post)}</link>
      <guid isPermaLink="true">${siteConfig.url}${postHref(post)}</guid>
      <pubDate>${new Date(post.updatedDate ?? post.date).toUTCString()}</pubDate>
      <description><![CDATA[${contentHtml}]]></description>
      ${post.tags.map((t) => `<category>${escapeXml(t.name)}</category>`).join("")}
    </item>`;
    })
  );

  // BLOG-RSS-NIT：lastBuildDate 是 channel 级元素（RSS 2.0），此前误置于 item 内；
  // 语义 = 内容最后实质性变更时间 = 最新一篇的 date/updatedDate 最大值
  const lastBuild = posts.reduce(
    (latest, post) => {
      const candidate = new Date(post.updatedDate ?? post.date).getTime()
      return candidate > latest ? candidate : latest
    },
    0
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteConfig.name)}</title>
    <link>${siteConfig.url}</link>
    <description>${escapeXml(siteConfig.description)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date(lastBuild).toUTCString()}</lastBuildDate>
    <atom:link href="${siteConfig.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items.join("")}
  </channel>
</rss>`;

  return new Response(xml.trim(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
