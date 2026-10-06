import Link from "next/link";
import { ecoFooterGroups, ecoFooterLabel } from "@/lib/eco-footer";
import { mainNav, siteConfig } from "@/lib/config";
import { getDictionary, type Locale } from "@/lib/i18n/dictionaries";
import { localePath } from "@/lib/i18n/routing";

interface SiteFooterProps {
  locale: Locale;
}

/** 站点页脚（Phase 8B：按 locale 解析词典，链接按 locale 树生成前缀） */
export function SiteFooter({ locale }: SiteFooterProps) {
  const dict = getDictionary(locale);
  const aboutHref = localePath(locale, "/about");

  return (
    <footer className="no-print border-t">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-[2fr_1fr_1fr] lg:grid-cols-[2fr_1fr_1fr_1.2fr]">
        <div className="max-w-xs">
          <p className="font-semibold">
            DigitalScope{" "}
            <span className="font-mono text-sm font-normal text-muted-foreground">
              Blog
            </span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {dict.site.description}
          </p>
        </div>

        <nav aria-label={dict.footer.sectionsNavAria}>
          <p className="meta-mono uppercase">{dict.footer.sections}</p>
          <ul className="mt-4 space-y-2.5">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={localePath(locale, item.href)}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {dict.nav[item.key]}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={aboutHref}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {dict.nav.about}
              </Link>
            </li>
            <li>
              <Link
                href={localePath(locale, "/guestbook")}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {locale === "zh-CN" ? "留言板" : "Guestbook"}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={dict.footer.externalNavAria}>
          <p className="meta-mono uppercase">{dict.footer.elsewhere}</p>
          <ul className="mt-4 space-y-2.5">
            <li>
              <a
                href={siteConfig.author.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {dict.footer.github}
              </a>
            </li>
            {/* Phase 6.3.1：占位邮箱移除——真实邮箱启用前不出假联系方式（RSS 入口见下方） */}
            <li>
              <a
                href="/rss.xml"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {dict.footer.rss}
              </a>
            </li>
          </ul>
        </nav>

        {/* W1.1/Task B：统一生态 Footer（契约镜像；SSG 静态生产链接，新标签） */}
        <nav aria-label={dict.footer.ecosystemNavAria}>
          <p className="meta-mono uppercase">{dict.footer.ecosystem}</p>
          <div className="mt-4 space-y-3">
            {ecoFooterGroups.map((group) => (
              <div key={group.id}>
                <p className="text-xs text-muted-foreground/70">
                  {ecoFooterLabel(group, locale)}
                </p>
                <ul className="mt-1 space-y-1.5">
                  {group.links.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {ecoFooterLabel(link, locale)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>
      </div>

      <div className="border-t">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-5">
          <p className="meta-mono">{dict.footer.copyright}</p>
          <p className="meta-mono">{dict.footer.poweredBy}</p>
        </div>
      </div>
    </footer>
  );
}
