import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SiteShell } from "@/components/layout/site-shell";
import { enUS } from "@/lib/i18n/dictionaries";

/**
 * en-US 树 layout（Phase 8B）：URL /en/...。
 * 根 layout（<html lang="zh-CN">）保持不动；此处用嵌套 div 的 lang 属性
 * 为英文子树提供正确语言语义（继承沿 DOM 生效）。
 * 同时提供英文站点级 metadata 兜底（twitter / og 的 description
 * 在根 layout 是中文，en 子树页面不逐页设置时回链到这里的英文值）。
 */
export const metadata: Metadata = {
  description: enUS.site.description,
  openGraph: {
    locale: "en_US",
    description: enUS.site.description,
  },
  twitter: {
    description: enUS.site.description,
  },
};

export default function EnLayout({ children }: { children: ReactNode }) {
  return (
    <div lang="en-US" className="flex flex-1 flex-col">
      <SiteShell locale="en-US">{children}</SiteShell>
    </div>
  );
}
