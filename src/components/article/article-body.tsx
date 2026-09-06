import type { PostDetail } from "@/types/content";
import { ArticleEnhancements } from "./article-enhancements";
import { TocSync } from "./toc-sync";

/**
 * 文章正文（服务端渲染管线输出 + 客户端渐进增强）。
 * KaTeX 样式全局引入一次（构建期抽公共 chunk，长缓存）。
 */
import "katex/dist/katex.min.css";

interface ArticleBodyProps {
  post: PostDetail;
  /** 复制按钮文案（词典化透传给客户端增强组件） */
  copySuccess: string;
  copyFailed: string;
}

export function ArticleBody({ post, copySuccess, copyFailed }: ArticleBodyProps) {
  return (
    <>
      {/* 渲染管线末端有 rehype-sanitize 白名单（SECURITY §2） */}
      <div
        className="prose-article"
        dangerouslySetInnerHTML={{ __html: post.contentHtml }}
      />
      <TocSync items={post.toc} />
      <ArticleEnhancements
        hasMermaid={post.hasMermaid}
        copySuccess={copySuccess}
        copyFailed={copyFailed}
      />
    </>
  );
}
