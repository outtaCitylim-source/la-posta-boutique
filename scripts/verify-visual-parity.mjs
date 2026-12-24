import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const mobileTheme = readFileSync(join(root, "apps/mobile/src/theme.ts"), "utf8");
const webSource = readFileSync(join(root, "public/index.html"), "utf8");

const checks = [
  ["hot pink", "#c9185b", /hotPink:\s*['"]#c9185b['"]/i, /--pink:\s*#c9185b\s*;/i],
  ["deep berry", "#8d1042", /hotPinkDark:\s*['"]#8d1042['"]/i, /--pink-dark:\s*#8d1042\s*;/i],
  ["cream", "#fffaf7", /background:\s*['"]#fffaf7['"]/i, /--cream:\s*#fffaf7\s*;/i],
  ["blush", "#fff1f6", /blush:\s*['"]#fff1f6['"]/i, /--blush:\s*#fff1f6\s*;/i],
  ["ink", "#20131a", /ink:\s*['"]#20131a['"]/i, /--ink:\s*#20131a\s*;/i],
  ["muted", "#715e68", /inkSoft:\s*['"]#715e68['"]/i, /--muted:\s*#715e68\s*;/i],
  ["line", "#ead8e0", /border:\s*['"]#ead8e0['"]/i, /--line:\s*#ead8e0\s*;/i],
  ["teal", "#0c726e", /teal:\s*['"]#0c726e['"]/i, /--teal:\s*#0c726e\s*;/i],
  ["gold", "#bd7c18", /warning:\s*['"]#bd7c18['"]/i, /--gold:\s*#bd7c18\s*;/i],
  ["danger", "#a32635", /danger:\s*['"]#a32635['"]/i, /--danger:\s*#a32635\s*;/i],
];

const failures = [];
for (const [label, value, mobilePattern, webPattern] of checks) {
  if (!mobilePattern.test(mobileTheme) || !webPattern.test(webSource)) {
    failures.push(`${label} token drifted (expected ${value})`);
  }
}

const heroCopy = "Your next favorite piece is waiting.";
const mobileSource = readFileSync(join(root, "apps/mobile/src/screens/Catalog.tsx"), "utf8");
if (!mobileTheme.includes("hero:") || !mobileSource.includes("style={s.hero}")) {
  failures.push("mobile source no longer exposes the shared berry hero surface");
}
if (!mobileSource.includes(heroCopy) || !webSource.includes(heroCopy)) {
  failures.push("shared hero copy is not present in both mobile and web surfaces");
}
const nativeParityRequirements = [
  ["responsive iPad/Mac product sizing", "const imageHeight = contentWidth >= 900 ? 210 : contentWidth >= 560 ? 180 : 150;"],
  ["hero accessibility label", 'accessibilityLabel="La Posta Boutique storefront hero"'],
  ["hero glow treatment", "backgroundColor: 'rgba(237,107,149,0.38)'"],
  ["hero outline treatment", "borderColor: 'rgba(255,255,255,0.35)'"],
];

for (const [label, requiredText] of nativeParityRequirements) {
  if (!mobileSource.includes(requiredText)) {
    failures.push(`native visual requirement missing: ${label}`);
  }
}


const webParityRequirements = [
  ["web hero gradient", "linear-gradient(135deg, #8d1042 0%, #c9185b 54%, #ed6b95 100%)"],
  ["web reservation card", "Reserve. Pick up. Make it yours."],
  ["web responsive catalog grid", "grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));"],
  ["web staging banner", '<div class="staging-bar">'],
];

for (const [label, requiredText] of webParityRequirements) {
  if (!webSource.includes(requiredText)) {
    failures.push(`web visual requirement missing: ${label}`);
  }
}

if (failures.length) {
  console.error("La Posta visual parity check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`La Posta visual parity check passed: ${checks.length} shared tokens and hero copy are aligned.`);
