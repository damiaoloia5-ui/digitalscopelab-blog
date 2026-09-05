"use client";

import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { mainNav, siteConfig } from "@/lib/config";
import { cn } from "cn";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-50 border-b bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-14 items-center justify-between gap-4 md:h-16">
        <div className="flex min-w-0 items-center gap-8">
          <Link
            href="/"
            className="group flex items-center gap-2 font-semibold tracking-tight"
          >
            <span className="text-foreground transition-colors group-hover:text-accent">
              DigitalScope
            </span>
            <span className="font-mono text-sm font-normal text-muted-foreground">
              Blog
            </span>
          </Link>

          <nav aria-label="主导航" className="hidden items-center gap-6 md:flex">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={cn(
                  "text-sm font-medium transition-colors duration-(--duration-fast)",
                  isActive(pathname, item.href)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.title}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className={cn(
              "hidden h-8 items-center gap-2 rounded-md border bg-surface px-3 text-sm text-muted-foreground",
              "sm:flex sm:w-52 lg:w-64",
              "transition-colors duration-(--duration-fast) hover:border-border-strong hover:text-foreground",
              "focus-visible:outline-2 focus-visible:outline-ring"
            )}
          >
            <Search className="size-3.5" />
            <span className="flex-1 text-left">搜索文章…</span>
            <kbd className="meta-mono rounded-xs border bg-muted px-1.5 py-0.5 !text-[0.65rem]">
              ⌘K
            </kbd>
          </button>
          <button
            type="button"
            aria-label="搜索"
            className="inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground sm:hidden"
          >
            <Search className="size-4" />
          </button>

          <ThemeToggle />

          <a
            href={siteConfig.author.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden font-mono text-xs text-muted-foreground transition-colors hover:text-foreground md:inline"
          >
            GitHub↗
          </a>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "关闭菜单" : "打开菜单"}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="移动端导航"
          className="border-t bg-background md:hidden"
        >
          <div className="container-page flex flex-col py-2">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={cn(
                  "-mx-4 rounded-md px-4 py-3 text-sm font-medium",
                  isActive(pathname, item.href)
                    ? "bg-accent-subtle text-foreground"
                    : "text-muted-foreground"
                )}
              >
                {item.title}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
