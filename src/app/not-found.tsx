import { Crosshair } from "@/components/common/crosshair";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="meta-mono flex items-center gap-2">
        <Crosshair />
        404 · NOT FOUND
      </p>
      <h1 className="mt-4 font-mono text-5xl font-bold tracking-tight">404</h1>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-secondary">
        这个坐标上没有内容——它可能被移动，或者从未存在过。
      </p>

      <form action="/search" role="search" className="mt-8 flex w-full max-w-sm gap-2.5">
        <Input
          type="search"
          name="q"
          placeholder="搜索文章…"
          aria-label="搜索文章"
          className="h-10 flex-1"
        />
        <Button type="submit" size="lg" className="h-10 px-4">
          搜索
        </Button>
      </form>

      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:border-border-strong hover:bg-accent-subtle"
        >
          回到首页
        </Link>
        <Link
          href="/articles"
          className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:border-border-strong hover:bg-accent-subtle"
        >
          浏览全部文章
        </Link>
      </div>
    </main>
  );
}
