/**
 * UI 词典（Ecosystem v1 / Phase 8B 双语站点框架）。
 *
 * - `zhCN` 是 schema 定义方；`enUS` 用 `satisfies` 对齐，键缺失会在编译期报错。
 * - 只覆盖**站点级界面文案**；文章/系列/项目等内容级 locale 由
 *   ContentRepository 按语言分库过滤（见 src/lib/content-repository/），
 *   绝不做机器假翻译。
 * - 品牌名（DigitalScope Blog）与 ER/UML 等术语不翻译；
 *   Section Label（Featured/Latest/…）为设计语言，双语保持一致。
 */
export type Locale = "zh-CN" | "en-US";

export const zhCN = {
  site: {
    name: "DigitalScope Blog",
    title: "DigitalScope Blog — Engineering · Software · AI · Notes",
    description: "记录开发、学习与构建产品的过程。",
    skipToContent: "跳到正文",
    ogTagline: "blog.digitalscopelab — 记录开发、学习与构建",
  },

  nav: {
    articles: "Articles",
    series: "Series",
    devlogs: "Devlogs",
    notes: "Notes",
    archive: "Archive",
    about: "About",
  },

  header: {
    primaryNavAria: "主导航",
    mobileNavAria: "移动端导航",
    openMenu: "打开菜单",
    navMenuDescription: "导航菜单",
    searchIconLabel: "搜索文章",
    searchLabel: "搜索文章（⌘K）",
    searchPlaceholder: "搜索文章…",
    github: "GitHub ↗",
    /** 语言切换（Reader Polish v1.0）：展示目标语言名 */
    languageTo: "English",
    languageSwitchAria: "切换到英文（English）",
  },

  footer: {
    sectionsNavAria: "页脚导航",
    externalNavAria: "外部链接",
    sections: "Sections",
    elsewhere: "Elsewhere",
    email: "Email",
    github: "GitHub ↗",
    copyright: "© 2026 DigitalScope Blog",
    poweredBy: "Powered by Next.js",
  },

  themeToggle: {
    toDark: "切换到深色模式",
    toSystem: "切换到跟随系统",
    toLight: "切换到浅色模式",
    fallback: "切换主题",
  },

  home: {
    heroTitle: "Engineering · Software · AI · Notes",
    heroTagline: "记录开发、学习与构建产品的过程。",
    featuredSr: "Featured",
    featuredLabel: "Featured",
    readLink: "阅读 →",
    latestSr: "Latest Articles",
    latestLabel: "Latest",
    allArticles: "全部文章",
    seriesSr: "Series",
    seriesLabel: "Series",
    seriesProgressAria: (title: string, published: number, total: number) =>
      `${title}：已发布 ${published} / ${total} 章`,
    seriesPublished: (published: number, total: number) =>
      `${published}/${total} 已发布`,
    devlogsSr: "Devlogs",
    devlogsLabel: "Devlogs",
    topicsSr: "Topics",
    topicsLabel: "Topics",
    buildingSr: "Currently Building",
    buildingLabel: "Currently Building",
  },

  articlesPage: {
    label: "Articles",
    title: "全部文章",
    description: "全部技术文章：按时间倒序浏览。",
    postsCount: (n: number) => `${n} posts`,
  },

  notesPage: {
    label: "Notes",
    title: "笔记",
    intro: "比正式文章更轻：踩坑记录、命令速查与短知识。",
    description: "轻量笔记：踩坑、命令与快知识。",
    pinnedAria: "置顶",
  },

  devlogsPage: {
    label: "Devlogs",
    title: "开发日志",
    intro: "记录每个项目的构建过程：做了什么、为什么、下一步。",
    description: "项目开发日志：按项目分组的时间线。",
  },

  seriesPage: {
    label: "Series",
    title: "系列",
    intro: "像读一本书一样连续阅读——每个系列围绕一个主题循序渐进。",
    description: "体系化系列教程：按章节连续阅读。",
    seriesProgressAria: (title: string, published: number, total: number) =>
      `${title}：已发布 ${published} / ${total} 章`,
    seriesPublished: (published: number, total: number) =>
      `${published}/${total} 已发布`,
    readLink: "阅读 →",
  },

  seriesDetail: {
    label: "Series",
    /** generateMetadata 标题后缀 */
    titleSuffix: "（系列）",
    crumbHome: "首页",
    crumbSeries: "系列",
    partsLabel: (total: number) => `Series · ${total} PARTS`,
    progressAria: (published: number, total: number) =>
      `已发布 ${published} / ${total}`,
    published: (published: number, total: number) =>
      `${published}/${total} 已发布`,
    startReading: "开始阅读",
    restart: "从头读起",
    comingSoon: "即将推出",
    completed: "系列已完结",
    chapterPublished: "Published",
  },

  projectsPage: {
    label: "Projects",
    title: "项目",
    intro: "Currently building——每个项目都有对应的 Devlog 时间线。",
    description: "正在构建的项目。",
    status: { ACTIVE: "进行中", PAUSED: "暂停", COMPLETED: "已完成" },
    devlogCount: (n: number) => `${n} devlogs`,
    latestPrefix: "最近",
  },

  projectDetail: {
    label: "Project",
    startedAt: (date: string) => `始于 ${date}`,
    devlogCount: (n: number) => `${n} devlogs`,
    devlogTimeline: "Devlog Timeline",
    noDevlogs: "尚未发布开发日志。",
  },

  categoriesPage: {
    label: "Categories",
    title: "分类",
    description: "全部分类。",
    tagsHintPrefix: "查看标签索引请访问",
    tagsHintSuffix: "。",
  },

  categoryDetail: {
    label: "Category",
    title: (name: string) => `分类：${name}`,
    descriptionFallback: (name: string) => `分类 ${name} 下的全部内容。`,
    postsCount: (n: number) => `${n} posts`,
  },

  tagsPage: {
    label: "Topics & Tags",
    title: "标签",
    description: "全部标签索引。",
  },

  tagDetail: {
    label: "Tag",
    title: (name: string) => `#${name}`,
    titleMeta: (name: string) => `标签：${name}`,
    descriptionFallback: (name: string) => `标签 ${name} 下的全部内容。`,
    postsCount: (n: number) => `${n} posts`,
  },

  archivePage: {
    label: "Archive",
    title: "归档",
    description: "按年月浏览全部内容。",
    yearAria: (year: string) => `${year} 年`,
    postsCount: (n: number) => `${n} posts`,
  },

  aboutPage: {
    label: "About",
    title: "关于",
    description: "关于 DigitalScope Blog 与作者。",
    paragraphs: [
      "记录开发、学习与构建产品的过程。这里写长期主义的技术内容：完整踩坑过程、可复现的配置、系列教程与开发日志。",
      "目前关注：服务端工程、前端体验、AI 应用与开发者工具。内容按 Series 组织成体系，按 Topic 浏览主题，也可以用 ⌘K 直接搜索。",
    ],
  },

  searchPage: {
    label: "Search",
    title: "搜索",
    description: "搜索 DigitalScope Blog 的文章、系列与标签。",
  },

  /** 搜索 UI（⌘K Command Palette + /search 页共用） */
  searchUi: {
    dialogAria: "搜索 DigitalScope Blog",
    placeholder: "搜索文章、系列、标签…",
    inputAria: "搜索关键词",
    typeToSearch: "输入关键词开始搜索",
    selectHint: "选择",
    openHint: "打开",
    closeHint: "关闭",
    noResults: (query: string) => `没有找到「${query}」`,
    paletteViewAll: "在搜索页查看全部 →",
    paletteAllResults: "全部结果 →",
    pagePlaceholder: "输入关键词，如 nginx、系列、部署…",
    pageInputAria: "搜索文章",
    initialTitle: "输入关键词开始搜索",
    initialDescription:
      "支持标题、摘要、正文、分类与标签匹配。也可以按 ⌘K 唤起快捷搜索。",
    noResultsDescription: "换个关键词试试，或浏览全部文章。",
    browseAll: "浏览全部文章",
    resultsCount: (n: number, query: string) => `${n} 条结果 · “${query}”`,
  },

  /** 文章阅读内核（PostView / TOC / 代码增强） */
  post: {
    breadcrumbAria: "面包屑",
    postNavAria: "文章导航",
    home: "首页",
    sectionArticle: "文章",
    sectionNote: "Notes",
    sectionDevlog: "Devlogs",
    projectCrumbFallback: "项目",
    publishedOn: (date: string) => `${date} 发布`,
    updatedOn: (date: string) => `${date} 更新`,
    lastUpdated: (date: string) => `最后更新于 ${date}`,
    tocAria: "本文目录",
    tocToggle: (n: number) => `☰ 本文目录（${n} 节）`,
    copySuccess: "已复制 ✓",
    copyFailed: "复制失败",
    seriesPrev: "上一章",
    seriesNext: "下一章",
    seriesNextComingSoon: "下一章即将推出",
    prev: "上一篇",
    next: "下一篇",
    relatedLabel: "Related",
    /** 对侧语言真实译文入口（无对照不渲染） */
    readTranslation: "Read in English",
  },

  /** 列表空态（en-US 内容为空时的诚实降级 + 中文树回链） */
  empty: {
    title: "暂无内容",
    description: "这里还没有发布任何内容——稍后再来看看。",
    viewChinese: "浏览全部文章",
  },

  notFound: {
    description: "这个坐标上没有内容——它可能被移动，或者从未存在过。",
    searchPlaceholder: "搜索文章…",
    searchAria: "搜索文章",
    searchButton: "搜索",
    backHome: "回到首页",
    browseAll: "浏览全部文章",
  },

  ogAlt: "文章分享卡",
};

