import { cn } from "cn";

interface CodeBlockProps {
  lang: string;
  filename?: string;
  /** 1-based 行号集合（Phase 2 由 Shiki 管线接管完整高亮） */
  highlightLines?: number[];
  code: string;
  className?: string;
}

/**
 * 代码块骨架：语言·文件名顶栏 + 行号 + 行高亮 + 横向滚动。
 * 复制按钮与语法高亮在 Phase 2（Shiki SSR）接入，当前为静态展示。
 */
export function CodeBlock({
  lang,
  filename,
  highlightLines = [],
  code,
  className,
}: CodeBlockProps) {
  const lines = code.replace(/\n$/, "").split("\n");
  const highlight = new Set(highlightLines);

  return (
    <figure
      className={cn("not-prose my-6 overflow-hidden rounded-md border", className)}
      aria-label={`代码：${lang}${filename ? `，${filename}` : ""}`}
    >
      <div className="flex items-center justify-between border-b bg-muted/60 py-1.5 pr-3 pl-4">
        <figcaption className="meta-mono !text-foreground/70">
          {lang}
          {filename && (
            <>
              <span aria-hidden> · </span>
              <span className="!text-muted-foreground">{filename}</span>
            </>
          )}
        </figcaption>
        <span
          aria-hidden
          className="meta-mono rounded-xs border bg-surface px-2 py-0.5 !text-[0.65rem] hover:cursor-default"
        >
          Copy
        </span>
      </div>
      <div className="overflow-x-auto bg-code-bg">
        <pre className="py-3 pr-4 pl-0 font-mono text-sm leading-6">
          <code>
            {lines.map((line, i) => (
              <span
                key={i}
                className={cn(
                  "flex",
                  highlight.has(i + 1) &&
                    "border-l-2 border-accent bg-accent-subtle"
                )}
              >
                <span
                  aria-hidden
                  className="w-10 shrink-0 pr-4 text-right text-muted-foreground/60 select-none"
                >
                  {i + 1}
                </span>
                <span className="min-w-0 whitespace-pre pl-4">
                  {line || " "}
                </span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    </figure>
  );
}
