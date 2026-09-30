-- BLOG-TRANSLATION：一篇博客同时具有中文形态与英文形态
-- 1) Post.slug 由全局唯一放宽为 (locale, slug) 复合唯一——同一篇文章的双语
--    形态共享同一 slug（公开端语言互跳的同 slug 对照约定得以成立）；
-- 2) translationGroupId：写侧权威的双语链接（同组 = 同一篇文章的 zh/en 两个 Post）。

ALTER TABLE `Post` DROP INDEX `Post_slug_key`,
    ADD COLUMN `translationGroupId` VARCHAR(191) NULL,
    ADD UNIQUE INDEX `Post_locale_slug_key`(`locale`, `slug`),
    ADD INDEX `Post_translationGroupId_idx`(`translationGroupId`);
