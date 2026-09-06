import { Crosshair } from "@/components/common/crosshair";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { zhCN } from "@/lib/i18n/dictionaries";
import Link from "next/link";

/** 404 页（根级，zh 文案；en 树未命中路径同样落到这里——见 Phase 8B 说明） */
export default function NotFound() {
  const dict = zhCN.notFound;

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="meta-mono flex items-center gap-2">
        <Crosshair />
        404 · NOT FOUND
      </p>
      <h1 className="mt-4 font-mono text-5xl font-bold tracking-tight">404</h1>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-secondary">
        {dict.description}
      </p>

      <form action="/search" role="search" className="mt-8 flex w-full max-w-sm gap-2.5">
        <Input
          type="search"
          name="q"
          placeholder={dict.searchPlaceholder}
          aria-label={dict.searchAria}
          className="h-10 flex-1"
        />
        <Button type="submit" size="lg" className="h-10 px-4">
          {dict.searchButton}
        </Button>
      </form>

      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:border-border-strong hover:bg-accent-subtle"
        >
          {dict.backHome}
        </Link>
        <Link
          href="/articles"
          className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:border-border-strong hover:bg-accent-subtle"
        >
          {dict.browseAll}
        </Link>
      </div>
    </main>
  );
}
