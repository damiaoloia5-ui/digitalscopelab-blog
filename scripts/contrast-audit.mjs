/** WCAG 对比度计算（oklch token → sRGB → 对比率）。一次性审计脚本。
 *
 * RC05 扩展：@theme inline 类层审计。
 * 历史盲区：本脚本只审原始 CSS 变量（--accent 等），而组件实际使用
 * Tailwind 类（text-accent / bg-accent / border-accent），类由
 * `@theme inline` 的 `--color-*` 映射解析——映射指向 --accent-subtle 时
 * 变量层仍然全绿（BLOG-CONTRAST-01 根因）。本节直接解析 globals.css：
 *  1) 不变量：--color-accent 必须解析为与 --accent 相同的值；
 *  2) 类级配对：text-accent 双主题 AA（≥4.5）；
 *     bg-accent 填充 / border-accent 装饰线按非文本 3:1；
 *  3) 任一文本配对 FAIL → 退出码 1（可挂 CI gate）。
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

function oklchToSrgb(L, C, H) {
  // OKLab → LMS'
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  // LMS → linear sRGB
  let r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  let g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  let bb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  // gamma
  const gamma = (v) =>
    v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(Math.max(v, 0), 1 / 2.4) - 0.055;
  return [gamma(r), gamma(g), gamma(bb)].map((v) => Math.min(1, Math.max(0, v)));
}

function luminance([r, g, b]) {
  const f = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function ratio(c1, c2) {
  const l1 = luminance(oklchToSrgb(...c1));
  const l2 = luminance(oklchToSrgb(...c2));
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

// [L, C, H]（与 globals.css 保持同步；Reader Polish v1.0 终值）
const LIGHT = {
  background: [0.982, 0.003, 95],
  surface: [1, 0, 0],
  foreground: [0.215, 0.008, 95],
  textSecondary: [0.46, 0.008, 95],
  mutedForeground: [0.48, 0.012, 95],
  border: [0.906, 0.005, 95],
  accent: [0.53, 0.155, 254],
};
const DARK = {
  background: [0.168, 0.008, 255],
  surface: [0.205, 0.009, 255],
  foreground: [0.93, 0.004, 95],
  textSecondary: [0.76, 0.01, 95],
  mutedForeground: [0.72, 0.012, 95],
  border: [0.33, 0.01, 255],
  accent: [0.7, 0.135, 250],
};

const report = (name, pairs) => {
  console.log(`\n=== ${name} ===`);
  for (const [label, fg, bg] of pairs) {
    const r = ratio(fg, bg);
    const verdict = r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA-large" : "FAIL";
    console.log(`${label.padEnd(38)} ${r.toFixed(2)}:1  ${verdict}`);
  }
};

report("LIGHT", [
  ["foreground / background", LIGHT.foreground, LIGHT.background],
  ["foreground / surface(card)", LIGHT.foreground, LIGHT.surface],
  ["text-secondary / background", LIGHT.textSecondary, LIGHT.background],
  ["text-secondary / surface", LIGHT.textSecondary, LIGHT.surface],
  ["muted-foreground / background", LIGHT.mutedForeground, LIGHT.background],
  ["muted-foreground / surface(card)", LIGHT.mutedForeground, LIGHT.surface],
  ["accent(link) / background", LIGHT.accent, LIGHT.background],
  ["accent(link) / surface", LIGHT.accent, LIGHT.surface],
]);

report("DARK", [
  ["foreground / background", DARK.foreground, DARK.background],
  ["foreground / surface(card)", DARK.foreground, DARK.surface],
  ["text-secondary / background", DARK.textSecondary, DARK.background],
  ["text-secondary / surface", DARK.textSecondary, DARK.surface],
  ["muted-foreground / background", DARK.mutedForeground, DARK.background],
  ["muted-foreground / surface(card)", DARK.mutedForeground, DARK.surface],
  ["accent(link) / background", DARK.accent, DARK.background],
  ["accent(link) / surface", DARK.accent, DARK.surface],
  ["border / background (UI 3:1)", DARK.border, DARK.background],
  ["border / surface (UI 3:1)", DARK.border, DARK.surface],
]);

// 候选值扫描：dark muted-foreground 需在 surface(0.205) 上 ≥4.5
console.log("\n=== dark --muted-foreground 候选（on surface 0.205 / bg 0.168） ===");
for (const L of [0.68, 0.7, 0.71, 0.72, 0.73, 0.74]) {
  const c = [L, 0.012, 95];
  console.log(`L=${L}: surface ${ratio(c, DARK.surface).toFixed(2)} / bg ${ratio(c, DARK.background).toFixed(2)}`);
}
console.log("\n=== dark --text-secondary 候选（on surface / bg） ===");
for (const L of [0.74, 0.76, 0.78, 0.8]) {
  const c = [L, 0.01, 95];
  console.log(`L=${L}: surface ${ratio(c, DARK.surface).toFixed(2)} / bg ${ratio(c, DARK.background).toFixed(2)}`);
}
console.log("\n=== dark --border 候选（vs surface UI 3:1） ===");
for (const L of [0.295, 0.31, 0.32, 0.34, 0.36]) {
  console.log(`L=${L}: vs surface ${ratio([L, 0.01, 255], DARK.surface).toFixed(2)} / vs bg ${ratio([L, 0.01, 255], DARK.background).toFixed(2)}`);
}
console.log("\n=== light --muted-foreground 候选（on surface=white / bg） ===");
for (const L of [0.496, 0.48, 0.47, 0.46, 0.45]) {
  const c = [L, 0.012, 95];
  console.log(`L=${L}: surface ${ratio(c, LIGHT.surface).toFixed(2)} / bg ${ratio(c, LIGHT.background).toFixed(2)}`);
}
console.log("\n=== light accent 候选（link on bg/surface ≥4.5） ===");
for (const L of [0.55, 0.52, 0.5, 0.48]) {
  const c = [L, 0.155, 254];
  console.log(`L=${L}: surface ${ratio(c, LIGHT.surface).toFixed(2)} / bg ${ratio(c, LIGHT.background).toFixed(2)}`);
}

/* ================= RC05：@theme inline 类层审计（解析真实 globals.css） ================= */

const cssPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "app", "globals.css");
const css = readFileSync(cssPath, "utf8");

/** 提取指定选择器块的声明表（仅单行声明；本文件满足该格式）。
 * 选择器锚点带换行+花括号，避免命中 @custom-variant 等文本内的同名片段。 */
function declarations(selector) {
  const start = css.indexOf(`\n${selector} {`);
  if (start < 0) throw new Error(`globals.css 中未找到 ${selector} 块`);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  const body = css.slice(open + 1, close);
  const map = new Map();
  for (const line of body.split("\n")) {
    const m = /^\s*(--[\w-]+)\s*:\s*([^;]+);/.exec(line);
    if (m) map.set(m[1], m[2].trim());
  }
  return map;
}

const rootScope = declarations(":root");
const darkScope = declarations(".dark");
const themeScope = declarations("@theme inline");

const OKLCH_RE = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/;

/** 在作用域内递归解析变量 → oklch 三元组；不支持的形式返回 null */
function resolveVar(name, scope) {
  const merged = scope instanceof Map ? new Map([...rootScope, ...scope]) : rootScope;
  const raw = merged.get(name) ?? themeScope.get(name);
  if (raw === undefined) return null;
  const alias = /^var\((--[\w-]+)\)$/.exec(raw);
  if (alias) return resolveVar(alias[1], merged);
  const oklch = OKLCH_RE.exec(raw);
  if (oklch) return [Number(oklch[1]), Number(oklch[2]), Number(oklch[3])];
  return null; // color-mix / hex 等不在此审计范围
}

const failures = [];

const themePairs = [
  { cls: "text-accent", themeVar: "--color-accent", kind: "text" },
  { cls: "text-accent-hover", themeVar: "--color-accent-hover", kind: "text" },
  { cls: "bg-accent (fill)", themeVar: "--color-accent", kind: "nontext" },
  { cls: "border-accent", themeVar: "--color-accent", kind: "nontext" },
];

console.log("\n=== @theme inline 类层审计（解析 globals.css 实际映射） ===");

// 不变量 1：--color-accent 与 --accent 必须同值（BLOG-CONTRAST-01 防回归）
for (const [label, scope] of [["light", rootScope], ["dark", darkScope]]) {
  const viaClass = resolveVar("--color-accent", scope);
  const viaVar = resolveVar("--accent", scope);
  if (viaClass === null || viaVar === null) {
    failures.push(`[${label}] --color-accent/--accent 无法解析（新增了非 oklch 形式？）`);
    continue;
  }
  const same = viaClass.every((v, i) => Math.abs(v - viaVar[i]) < 1e-9);
  console.log(
    `--color-accent === --accent (${label}): ${same ? "OK" : "DIVERGED"}  ` +
      (same ? "" : `class→oklch(${viaClass}) vs var→oklch(${viaVar})`),
  );
  if (!same) failures.push(`[${label}] --color-accent 与 --accent 分叉（类/变量两色）`);
}

// 类级配对：双主题 × 背景/表面
for (const [label, scope, bgs] of [
  ["light", rootScope, [["background", "--background"], ["surface", "--surface"], ["elevated", "--surface-elevated"]]],
  ["dark", darkScope, [["background", "--background"], ["surface", "--surface"], ["elevated", "--surface-elevated"]]],
]) {
  for (const pair of themePairs) {
    const fg = resolveVar(pair.themeVar, scope);
    if (fg === null) continue; // 形式不支持（如 color-mix），交给人工
    for (const [bgLabel, bgVar] of bgs) {
      const bg = resolveVar(bgVar, scope);
      if (bg === null) continue;
      const r = ratio(fg, bg);
      const threshold = pair.kind === "text" ? 4.5 : 3;
      const verdict =
        r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA-large/non-text" : "FAIL";
      const ok = r >= threshold;
      console.log(
        `${`${pair.cls} / ${bgLabel} (${label})`.padEnd(40)} ${r.toFixed(2)}:1  ${verdict}${ok ? "" : "  <-- 低于阈值"}`,
      );
      if (!ok) failures.push(`[${label}] ${pair.cls} on ${bgLabel} = ${r.toFixed(2)}:1（需 ≥${threshold}）`);
    }
  }
}

// hover 表面（bg-accent-subtle）仅作信息输出：近背景浅色是其设计意图
for (const [label, scope] of [["light", rootScope], ["dark", darkScope]]) {
  const subtle = resolveVar("--color-accent-subtle", scope);
  const bg = resolveVar("--background", scope);
  if (subtle && bg) {
    console.log(`(info) bg-accent-subtle / background (${label}): ${ratio(subtle, bg).toFixed(2)}:1（hover 表面，设计即近背景）`);
  }
}

if (failures.length > 0) {
  console.error(`\n@theme 类层审计未通过（${failures.length} 项）：`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exitCode = 1;
} else {
  console.log("\n@theme 类层审计通过：text-accent 双主题 AA，填充/装饰线 ≥3:1，无类/变量分叉。");
}
