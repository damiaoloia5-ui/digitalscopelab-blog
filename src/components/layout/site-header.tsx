"use client";

import { Menu, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { SearchTrigger } from "@/components/common/search-trigger";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { mainNav, siteConfig } from "@/lib/config";
import { cn } from "cn";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="no-print sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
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
          <SearchTrigger className="hidden sm:flex" />

          <Link
            href="/search"
            aria-label="搜索文章"
            className="inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground sm:hidden"
          >
            <Search className="size-4" />
          </Link>

          <ThemeToggle />

          <a
            href={siteConfig.author.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden font-mono text-xs text-muted-foreground transition-colors hover:text-foreground md:inline"
          >
            GitHub↗
          </a>

          <Sheet>
            <SheetTrigger
              className="inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground md:hidden"
              aria-label="打开菜单"
            >
              <Menu className="size-4" />
            </SheetTrigger>
            <SheetContent side="right" className="w-80 gap-0 p-0">
              <SheetHeader className="border-b">
                <SheetTitle>
                  DigitalScope{" "}
                  <span className="font-mono text-sm font-normal text-muted-foreground">
                    Blog
                  </span>
                </SheetTitle>
                <SheetDescription className="sr-only">导航菜单</SheetDescription>
              </SheetHeader>
              <nav aria-label="移动端导航" className="flex flex-col p-2">
                {mainNav.map((item) => (
                  <SheetClose key={item.href} asChild>
                    <Link
                      href={item.href}
                      aria-current={isActive(pathname, item.href) ? "page" : undefined}
                      className={cn(
                        "rounded-md px-4 py-3 text-sm font-medium",
                        isActive(pathname, item.href)
                          ? "bg-accent-subtle text-foreground"
                          : "text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground"
                      )}
                    >
                      {item.title}
                    </Link>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <Link
                    href="/about"
                    className="rounded-md px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground"
                  >
                    About
                  </Link>
                </SheetClose>
              </nav>
              <div className="mt-auto border-t p-4">
                <a
                  href={siteConfig.author.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="meta-mono hover:text-foreground"
                >
                  GitHub ↗
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