export type Dictionary = typeof zhCN;

export const enUS = {
  site: {
    name: "DigitalScope Blog",
    title: "DigitalScope Blog — Engineering · Software · AI · Notes",
    description: "Notes on building, learning, and shipping software.",
    skipToContent: "Skip to content",
    ogTagline: "blog.digitalscopelab — building, learning, shipping",
  },

  nav: {
    articles: "Articles",
    series: "Series",
    devlogs: "Devlogs",
    notes: "Notes",
    archive: "Archive",
    about: "About",
  },

  header: {
    primaryNavAria: "Primary navigation",
    mobileNavAria: "Mobile navigation",
    openMenu: "Open menu",
    navMenuDescription: "Navigation menu",
    searchIconLabel: "Search posts",
    searchLabel: "Search posts (⌘K)",
    searchPlaceholder: "Search posts…",
    github: "GitHub ↗",
    /** 语言切换（Reader Polish v1.0）：展示目标语言名 */
    languageTo: "中文",
    languageSwitchAria: "Switch to Chinese（中文）",
  },

  footer: {
    sectionsNavAria: "Footer navigation",
    externalNavAria: "External links",
    sections: "Sections",
    elsewhere: "Elsewhere",
    email: "Email",
    github: "GitHub ↗",
    copyright: "© 2026 DigitalScope Blog",
    poweredBy: "Powered by Next.js",
  },

  themeToggle: {
    toDark: "Switch to dark mode",
    toSystem: "Switch to system theme",
    toLight: "Switch to light mode",
    fallback: "Switch theme",
  },

  home: {
    heroTitle: "Engineering · Software · AI · Notes",
    heroTagline: "Notes on building, learning, and shipping software.",
    featuredSr: "Featured",
    featuredLabel: "Featured",
    readLink: "Read →",
    latestSr: "Latest Articles",
    latestLabel: "Latest",
    allArticles: "All articles",
    seriesSr: "Series",
    seriesLabel: "Series",
    seriesProgressAria: (title: string, published: number, total: number) =>
      `${title}: ${published} / ${total} chapters published`,
    seriesPublished: (published: number, total: number) =>
      `${published}/${total} published`,
    devlogsSr: "Devlogs",
    devlogsLabel: "Devlogs",
    topicsSr: "Topics",
    topicsLabel: "Topics",
    buildingSr: "Currently Building",
    buildingLabel: "Currently Building",
  },

  articlesPage: {
    label: "Articles",
    title: "All Articles",
    description: "Every technical post, newest first.",
    postsCount: (n: number) => `${n} posts`,
  },

  notesPage: {
    label: "Notes",
    title: "Notes",
    intro: "Lighter than full articles: pitfalls, command lookups, and quick knowledge.",
    description: "Lightweight notes: pitfalls, commands, and quick references.",
    pinnedAria: "Pinned",
  },

  devlogsPage: {
    label: "Devlogs",
    title: "Devlogs",
    intro: "How each project is built: what was done, why, and what's next.",
    description: "Project development logs, grouped by project.",
  },

  seriesPage: {
    label: "Series",
    title: "Series",
    intro: "Read like a book — each series walks through one topic step by step.",
    description: "Structured series and tutorials, read chapter by chapter.",
    seriesProgressAria: (title: string, published: number, total: number) =>
      `${title}: ${published} / ${total} chapters published`,
    seriesPublished: (published: number, total: number) =>
      `${published}/${total} published`,
    readLink: "Read →",
  },

  seriesDetail: {
    label: "Series",
    titleSuffix: " (Series)",
    crumbHome: "Home",
    crumbSeries: "Series",
    partsLabel: (total: number) => `Series · ${total} PARTS`,
    progressAria: (published: number, total: number) =>
      `${published} / ${total} published`,
    published: (published: number, total: number) =>
      `${published}/${total} published`,
    startReading: "Start reading",
    restart: "Read from the start",
    comingSoon: "Coming soon",
    completed: "Series completed",
    chapterPublished: "Published",
  },

  projectsPage: {
    label: "Projects",
    title: "Projects",
    intro: "Currently building — each project has its own Devlog timeline.",
    description: "What's being built.",
    status: { ACTIVE: "Active", PAUSED: "Paused", COMPLETED: "Completed" },
    devlogCount: (n: number) => `${n} devlogs`,
    latestPrefix: "Latest",
  },

  projectDetail: {
    label: "Project",
    startedAt: (date: string) => `Started ${date}`,
    devlogCount: (n: number) => `${n} devlogs`,
    devlogTimeline: "Devlog Timeline",
    noDevlogs: "No devlogs yet.",
  },

  categoriesPage: {
    label: "Categories",
    title: "Categories",
    description: "All categories.",
    tagsHintPrefix: "For the tag index, see",
    tagsHintSuffix: ".",
  },

  categoryDetail: {
    label: "Category",
    title: (name: string) => `Category: ${name}`,
    descriptionFallback: (name: string) => `All content in category ${name}.`,
    postsCount: (n: number) => `${n} posts`,
  },

  tagsPage: {
    label: "Topics & Tags",
    title: "Tags",
    description: "All tags.",
  },

  tagDetail: {
    label: "Tag",
    title: (name: string) => `#${name}`,
    titleMeta: (name: string) => `Tag: ${name}`,
    descriptionFallback: (name: string) => `All content tagged ${name}.`,
    postsCount: (n: number) => `${n} posts`,
  },

  archivePage: {
    label: "Archive",
    title: "Archive",
    description: "Browse everything by year and month.",
    yearAria: (year: string) => year,
    postsCount: (n: number) => `${n} posts`,
  },

  aboutPage: {
    label: "About",
    title: "About",
    description: "About DigitalScope Blog and its author.",
    paragraphs: [
      "Notes on building, learning, and shipping software — full troubleshooting walkthroughs, reproducible configurations, structured series, and devlogs.",
      "Current focus: backend engineering, frontend experience, AI applications, and developer tools. Content is organized into Series, browsable by Topic, or searchable with ⌘K. English articles are on the way — the full library is currently published in Chinese.",
    ],
  },

  searchPage: {
    label: "Search",
    title: "Search",
    description: "Search DigitalScope Blog posts, series, and tags.",
  },

  searchUi: {
    dialogAria: "Search DigitalScope Blog",
    placeholder: "Search posts, series, tags…",
    inputAria: "Search keywords",
    typeToSearch: "Type to start searching",
    selectHint: "Select",
    openHint: "Open",
    closeHint: "Close",
    noResults: (query: string) => `No results for “${query}”`,
    paletteViewAll: "View all results on the search page →",
    paletteAllResults: "All results →",
    pagePlaceholder: "Try keywords like nginx, deploy, series…",
    pageInputAria: "Search posts",
    initialTitle: "Type to start searching",
    initialDescription:
      "Matches titles, descriptions, body text, categories, and tags. Press ⌘K for quick search.",
    noResultsDescription: "Try different keywords, or browse all posts.",
    browseAll: "Browse all posts",
    resultsCount: (n: number, query: string) => `${n} results · “${query}”`,
  },

  post: {
    breadcrumbAria: "Breadcrumb",
    postNavAria: "Post navigation",
    home: "Home",
    sectionArticle: "Article",
    sectionNote: "Notes",
    sectionDevlog: "Devlogs",
    projectCrumbFallback: "Project",
    publishedOn: (date: string) => `Published ${date}`,
    updatedOn: (date: string) => `Updated ${date}`,
    lastUpdated: (date: string) => `Last updated ${date}`,
    tocAria: "On this page",
    tocToggle: (n: number) => `☰ On this page (${n} sections)`,
    copySuccess: "Copied ✓",
    copyFailed: "Copy failed",
    seriesPrev: "Previous chapter",
    seriesNext: "Next chapter",
    seriesNextComingSoon: "Next chapter coming soon",
    prev: "Previous post",
    next: "Next post",
    relatedLabel: "Related",
    /** 对侧语言真实译文入口（无对照不渲染） */
    readTranslation: "阅读中文版",
  },

  empty: {
    title: "No English posts yet",
    description:
      "This section has no English content yet. The full library is published in Chinese.",
    viewChinese: "中文内容见 / Browse in Chinese",
  },

  notFound: {
    description: "Nothing at these coordinates — it may have moved, or never existed.",
    searchPlaceholder: "Search posts…",
    searchAria: "Search posts",
    searchButton: "Search",
    backHome: "Back to home",
    browseAll: "Browse all posts",
  },

  ogAlt: "Article share card",
} satisfies Dictionary;

const dictionaries: Record<Locale, Dictionary> = {
  "zh-CN": zhCN,
  "en-US": enUS,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
