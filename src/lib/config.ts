export const siteConfig = {
  name: "DigitalScope Blog",
  title: "DigitalScope Blog — Engineering · Software · AI · Notes",
  description: "记录开发、学习与构建产品的过程。",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://blog.example.com",
  locale: "zh-CN",
  author: {
    name: "DigitalScope",
    bio: "Full-stack developer. 写代码，也写字。",
    github: "https://github.com/digitalscopelab",
    email: "hello@example.com",
  },
} as const;

/** 主导航：key 用于查词典（Phase 8B），title 为词典对齐前的展示兜底 */
export const mainNav = [
  { key: "articles", title: "Articles", href: "/articles" },
  { key: "series", title: "Series", href: "/series" },
  { key: "devlogs", title: "Devlogs", href: "/devlogs" },
  { key: "notes", title: "Notes", href: "/notes" },
  { key: "archive", title: "Archive", href: "/archive" },
] as const;

export type MainNavKey = (typeof mainNav)[number]["key"];
