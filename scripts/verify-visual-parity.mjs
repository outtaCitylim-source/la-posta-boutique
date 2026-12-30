import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const mobileTheme = readFileSync(join(root, "apps/mobile/src/theme.ts"), "utf8");
const webSource = readFileSync(join(root, "public/index.html"), "utf8");

const checks = [
  ["hot pink", "#e91e63", /hotPink:\s*['"]#e91e63['"]/i, /--pink:\s*#e91e63\s*;/i],
  ["deep berry", "#c2185b", /hotPinkDark:\s*['"]#c2185b['"]/i, /--pink-dark:\s*#c2185b\s*;/i],
  ["dark ground", "#0a0a0c", /background:\s*['"]#0a0a0c['"]/i, /--bg:\s*#0a0a0c\s*;/i],
  ["blush", "#fdeef2", /blush:\s*['"]#fdeef2['"]/i, /--blush:\s*#fdeef2\s*;/i],
  ["ink", "#141114", /ink:\s*['"]#141114['"]/i, /--ink:\s*#141114\s*;/i],
  ["muted", "#b3a1ab", /muted:\s*['"]#b3a1ab['"]/i, /--muted:\s*#b3a1ab\s*;/i],
  ["line", "#3a3038", /border:\s*['"]#3a3038['"]/i, /--line:\s*#3a3038\s*;/i],
  ["teal", "#0b7c6e", /teal:\s*['"]#0b7c6e['"]/i, /--teal:\s*#0b7c6e\s*;/i],
  ["gold", "#e0b34c", /warning:\s*['"]#e0b34c['"]/i, /--gold:\s*#e0b34c\s*;/i],
  ["danger", "#f28b82", /danger:\s*['"]#f28b82['"]/i, /--danger:\s*#f28b82\s*;/i],
];

const failures = [];
for (const [label, value, mobilePattern, webPattern] of checks) {
  if (!mobilePattern.test(mobileTheme) || !webPattern.test(webSource)) {
    failures.push(`${label} token drifted (expected ${value})`);
  }
}

const heroCopy = "Browse the La Posta catalog, reserve an available item, and pay in store when you pick it up.";
const mobileSource = readFileSync(join(root, "apps/mobile/src/screens/Catalog.tsx"), "utf8");
if (!mobileTheme.includes("hero:") || !/style=\{(\[)?s\.hero\b/.test(mobileSource)) {
  failures.push("mobile source no longer exposes the shared dark hero surface");
}
if (!mobileSource.includes(heroCopy) || !webSource.includes(heroCopy)) {
  failures.push("shared hero copy is not present in both mobile and web surfaces");
}

if (failures.length) {
  console.error("La Posta visual parity check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`La Posta visual parity check passed: ${checks.length} shared tokens and hero copy are aligned.`);
