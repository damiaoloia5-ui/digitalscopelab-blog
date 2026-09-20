/**
 * 每 IP 滑动窗口限速器（Phase 6.3.6，/api/search 使用）。
 * 内存实现——单实例静态站足够；多实例部署退化为每实例独立计数（可接受）。
 */
const DEFAULT_LIMIT = 60;
const DEFAULT_WINDOW_MS = 60_000;

export function createRateLimiter({
  limit = DEFAULT_LIMIT,
  windowMs = DEFAULT_WINDOW_MS,
  maxTracks = 5_000,
}: {
  limit?: number;
  windowMs?: number;
  maxTracks?: number;
} = {}) {
  const hits = new Map<string, number[]>();

  return {
    /** 记录一次命中；返回 true 表示已超限（本次应拒绝） */
    hit(key: string, now = Date.now()): boolean {
      const windowStart = now - windowMs;
      const list = (hits.get(key) ?? []).filter((t) => t > windowStart);
      if (list.length >= limit) {
        hits.set(key, list);
        this.trim(windowStart);
        return true;
      }
      list.push(now);
      hits.set(key, list);
      this.trim(windowStart);
      return false;
    },

    trim(windowStart: number): void {
      if (hits.size <= maxTracks) return;
      for (const [key, times] of hits) {
        if (times.every((t) => t <= windowStart)) hits.delete(key);
      }
    },

    size(): number {
      return hits.size;
    },
  };
}
