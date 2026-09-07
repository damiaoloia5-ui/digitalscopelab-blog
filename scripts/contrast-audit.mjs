/** WCAG 对比度计算（oklch token → sRGB → 对比率）。一次性审计脚本。 */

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
