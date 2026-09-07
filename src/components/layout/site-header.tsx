"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageSwitcher } from "@/components/common/language-switcher";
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
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath } from "@/lib/i18n/routing";
import { cn } from "cn";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface SiteHeaderProps {
  locale: Locale;
  /** 构建期语言对照路由表（SiteShell 注入，路由保持用） */
  switchMap: Record<string, string>;
}

/** 站点页头（Phase 8B：按 locale 解析词典，链接按 locale 树生成前缀） */
export function SiteHeader({ locale, switchMap }: SiteHeaderProps) {
  const dict = getDictionary(locale);
  const pathname = usePathname();

  const items = mainNav.map((item) => ({
    key: item.key,
    href: localePath(locale, item.href),
    label: dict.nav[item.key],
  }));
  const aboutHref = localePath(locale, "/about");
  const homeHref = localePath(locale, "/");

  return (
    <header className="no-print sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-14 items-center justify-between gap-4 md:h-16">
        <div className="flex min-w-0 items-center gap-8">
          <Link
            href={homeHref}
            className="group flex items-center gap-2 font-semibold tracking-tight"
          >
            <span className="text-foreground transition-colors group-hover:text-accent">
              DigitalScope
            </span>
            <span className="font-mono text-sm font-normal text-muted-foreground">
              Blog
            </span>
          </Link>

          <nav
            aria-label={dict.header.primaryNavAria}
            className="hidden items-center gap-6 md:flex"
          >
            {items.map((item) => (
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
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5">
          <SearchTrigger
            className="hidden sm:flex"
            ariaLabel={dict.header.searchLabel}
            label={dict.header.searchPlaceholder}
          />
          <span className="sm:hidden">
            <SearchTrigger
              variant="icon"
              ariaLabel={dict.header.searchIconLabel}
              label={dict.header.searchPlaceholder}
            />
          </span>

          <ThemeToggle labels={dict.themeToggle} />

          <LanguageSwitcher
            locale={locale}
            switchMap={switchMap}
            targetLabel={dict.header.languageTo}
            ariaLabel={dict.header.languageSwitchAria}
          />

          <a
            href={siteConfig.author.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden font-mono text-xs text-muted-foreground transition-colors hover:text-foreground md:inline"
          >
            {dict.header.github}
          </a>

          <Sheet>
            <SheetTrigger
              className="inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground md:hidden"
              aria-label={dict.header.openMenu}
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
                <SheetDescription className="sr-only">
                  {dict.header.navMenuDescription}
                </SheetDescription>
              </SheetHeader>
              <nav
                aria-label={dict.header.mobileNavAria}
                className="flex flex-col p-2"
              >
                {items.map((item) => (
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
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <Link
                    href={aboutHref}
                    className="rounded-md px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent-subtle hover:text-foreground"
                  >
                    {dict.nav.about}
                  </Link>
                </SheetClose>
              </nav>
              <div className="mt-auto border-t p-2">
                <SheetClose asChild>
                  <LanguageSwitcher
                    locale={locale}
                    switchMap={switchMap}
                    targetLabel={dict.header.languageTo}
                    ariaLabel={dict.header.languageSwitchAria}
                    variant="menu"
                  />
                </SheetClose>
              </div>
              <div className="border-t p-4">
                <a
                  href={siteConfig.author.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="meta-mono hover:text-foreground"
                >
                  {dict.header.github}
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
