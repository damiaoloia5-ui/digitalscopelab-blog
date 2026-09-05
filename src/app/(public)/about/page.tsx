import { SectionLabel } from "@/components/common/section-label";
import { siteConfig } from "@/lib/config";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "关于 DigitalScope Blog 与作者。",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container-page max-w-2xl py-14 md:py-16">
      <SectionLabel>About</SectionLabel>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">关于</h1>

      <div className="prose-article mt-8">
        <p>
          {siteConfig.description}
          这里写长期主义的技术内容：完整踩坑过程、可复现的配置、系列教程与开发日志。
        </p>
        <p>
          目前关注：服务端工程、前端体验、AI 应用与开发者工具。
          内容按 Series 组织成体系，按 Topic 浏览主题，也可以用
          ⌘K 直接搜索。
        </p>
      </div>

      <p className="meta-mono mt-10">
        <a href={`mailto:${siteConfig.author.email}`} className="hover:text-foreground">
          {siteConfig.author.email}
        </a>
        {" / "}
        <a
          href={siteConfig.author.github}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground"
        >
          GitHub ↗
        </a>
      </p>
    </div>
  );
}
