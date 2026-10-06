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
    articles: "文章",
    series: "系列",
    devlogs: "开发日志",
    notes: "随记",
    archive: "归档",
    about: "关于",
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
    ecosystemNavAria: "生态导航",
    ecosystem: "生态",
    sections: "栏目",
    elsewhere: "外部链接",
    rss: "RSS",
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
    featuredSr: "精选",
    featuredLabel: "精选",
    viewFeatured: "查看全部精选",
    readLink: "阅读 →",
    latestSr: "最新文章",
    latestLabel: "最新",
    allArticles: "全部文章",
    seriesSr: "系列",
    seriesLabel: "系列",
    seriesProgressAria: (title: string, published: number, total: number) =>
      `${title}：已发布 ${published} / ${total} 章`,
    seriesPublished: (published: number, total: number) =>
      `${published}/${total} 已发布`,
    currentSeriesSr: "进行中的系列",
    currentSeriesLabel: "进行中的系列",
    currentSeriesInProgress: "进行中",
    currentSeriesLatest: "最新系列",
    currentSeriesContinue: "继续阅读",
    contentMapLabel: "探索 · 内容地图",
    timelineLabel: "最新发布",
    kindArticle: "文章",
    kindNote: "随记",
    kindDevlog: "开发日志",
    timelineTitle: "出版时间线",
    devlogsSr: "开发日志",
    devlogsLabel: "开发日志",
    topicsSr: "主题",
    topicsLabel: "主题",
    buildingSr: "正在建设",
    buildingLabel: "正在建设",
  },

  articlesPage: {
    label: "文章",
    title: "全部文章",
    description: "全部技术文章：按时间倒序浏览。",
    postsCount: (n: number) => `${n} posts`,
  },

  notesPage: {
    label: "随记",
    title: "笔记",
    intro: "比正式文章更轻：踩坑记录、命令速查与短知识。",
    description: "轻量笔记：踩坑、命令与快知识。",
    pinnedAria: "置顶",
  },

  devlogsPage: {
    label: "开发日志",
    title: "开发日志",
    intro: "记录每个项目的构建过程：做了什么、为什么、下一步。",
    description: "项目开发日志：按项目分组的时间线。",
  },

  seriesPage: {
    label: "系列",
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
    label: "系列",
    /** generateMetadata 标题后缀 */
    titleSuffix: "（系列）",
    crumbHome: "首页",
    crumbSeries: "系列",
    partsLabel: (total: number) => `Series · ${total} PARTS`,
    progressAria: (published: number, total: number) =>
      `已发布 ${published} / ${total}`,
    /** 跨系列推荐（Phase 6.3.5） */
    nextSeriesLabel: "继续读另一个系列",
    published: (published: number, total: number) =>
      `${published}/${total} 已发布`,
    startReading: "开始阅读",
    restart: "从头读起",
    comingSoon: "即将推出",
    completed: "系列已完结",
    lastUpdatedLabel: "最近更新",
    totalReadingLabel: "累计阅读",
    chapterPublished: "已发布",
  },

  projectsPage: {
    label: "项目",
    title: "项目",
    intro: "Currently building——每个项目都有对应的 Devlog 时间线。",
    description: "正在构建的项目。",
    status: { ACTIVE: "进行中", PAUSED: "暂停", COMPLETED: "已完成" },
    devlogCount: (n: number) => `${n} devlogs`,
    latestPrefix: "最近",
  },

  projectDetail: {
    label: "项目",
    startedAt: (date: string) => `始于 ${date}`,
    devlogCount: (n: number) => `${n} devlogs`,
    devlogTimeline: "开发日志时间线",
    noDevlogs: "尚未发布开发日志。",
  },

  categoriesPage: {
    label: "分类",
    title: "分类",
    description: "全部分类。",
    tagsHintPrefix: "查看标签索引请访问",
    tagsHintSuffix: "。",
  },

  categoryDetail: {
    label: "分类",
    title: (name: string) => `分类：${name}`,
    descriptionFallback: (name: string) => `分类 ${name} 下的全部内容。`,
    postsCount: (n: number) => `${n} posts`,
  },

  tagsPage: {
    label: "主题与标签",
    title: "标签",
    description: "全部标签索引。",
  },

  tagDetail: {
    label: "标签",
    title: (name: string) => `#${name}`,
    titleMeta: (name: string) => `标签：${name}`,
    descriptionFallback: (name: string) => `标签 ${name} 下的全部内容。`,
    postsCount: (n: number) => `${n} posts`,
  },

  archivePage: {
    label: "归档",
    title: "归档",
    description: "按年月浏览全部内容。",
    yearAria: (year: string) => `${year} 年`,
    postsCount: (n: number) => `${n} posts`,
    /** 年份跳转导航（Phase 6.3.5） */
    yearsNavAria: "年份跳转",
  },

  aboutPage: {
    label: "关于",
    title: "关于",
    description: "关于 DigitalScope Blog：写作方向、更新方式与联系渠道。",
    paragraphs: [
      "记录开发、学习与构建产品的过程。这里写长期主义的技术内容：完整踩坑过程、可复现的配置、系列教程与开发日志。",
      "内容按 Series 组织成体系，按 Topic 浏览主题，也可以用 ⌘K 直接搜索。所有内容在 DigitalScopeLab 生态内自有部署——写作的长期归属地。",
    ],
    /** 写作方向（Phase 6.3.3；真实领域，不虚构） */
    directionTitle: "写作方向",
    directions: [
      {
        label: "服务端与运维",
        desc: "从零搭建与维护自托管服务的完整实践——Nginx、HTTPS、进程管理与监控。",
      },
      {
        label: "前端与渲染",
        desc: "渲染管线、性能与阅读体验工程：Shiki、Mermaid、SSG 与设计系统。",
      },
      {
        label: "AI 工程",
        desc: "个人项目里真正可用的 LLM 应用：评测、成本与可靠性。",
      },
      {
        label: "开发日志",
        desc: "Diagram 等产品的一线构建记录——决策过程比结论更有价值。",
      },
    ],
    cadenceTitle: "更新方式",
    cadence: [
      "随构建节奏更新：文章与产品开发同步产出，Devlog 记录过程，Article 沉淀结论。",
      "系列内容按章节连载，已登记章节在系列页可见进度。",
      "RSS 是最及时的订阅方式；首页与归档页随时可回看。",
    ],
    contactTitle: "联系",
    contactPending: "邮箱启用前，GitHub 是最可靠的渠道；内容勘误欢迎提 Issue。",
  },

  searchPage: {
    label: "搜索",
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
    searchErrorTitle: "搜索服务暂时不可用",
    searchErrorDescription:
      "请求失败，请稍后重试；本地内容仍可从文章列表浏览。",
    searchRetry: "重试",
  },

  /** 文章阅读内核（PostView / TOC / 代码增强） */
  post: {
    breadcrumbAria: "面包屑",
    postNavAria: "文章导航",
    home: "首页",
    sectionArticle: "文章",
    sectionNote: "随记",
    sectionDevlog: "开发日志",
    projectCrumbFallback: "项目",
    publishedOn: (date: string) => `${date} 发布`,
    updatedOn: (date: string) => `${date} 更新`,
    lastUpdated: (date: string) => `最后更新于 ${date}`,
    tocAria: "本文目录",
    tocToggle: (n: number) => `☰ 本文目录（${n} 节）`,
    copySuccess: "已复制 ✓",
    copyFailed: "复制失败",
    seriesPrev: "上一章",
    seriesChapters: "继续这个系列",
    chapterCurrent: "本章",
    railSeries: "系列",
    railUpdated: "更新",
    railReading: "阅读",
    seriesNext: "下一章",
    seriesNextComingSoon: "下一章即将推出",
    prev: "上一篇",
    next: "下一篇",
    relatedLabel: "相关阅读",
    /** 对侧语言真实译文入口（无对照不渲染） */
    readTranslation: "阅读英文版",
    /** 分享条（Phase 6.3.2） */
    shareLabel: "分享文章",
    copyLink: "复制链接",
    copyLinkDone: "链接已复制 ✓",
    shareAria: "分享本文",
    rssLabel: "RSS 订阅",
    /** 阅读偏好（Phase 6.3.8） */
    readingSizeLabel: "字号",
    readingSizeAria: "调整正文字号",
    readingSizeS: "小",
    readingSizeM: "标准",
    readingSizeL: "大",
    /** 时效提示（Phase 6.3.8）：仅当距最后更新超过阈值时展示 */
    freshness: (date: string) =>
      `本文最后更新于 ${date}，技术迭代较快，请注意内容时效性`,
  },

  /** 作者署名区块（Phase 6.3.3） */
  authorCard: {
    label: "作者",
    viewAll: "全部文章",
  },

  /** 精选页（Phase 6.3.5） */
  featuredPage: {
    label: "精选",
    title: "精选",
    description: "人工挑选的入门与代表作——从这里开始读。",
    pinnedLabel: "置顶",
    featuredLabel: "编辑精选",
    viewAllArticles: "浏览全部文章 →",
  },

  /** 分页（Phase 6.3.6） */
  pagination: {
    aria: "分页",
    prev: "上一页",
    next: "下一页",
    page: (n: number) => `第 ${n} 页`,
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
    ecosystemNavAria: "Ecosystem navigation",
    ecosystem: "Ecosystem",
    sections: "Sections",
    elsewhere: "Elsewhere",
    rss: "RSS",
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
    viewFeatured: "All featured posts",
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
    currentSeriesSr: "Current Series",
    currentSeriesLabel: "Current Series",
    currentSeriesInProgress: "In progress",
    currentSeriesLatest: "Latest series",
    currentSeriesContinue: "Continue reading",
    contentMapLabel: "EXPLORE · Content map",
    timelineLabel: "Latest Publishing",
    kindArticle: "Article",
    kindNote: "Note",
    kindDevlog: "Devlog",
    timelineTitle: "Publishing timeline",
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
    intro:
      "Lighter than full articles: pitfalls, command lookups, and quick knowledge.",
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
    intro:
      "Read like a book — each series walks through one topic step by step.",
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
    nextSeriesLabel: "Keep reading — another series",
    published: (published: number, total: number) =>
      `${published}/${total} published`,
    startReading: "Start reading",
    restart: "Read from the start",
    comingSoon: "Coming soon",
    completed: "Series completed",
    lastUpdatedLabel: "Last updated",
    totalReadingLabel: "Total reading",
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
    yearsNavAria: "Jump to year",
  },

  aboutPage: {
    label: "About",
    title: "About",
    description:
      "About DigitalScope Blog: writing directions, cadence, and contact.",
    paragraphs: [
      "Notes on building, learning, and shipping software — full troubleshooting walkthroughs, reproducible configurations, structured series, and devlogs.",
      "Content is organized into Series, browsable by Topic, or searchable with ⌘K. Everything is self-hosted within the DigitalScopeLab ecosystem — writing with long-term ownership. English articles are on the way; the full library is currently published in Chinese.",
    ],
    directionTitle: "Writing directions",
    directions: [
      {
        label: "Server & Ops",
        desc: "Complete practice of building and maintaining self-hosted services — Nginx, HTTPS, process management, and monitoring.",
      },
      {
        label: "Frontend & Rendering",
        desc: "Rendering pipelines, performance, and reading-experience engineering: Shiki, Mermaid, SSG, and design systems.",
      },
      {
        label: "AI Engineering",
        desc: "LLM applications that actually work in personal projects: evaluation, cost, and reliability.",
      },
      {
        label: "Devlogs",
        desc: "First-hand build records of Diagram and other products — the decision process matters more than the conclusion.",
      },
    ],
    cadenceTitle: "How it updates",
    cadence: [
      "Updated at the pace of building: articles ship alongside product work — devlogs capture the process, articles settle the conclusions.",
      "Series publish chapter by chapter; registered chapters show their progress on the series page.",
      "RSS is the fastest way to subscribe; the homepage and archive are always there to look back.",
    ],
    contactTitle: "Contact",
    contactPending:
      "Until the mailbox goes live, GitHub is the most reliable channel — corrections are welcome as issues.",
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
    searchErrorTitle: "Search is temporarily unavailable",
    searchErrorDescription:
      "The request failed. Please retry later; local content is still browsable from the post list.",
    searchRetry: "Retry",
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
    seriesChapters: "Continue this series",
    chapterCurrent: "Current",
    railSeries: "SERIES",
    railUpdated: "UPDATED",
    railReading: "READING",
    seriesNext: "Next chapter",
    seriesNextComingSoon: "Next chapter coming soon",
    prev: "Previous post",
    next: "Next post",
    relatedLabel: "Related",
    /** 对侧语言真实译文入口（无对照不渲染） */
    readTranslation: "阅读中文版",
    shareLabel: "Share this post",
    copyLink: "Copy link",
    copyLinkDone: "Link copied ✓",
    shareAria: "Share this post",
    rssLabel: "RSS feed",
    readingSizeLabel: "Text size",
    readingSizeAria: "Adjust text size",
    readingSizeS: "Small",
    readingSizeM: "Medium",
    readingSizeL: "Large",
    freshness: (date: string) =>
      `Last updated ${date} — technology moves fast, check for currency`,
  },

  authorCard: {
    label: "Author",
    viewAll: "All articles",
  },

  featuredPage: {
    label: "Featured",
    title: "Featured",
    description:
      "Hand-picked starting points and standouts — start reading here.",
    pinnedLabel: "Pinned",
    featuredLabel: "Editor's picks",
    viewAllArticles: "Browse all articles →",
  },

  pagination: {
    aria: "Pagination",
    prev: "Previous page",
    next: "Next page",
    page: (n: number) => `Page ${n}`,
  },

  empty: {
    title: "No English posts yet",
    description:
      "This section has no English content yet. The full library is published in Chinese.",
    viewChinese: "中文内容见 / Browse in Chinese",
  },

  notFound: {
    description:
      "Nothing at these coordinates — it may have moved, or never existed.",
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
