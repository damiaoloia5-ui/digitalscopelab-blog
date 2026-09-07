"use client";

import { useEffect } from "react";

/**
 * 文章交互增强（渐进增强，SSR 结构由渲染管线生成）：
 * - 代码块 Copy（成功反馈 1.5s）与 Wrap 切换（偏好持久化）
 * - 图片 Lightbox（Esc/点击关闭，←→ 切换）
 * - Mermaid 按主题渲染（动态加载，仅存在图块时）
 */
interface ArticleEnhancementsProps {
  hasMermaid: boolean;
  /** 复制按钮文案（词典化，Phase 8B） */
  copySuccess: string;
  copyFailed: string;
}

export function ArticleEnhancements({
  hasMermaid,
  copySuccess,
  copyFailed,
}: ArticleEnhancementsProps) {
  // 代码块：复制 + 换行
  useEffect(() => {
    const roots = document.querySelectorAll<HTMLElement>(".prose-article");
    if (roots.length === 0) return;
    const root = roots[0];

    const onCopy = async (e: Event) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-copy]");
      if (!btn) return;
      const figure = btn.closest(".code-block");
      const code = figure?.querySelector("code");
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code.textContent ?? "");
        const original = btn.textContent;
        btn.textContent = copySuccess;
        btn.setAttribute("aria-live", "polite");
        setTimeout(() => {
          btn.textContent = original;
        }, 1500);
      } catch {
        btn.textContent = copyFailed;
      }
    };

    const onWrap = (e: Event) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-wrap]");
      if (!btn) return;
      const pre = btn.closest(".code-block")?.querySelector("pre");
      if (!pre) return;
      const next = !pre.classList.contains("code-wrap-on");
      pre.classList.toggle("code-wrap-on", next);
      btn.setAttribute("aria-pressed", String(next));
      try {
        localStorage.setItem("ds-code-wrap", next ? "1" : "0");
      } catch {
        /* 私有模式忽略 */
      }
    };

    // 恢复换行偏好
    try {
      if (localStorage.getItem("ds-code-wrap") === "1") {
        root.querySelectorAll("pre.code-pre").forEach((pre) => {
          pre.classList.add("code-wrap-on");
          const btn = pre.closest(".code-block")?.querySelector<HTMLElement>("[data-wrap]");
          btn?.setAttribute("aria-pressed", "true");
        });
      }
    } catch {
      /* ignore */
    }

    root.addEventListener("click", onCopy);
    root.addEventListener("click", onWrap);
    return () => {
      root.removeEventListener("click", onCopy);
      root.removeEventListener("click", onWrap);
    };
  }, [copySuccess, copyFailed]);

  // Lightbox
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".prose-article");
    if (!root) return;
    let overlay: HTMLElement | null = null;
    let currentIdx = 0;
    const images = () => [...root.querySelectorAll<HTMLImageElement>("figure img, p img")];

    const close = () => {
      overlay?.remove();
      overlay = null;
      document.body.style.overflow = "";
    };

    const show = (idx: number) => {
      const list = images();
      if (list.length === 0) return;
      currentIdx = (idx + list.length) % list.length;
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "lightbox";
        overlay.addEventListener("click", (e) => {
          if (e.target === overlay) close();
        });
        document.body.appendChild(overlay);
        document.body.style.overflow = "hidden";
      }
      const img = list[currentIdx];
      overlay.innerHTML = "";
      const clone = document.createElement("img");
      clone.src = img.src;
      clone.alt = img.alt;
      if (list.length > 1) {
        const hint = document.createElement("span");
        hint.className = "lightbox-counter meta-mono";
        hint.textContent = `${currentIdx + 1} / ${list.length}`;
        overlay.appendChild(hint);
      }
      overlay.appendChild(clone);
    };

    const onClick = (e: Event) => {
      const img = (e.target as HTMLElement).closest("img");
      if (!img || img.closest(".lightbox")) return;
      const list = images();
      show(list.indexOf(img as HTMLImageElement));
    };

    const onKey = (e: KeyboardEvent) => {
      if (!overlay) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(currentIdx + 1);
      if (e.key === "ArrowLeft") show(currentIdx - 1);
    };

    root.addEventListener("click", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      root.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKey);
      close();
    };
  }, []);

  // Mermaid 渲染（存在图块才加载，主题切换重绘）
  useEffect(() => {
    if (!hasMermaid) return;
    let disposed = false;
    const blocks = [...document.querySelectorAll<HTMLElement>("[data-mermaid]")];

    const render = async (theme: string) => {
      const mermaid = (await import("mermaid")).default;
      if (disposed) return;
      mermaid.initialize({
        startOnLoad: false,
        theme: theme === "dark" ? "dark" : "default",
        fontFamily: "var(--font-mono), monospace",
        // Reader Polish v1.0：显式提升连线/文字对比（默认 dark 主题 ER 连线过暗）
        themeVariables:
          theme === "dark"
            ? {
                background: "transparent",
                primaryColor: "#2a2d35",
                primaryTextColor: "#e6e8ee",
                primaryBorderColor: "#6b7385",
                lineColor: "#9aa3b5",
                textColor: "#d6dae4",
                edgeLabelBackground: "#20242c",
                clusterBkg: "#232630",
                clusterBorder: "#4a5162",
              }
            : {
                background: "transparent",
                primaryColor: "#f0f0ec",
                primaryTextColor: "#24292f",
                primaryBorderColor: "#8a94a8",
                lineColor: "#5b6474",
                textColor: "#374151",
                edgeLabelBackground: "#ffffff",
              },
      });
      for (const [i, block] of blocks.entries()) {
        const source = decodeURIComponent(block.dataset.mermaid ?? "");
        if (!source) continue;
        try {
          const { svg } = await mermaid.render(`ds-mermaid-${theme}-${i}`, source);
          if (disposed) return;
          block.innerHTML = svg;
        } catch {
          // 渲染失败保留 fallback 源码
        }
      }
    };

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const stored = localStorage.getItem("theme");
    const initialDark =
      stored === "dark" ||
      (!stored && mq.matches) ||
      document.documentElement.classList.contains("dark");
    render(initialDark ? "dark" : "default");

    const observer = new MutationObserver(() => {
      const dark = document.documentElement.classList.contains("dark");
      render(dark ? "dark" : "default");
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [hasMermaid]);

  return null;
}
