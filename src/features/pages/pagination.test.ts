import { describe, expect, it } from "vitest";

import { PAGE_SIZE, paginate, pageParams, parsePageParam, totalPagesOf } from "./pagination";

describe("pagination helpers（Phase 6.3.6）", () => {
  it("少量内容 = 单页：slice 全量、nav 不渲染（totalPages=1）", () => {
    const list = Array.from({ length: PAGE_SIZE - 1 }, (_, i) => i);
    const result = paginate(list, 1);
    expect(result.totalPages).toBe(1);
    expect(result.slice).toHaveLength(list.length);
  });

  it("超过一页：页 1 / 页 2 切片正确", () => {
    const list = Array.from({ length: PAGE_SIZE + 5 }, (_, i) => i);
    expect(paginate(list, 1).slice).toHaveLength(PAGE_SIZE);
    expect(paginate(list, 2).slice).toHaveLength(5);
  });

  it("pageParams 只产出 ≥2 的页（页 1 是基础路由）", () => {
    expect(pageParams(PAGE_SIZE)).toEqual([]);
    expect(pageParams(PAGE_SIZE + 1)).toEqual([{ page: "2" }]);
    expect(pageParams(PAGE_SIZE * 3)).toEqual([{ page: "2" }, { page: "3" }]);
  });

  it("parsePageParam 拒绝页 1 / 非数字 / 越界", () => {
    expect(parsePageParam("1")).toBeNull();
    expect(parsePageParam("0")).toBeNull();
    expect(parsePageParam("abc")).toBeNull();
    expect(parsePageParam("1000")).toBeNull();
    expect(parsePageParam("2")).toBe(2);
  });

  it("totalPagesOf 向上取整且至少 1", () => {
    expect(totalPagesOf(0)).toBe(1);
    expect(totalPagesOf(PAGE_SIZE)).toBe(1);
    expect(totalPagesOf(PAGE_SIZE + 1)).toBe(2);
  });
});
