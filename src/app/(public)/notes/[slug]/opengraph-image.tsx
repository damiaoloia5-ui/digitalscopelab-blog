import { zhCN } from "@/lib/i18n/dictionaries";
import { getContentRepository } from "@/lib/content-repository";
import { OG_SIZE, postOgImage } from "@/components/og/post-card";

export const alt = zhCN.ogAlt;
export const size = OG_SIZE;
export const contentType = "image/png";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Note 分享卡（Phase 6.3.2）：补齐 note 类内容的 OG 图 */
export default async function OpenGraphImage({ params }: Props) {
  const { slug } = await params;
  const post = await getContentRepository().getPostBySlug(slug);
  return postOgImage(post);
}
