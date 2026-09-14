"use client";

import { Check, Link2, Rss, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * 紧凑阅读工具条（Phase 6.6.2）：Aa 字号弹层 + 复制链接 / 分享 / RSS 图标按钮。
 * 单行呈现（移动端不再折行两三排）。字号三档 S/M/L 持久化 localStorage 并挂
 * <html data-reading-size>；分享为渐进增强：navigator.share 可用走系统分享，
 * 否则回退复制链接；剪贴板失败静默。弹层支持键盘（Esc 关闭并归还焦点）、
 * aria-expanded/haspopup 与外点关闭。
 */
const KEY = "reading-size";
const SIZES = ["s", "m", "l"] as const;
type Size = (typeof SIZES)[number];

function readStored(): Size {
  try {
    const stored = window.localStorage.getItem(KEY);
    return stored === "s" || stored === "l" ? stored : "m";
  } catch {
    return "m";
  }
}

function applyToDom(next: Size): void {
  const root = document.documentElement;
  if (next === "m") root.removeAttribute("data-reading-size");
  else root.setAttribute("data-reading-size", next);
}

export interface ReadingToolbarLabels {
  sizeAria: string;
  sizeLabel: string;
  sizeOptionsAria: string;
  s: string;
  m: string;
  l: string;
  copyLink: string;
  copyLinkDone: string;
  shareAria: string;
  rssLabel: string;
}

export function ReadingToolbar({
  url,
  title,
  rssHref,
  labels,
}: {
  url: string;
  title: string;
  rssHref: string;
  labels: ReadingToolbarLabels;
}) {
  const [size, setSize] = useState<Size>("m");
  const [sizeOpen, setSizeOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // 恢复持久化字号：客户端挂载后同步（首帧标准档 → 无水合差异）。
  useEffect(() => {
    const stored = readStored();
    if (stored !== "m") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSize(stored);
      applyToDom(stored);
    }
  }, []);

  // 弹层打开：聚焦第一个字号选项；外点关闭。
  useEffect(() => {
    if (!sizeOpen) return;
    panelRef.current?.querySelector<HTMLButtonElement>("button[data-size]")?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (
        !panelRef.current?.contains(event.target as Node) &&
        !triggerRef.current?.contains(event.target as Node)
      ) {
        setSizeOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [sizeOpen]);

  function choose(next: Size) {
    setSize(next);
    setSizeOpen(false);
    triggerRef.current?.focus();
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      /* 隐私模式等存储不可用——仅本次会话生效 */
    }
    applyToDom(next);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* 剪贴板不可用（如非安全上下文）：保持按钮原样，不抛错 */
    }
  }

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* 用户取消——无需处理 */
      }
    }
    await copyLink();
  }

  const iconBtn =
    "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

  return (
    <div className="not-prose inline-flex items-center gap-0.5 rounded-lg border bg-surface p-1">
      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setSizeOpen((open) => !open)}
          aria-expanded={sizeOpen}
          aria-haspopup="dialog"
          aria-label={labels.sizeAria}
          title={labels.sizeLabel}
          className={iconBtn + " font-semibold"}
        >
          Aa
          <span
            aria-hidden
            className={"ml-0.5 font-mono text-xs leading-none " + (size === "m" ? "text-muted-foreground" : "text-accent")}
          >
            {size.toUpperCase()}
          </span>
        </button>
        {sizeOpen && (
          <div
            ref={panelRef}
            role="dialog"
            aria-label={labels.sizeLabel}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.stopPropagation();
                setSizeOpen(false);
                triggerRef.current?.focus();
              }
            }}
            className="absolute left-0 top-full z-20 mt-2 w-44 rounded-lg border bg-surface p-3 shadow-lg"
          >
            <p className="meta-mono mb-2">{labels.sizeLabel}</p>
            <div role="group" aria-label={labels.sizeOptionsAria} className="grid grid-cols-3 gap-1">
              {SIZES.map((option) => (
                <button
                  key={option}
                  type="button"
                  data-size={option}
                  onClick={() => choose(option)}
                  aria-pressed={size === option}
                  className={
                    "rounded-md border px-2 py-1.5 text-xs transition-colors " +
                    (size === option
                      ? "border-border-strong text-foreground"
                      : "text-muted-foreground hover:text-foreground")
                  }
                >
                  {labels[option]}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <span aria-hidden className="mx-1 h-4 w-px bg-border" />

      <button type="button" onClick={copyLink} className={iconBtn} aria-live="polite" title={copied ? labels.copyLinkDone : labels.copyLink}>
        {copied ? (
          <Check aria-hidden className="size-3.5 text-success" />
        ) : (
          <Link2 aria-hidden className="size-3.5" />
        )}
        <span className="sr-only">{copied ? labels.copyLinkDone : labels.copyLink}</span>
      </button>
      <button type="button" onClick={share} className={iconBtn} aria-label={labels.shareAria} title={labels.shareAria}>
        <Share2 aria-hidden className="size-3.5" />
      </button>
      <a href={rssHref} className={iconBtn} aria-label={labels.rssLabel} title={labels.rssLabel}>
        <Rss aria-hidden className="size-3.5" />
      </a>
    </div>
  );
}
