#!/usr/bin/env node
/**
 * 视觉验收截图工具（Reader Experience Polish v1.0）。
 *
 * 通过 Chrome DevTools Protocol 驱动本机 Edge/Chrome headless：
 * - 指定 viewport（默认 1440×900）与主题（light/dark，写入 localStorage 后重载）
 * - 对每个 URL 输出 PNG（文件名 = 路径 slug + 主题 + 尺寸）
 *
 * 用法：
 *   node scripts/visual-capture.mjs --out .visual-capture \
 *     --base http://127.0.0.1:3100 --theme dark --width 1440 --height 900 \
 *     --wait 1500 -- / /articles /articles/xxx
 *
 * 仅依赖 Node ≥22 的全局 fetch / WebSocket，无第三方依赖。
 */
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

/* ----------------------------- 参数解析 ----------------------------- */

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const dashdash = args.indexOf("--");
const pages = dashdash >= 0 ? args.slice(dashdash + 1) : [];

const BASE = flag("base", "http://127.0.0.1:3100");
const OUT = flag("out", ".visual-capture");
const THEME = flag("theme", "both"); // light | dark | both
const WIDTH = Number(flag("width", 1440));
const HEIGHT = Number(flag("height", 900));
const WAIT_MS = Number(flag("wait", 1200));
const PORT = Number(flag("port", 9333));
/** 只检测横向溢出（scrollWidth vs clientWidth），不落图 */
const CHECK_OVERFLOW = args.includes("--check-overflow");

const THEMES = THEME === "both" ? ["light", "dark"] : [THEME];

if (pages.length === 0) {
  console.error("未指定页面。用法见文件头注释。");
  process.exit(1);
}

/* ----------------------------- 浏览器定位 ----------------------------- */

const CANDIDATES = [
  process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
].filter(Boolean);
const BROWSER = CANDIDATES.find((p) => existsSync(p));
if (!BROWSER) {
  console.error("未找到 Edge/Chrome，可用 BROWSER_PATH 指定。");
  process.exit(1);
}

/* ----------------------------- CDP 客户端 ----------------------------- */

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.seq = 0;
    this.pending = new Map();
    this.events = new Map();
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id !== undefined && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method !== undefined) {
        (this.events.get(msg.method) ?? []).forEach((fn) => fn(msg.params));
      }
    });
  }

  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });
    return new Cdp(ws);
  }

  send(method, params = {}) {
    const id = ++this.seq;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }

  once(method) {
    return new Promise((resolve) => {
      const fn = (params) => {
        this.events.set(method, (this.events.get(method) ?? []).filter((f) => f !== fn));
        resolve(params);
      };
      this.events.set(method, [...(this.events.get(method) ?? []), fn]);
    });
  }

  close() {
    this.ws.close();
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------- 主流程 ------------------------------- */

const userDataDir = path.join(os.tmpdir(), `ds-visual-capture-${Date.now()}`);
const browser = spawn(BROWSER, [
  "--headless=new",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${userDataDir}`,
  "--no-first-run",
  "--disable-gpu",
  "--hide-scrollbars",
  "about:blank",
], { stdio: "ignore" });

try {
  // 等待 DevTools endpoint 就绪
  let version;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) {
        version = await res.json();
        break;
      }
    } catch {
      /* retry */
    }
    await sleep(250);
  }
  if (!version) throw new Error("DevTools endpoint 未就绪");
  console.log(`browser: ${version.Browser}`);

  // 新建标签页（新版要求 PUT）
  let target;
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" });
    target = await res.json();
  } catch {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`);
    target = await res.json();
  }

  const cdp = await Cdp.connect(target.webSocketDebuggerUrl);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");

  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: WIDTH,
    height: HEIGHT,
    deviceScaleFactor: 1,
    mobile: WIDTH < 500,
  });

  await mkdir(OUT, { recursive: true });

  for (const page of pages) {
    const url = `${BASE}${page}`;
    for (const theme of THEMES) {
      await cdp.send("Page.navigate", { url });
      await cdp.once("Page.loadEventFired");
      if (theme !== "light") {
        await cdp.send("Runtime.evaluate", {
          expression: `localStorage.setItem("theme", ${JSON.stringify(theme)})`,
        });
        await cdp.send("Page.reload", { ignoreCache: false });
        await cdp.once("Page.loadEventFired");
      }
      // 等待客户端增强（Mermaid / 主题类注入）
      await sleep(WAIT_MS);

      if (CHECK_OVERFLOW) {
        const { result } = await cdp.send("Runtime.evaluate", {
          expression:
            "JSON.stringify({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})",
          returnByValue: true,
        });
        const { sw, cw } = JSON.parse(result.value);
        const verdict = sw <= cw + 1 ? "ok" : `OVERFLOW +${sw - cw}px`;
        console.log(`${theme.padEnd(5)} ${page} → ${verdict} (scrollWidth ${sw} / clientWidth ${cw})`);
        continue;
      }

      const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
      const slug =
        (page === "/" || page === "" ? "home" : page.replace(/^\/+|\/+$/g, "").replace(/[/.]/g, "-"))
        + `-${theme}-${WIDTH}`;
      const file = path.join(OUT, `${slug}.png`);
      await writeFile(file, Buffer.from(shot.data, "base64"));
      console.log(`✓ ${theme.padEnd(5)} ${page} → ${file}`);
    }
  }

  cdp.close();
} finally {
  browser.kill();
}

console.log("done");
