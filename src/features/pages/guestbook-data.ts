/**
 * 留言板数据加载（BLOG-INTERACTIVITY）：SSR 侧从统一 API 拉 APPROVED 留言。
 */

const API_BASE =
  process.env.API_INTERNAL_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:3010";

interface GuestbookEntryData {
  id: string;
  authorName: string;
  content: string;
  isAdminReply: boolean;
  createdAt: string;
}

export async function loadGuestbook(
  page = 1,
  pageSize = 20,
): Promise<{
  items: GuestbookEntryData[];
  total: number;
}> {
  try {
    const res = await fetch(
      `${API_BASE}/api/v1/blog/guestbook?page=${page}&pageSize=${pageSize}`,
      { next: { revalidate: 60 } },
    );
    if (!res.ok) return { items: [], total: 0 };
    const json = (await res.json()) as {
      data?: { items?: GuestbookEntryData[]; total?: number };
    };
    return {
      items: json.data?.items ?? [],
      total: json.data?.total ?? 0,
    };
  } catch {
    return { items: [], total: 0 };
  }
}
