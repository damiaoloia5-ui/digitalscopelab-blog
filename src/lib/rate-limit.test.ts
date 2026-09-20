import { describe, expect, it } from "vitest";

import { createRateLimiter } from "./rate-limit";

describe("createRateLimiter（Phase 6.3.6 /api/search）", () => {
  it("窗口内超限后拒绝，窗口外自动恢复", () => {
    const limiter = createRateLimiter({ limit: 3, windowMs: 1_000 });
    const t0 = 1_000_000;
    expect(limiter.hit("a", t0)).toBe(false);
    expect(limiter.hit("a", t0 + 100)).toBe(false);
    expect(limiter.hit("a", t0 + 200)).toBe(false);
    expect(limiter.hit("a", t0 + 300)).toBe(true); // 第 4 次 → 拒绝
    expect(limiter.hit("a", t0 + 1_100)).toBe(false); // 窗口滑动 → 恢复
  });

  it("不同 IP 独立计数", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1_000 });
    const t0 = 0;
    expect(limiter.hit("1.1.1.1", t0)).toBe(false);
    expect(limiter.hit("2.2.2.2", t0)).toBe(false);
    expect(limiter.hit("1.1.1.1", t0)).toBe(true);
  });

  it("trim 清理全过期的键，防 Map 增长", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 100, maxTracks: 1 });
    limiter.hit("old", 0);
    limiter.hit("new", 10_000); // 触发 trim：old 全部条目已过期
    expect(limiter.size()).toBe(1);
  });
});
