import { getContentRepository } from "@/lib/content-repository";
import type { PostKind } from "@/types/content";

/**
 * 语言切换路由对照表（Reader Polish v1.0）。
 *
 * Header 语言切换器的「路由保持」数据源：构建期（SSG）计算两棵 locale 树中
 * **真实存在** 的同名 slug 对照（文章/系列/项目/标签/分类），双向映射。
 *
 * - 内容级 locale 独立（不做机器假翻译）：没有英文对照的中文文章不会出现在表中，
 *   切换器对该页回退到对侧语言的分区列表页（不 404、不跳首页）；
 * - UI 页（列表/About/Search/Archive）两棵树必然同时存在，无需进表；
 * - 模块级缓存：每个构建进程只算一次。
 */
type DetailSegment =
  | "articles"
  | "notes"
  | "devlogs"
  | "series"
  | "projects"
  | "tags"
  | "categories";

function kindToSegment(kind: PostKind): DetailSegment {
  if (kind === "note") return "notes";
  if (kind === "devlog") return "devlogs";
  return "articles";
}

let switchMapPromise: Promise<Record<string, string>> | null = null;

export function getSwitchMap(): Promise<Record<string, string>> {
  switchMapPromise ??= buildSwitchMap();
  return switchMapPromise;
}

async function buildSwitchMap(): Promise<Record<string, string>> {
  const [zhRepo, enRepo] = [getContentRepository("zh-CN"), getContentRepository("en-US")];
  const map: Record<string, string> = {};

  const pair = async (segment: DetailSegment, zhSlugs: string[], enSlugs: string[]) => {
    const enSet = new Set(enSlugs);
    for (const slug of zhSlugs) {
      if (!enSet.has(slug)) continue;
      map[`/${segment}/${slug}`] = `/en/${segment}/${slug}`;
      map[`/en/${segment}/${slug}`] = `/${segment}/${slug}`;
    }
  };

  const [zhPosts, enPosts] = await Promise.all([zhRepo.getAllPosts(), enRepo.getAllPosts()]);
  for (const kind of ["article", "note", "devlog"] as const) {
    await pair(
      kindToSegment(kind),
      zhPosts.filter((p) => p.kind === kind).map((p) => p.slug),
      enPosts.filter((p) => p.kind === kind).map((p) => p.slug),
    );
  }

  const [[zhSeries, enSeries], [zhProjects, enProjects], [zhTags, enTags], [zhCategories, enCategories]] =
    await Promise.all([
      Promise.all([zhRepo.getSeries(), enRepo.getSeries()]),
      Promise.all([zhRepo.getProjects(), enRepo.getProjects()]),
      Promise.all([zhRepo.getTags(), enRepo.getTags()]),
      Promise.all([zhRepo.getCategories(), enRepo.getCategories()]),
    ]);

  await pair("series", zhSeries.map((s) => s.slug), enSeries.map((s) => s.slug));
  await pair("projects", zhProjects.map((p) => p.slug), enProjects.map((p) => p.slug));
  await pair("tags", zhTags.map((t) => t.slug), enTags.map((t) => t.slug));
  await pair(
    "categories",
    zhCategories.map((c) => c.slug),
    enCategories.map((c) => c.slug),
  );

  return map;
}
