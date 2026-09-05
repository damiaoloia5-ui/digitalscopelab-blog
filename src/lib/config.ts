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

export const mainNav = [
  { title: "Articles", href: "/articles" },
  { title: "Series", href: "/series" },
  { title: "Devlogs", href: "/devlogs" },
  { title: "Notes", href: "/notes" },
  { title: "Archive", href: "/archive" },
] as const;
