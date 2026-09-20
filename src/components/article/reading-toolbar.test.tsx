// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ReadingToolbar } from "./reading-toolbar";

/**
 * Phase 6.6.2：紧凑阅读工具条。覆盖迁移自 ReadingSize / ShareBar 的契约
 * （三档字号持久化 + 复制/分享回退 + RSS），并补充弹层键盘/aria 行为。
 */
const LABELS = {
  sizeAria: "调整正文字号",
  sizeLabel: "字号",
  sizeOptionsAria: "字号选项",
  s: "小",
  m: "标准",
  l: "大",
  copyLink: "复制链接",
  copyLinkDone: "链接已复制 ✓",
  shareAria: "分享本文",
  rssLabel: "RSS 订阅",
};

function mount(url = "https://blog.example.dev/posts/a") {
  return render(
    <ReadingToolbar url={url} title="A" rssHref="/rss.xml" labels={LABELS} />,
  );
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  delete document.documentElement.dataset.readingSize;
});

describe("ReadingToolbar · 字号弹层", () => {
  it("默认标准档；打开弹层切换大档挂 data-reading-size 并持久化", () => {
    mount();
    const trigger = screen.getByRole("button", { name: "调整正文字号" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByText("大"));
    expect(document.documentElement.dataset.readingSize).toBe("l");
    expect(window.localStorage.getItem("reading-size")).toBe("l");
    // 选择后弹层关闭
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("回标准档清除属性", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "调整正文字号" }));
    fireEvent.click(screen.getByText("小"));
    expect(document.documentElement.dataset.readingSize).toBe("s");
    fireEvent.click(screen.getByRole("button", { name: "调整正文字号" }));
    fireEvent.click(screen.getByText("标准"));
    expect(document.documentElement.dataset.readingSize).toBeUndefined();
    expect(window.localStorage.getItem("reading-size")).toBe("m");
  });

  it("挂载时恢复持久化偏好（小档）", async () => {
    window.localStorage.setItem("reading-size", "s");
    const { rerender } = mount();
    await Promise.resolve();
    rerender(<ReadingToolbar url="/a" title="A" rssHref="/rss.xml" labels={LABELS} />);
    expect(document.documentElement.dataset.readingSize).toBe("s");
  });

  it("Escape 关闭弹层并把焦点还给触发按钮", () => {
    mount();
    const trigger = screen.getByRole("button", { name: "调整正文字号" });
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("dialog", { name: "字号" }), {
      key: "Escape",
    });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });
});

describe("ReadingToolbar · 复制 / 分享 / RSS", () => {
  it("RSS 入口指向 /rss.xml", () => {
    mount();
    expect(screen.getByRole("link", { name: "RSS 订阅" }).getAttribute("href")).toBe(
      "/rss.xml",
    );
  });

  it("复制成功显示反馈并写剪贴板", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    mount();
    fireEvent.click(screen.getByRole("button", { name: "复制链接" }));
    expect(writeText).toHaveBeenCalledWith("https://blog.example.dev/posts/a");
    await waitFor(() =>
      expect(screen.getByText("链接已复制 ✓")).toBeDefined(),
    );
  });

  it("分享按钮始终渲染；无 navigator.share 时回退复制链接", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    mount("/a");
    fireEvent.click(screen.getByRole("button", { name: "分享本文" })); // jsdom 无 navigator.share → 走复制
    expect(writeText).toHaveBeenCalledWith("/a");
    await waitFor(() =>
      expect(screen.getByText("链接已复制 ✓")).toBeDefined(),
    );
  });
});
