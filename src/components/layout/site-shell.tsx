import type { ReactNode } from "react";
import { AnnouncementBanner } from "@/components/article/announcement-banner";
import { CommandPalette } from "@/components/common/command-palette";
import { PlatformNoticeBar } from "@/components/layout/platform-notice-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { getSwitchMap } from "@/lib/i18n/counterparts";

interface SiteShellProps {
  locale: Locale;
  children: ReactNode;
}

/**
 * 公开站点外壳（Phase 8B）：skip link + Header + main + Footer + ⌘K。
 * zh 树 ((public)/layout) 与 en 树 (en/layout) 分别传 locale。
 * 词典含模板函数，不可跨 Server→Client 边界传参，
 * 因此子组件统一按 locale 在各自侧解析词典。
 *
 * Reader Polish v1.0：构建期取语言对照路由表供 Header 切换器做路由保持。
 */
export async function SiteShell({ locale, children }: SiteShellProps) {
  const dict = getDictionary(locale);
  const switchMap = await getSwitchMap();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        {dict.site.skipToContent}
      </a>
      <PlatformNoticeBar />
      <SiteHeader locale={locale} switchMap={switchMap} />
      <div className="container-page pt-4">
        <AnnouncementBanner />
      </div>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter locale={locale} />
      <CommandPalette locale={locale} />
    </>
  );
}
