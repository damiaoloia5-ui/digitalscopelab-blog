"use client";

import { useEffect } from "react";
import type { TableOfContentsItem } from "@/types/content";

/**
 * TOC 滚动同步：IntersectionObserver 追踪当前章节，
 * 高亮桌面右栏与移动折叠目录中的对应链接。
 */
export function TocSync({ items }: { items: TableOfContentsItem[] }) {
  useEffect(() => {
    if (items.length === 0) return;

    const links = new Map<string, HTMLElement[]>();
    for (const item of items) {
      const found = document.querySelectorAll<HTMLElement>(
        `a.toc-link[href="#${CSS.escape(item.id)}"]`
      );
      links.set(item.id, [...found]);
    }

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (headings.length === 0) return;

    let activeId = headings[0]?.id;

    const setActive = (id: string) => {
      activeId = id;
      for (const [itemId, els] of links) {
        const isActive = itemId === id;
        for (const el of els) {
          el.classList.toggle("toc-active", isActive);
          if (isActive) el.setAttribute("aria-current", "location");
          else el.removeAttribute("aria-current");
        }
      }
    };

    setActive(activeId);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          setActive(entry.target.id);
        }
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 }
    );

    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
