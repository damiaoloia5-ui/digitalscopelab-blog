import { getContentRepository } from "@/lib/content-repository";
import type { Locale } from "@/lib/i18n/dictionaries";
import type { PostKind } from "@/types/content";

/**
 * generateStaticParams 助手（Phase 8B）：zh 树与 en 树的 [slug] 页面共用。
 * en 树当前无内容 → 返回空数组（dynamicParams=false → 未生成路径正确 404）；
 * 未来英文内容进入仓库后，en 树自动开始生成对应页面。
 */

export async function postSlugsByKind(
  locale: Locale,
  kind: PostKind,
): Promise<{ slug: string }[]> {
  const posts = await getContentRepository(locale).getPostsByKind(kind);
  return posts.map((p) => ({ slug: p.slug }));
}

export async function seriesSlugs(locale: Locale): Promise<{ slug: string }[]> {
  const series = await getContentRepository(locale).getSeries();
  return series.map((s) => ({ slug: s.slug }));
}

export async function projectSlugs(locale: Locale): Promise<{ slug: string }[]> {
  const projects = await getContentRepository(locale).getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function taxonomySlugs(
  locale: Locale,
  tax: "tags" | "categories",
): Promise<{ slug: string }[]> {
  const repo = getContentRepository(locale);
  const items = tax === "tags" ? await repo.getTags() : await repo.getCategories();
  return items.map((t) => ({ slug: t.slug }));
}
