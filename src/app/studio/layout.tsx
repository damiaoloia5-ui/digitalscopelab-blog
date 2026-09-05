import { ThemeToggle } from "@/components/common/theme-toggle";
import Link from "next/link";

/**
 * Writing Studio 骨架（AUTHORING_EXPERIENCE §2）。
 * 认证、编辑器与数据在 Phase 4 接入；本布局不挂站点 Header。
 */
export default function StudioLayout({
  children,
}: LayoutProps<"/studio">) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur-md">
        <div className="container-page flex h-14 items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="meta-mono hover:text-foreground"
            >
              ← 站点
            </Link>
            <span aria-hidden className="text-border-strong">
              /
            </span>
            <span className="font-semibold tracking-tight">
              DigitalScope{" "}
              <span className="font-mono text-sm font-normal text-muted-foreground">
                Studio
              </span>
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>
      <main className="container-page max-w-3xl py-12">{children}</main>
    </div>
  );
}
