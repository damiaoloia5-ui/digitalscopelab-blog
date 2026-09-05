import Link from "next/link";
import { mainNav, siteConfig } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="no-print border-t">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-xs">
          <p className="font-semibold">
            DigitalScope{" "}
            <span className="font-mono text-sm font-normal text-muted-foreground">
              Blog
            </span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {siteConfig.description}
          </p>
        </div>

        <nav aria-label="页脚导航">
          <p className="meta-mono uppercase">Sections</p>
          <ul className="mt-4 space-y-2.5">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.title}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/about"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                About
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="外部链接">
          <p className="meta-mono uppercase">Elsewhere</p>
          <ul className="mt-4 space-y-2.5">
            <li>
              <a
                href={siteConfig.author.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                GitHub ↗
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.author.email}`}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Email
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-5">
          <p className="meta-mono">© 2026 DigitalScope Blog</p>
          <p className="meta-mono">Powered by Next.js</p>
        </div>
      </div>
    </footer>
  );
}
