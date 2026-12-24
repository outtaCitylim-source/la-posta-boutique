import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const mobileTheme = readFileSync(join(root, "apps/mobile/src/theme.ts"), "utf8");
const mobileSource = readFileSync(join(root, "apps/mobile/src/screens/Catalog.tsx"), "utf8");
const productsSource = readFileSync(join(root, "apps/mobile/src/screens/Products.tsx"), "utf8");
const webSource = readFileSync(join(root, "public/index.html"), "utf8");

const failures = [];

const nativeTokens = [
  ["native hot pink", "#e91e63", /hotPink:\s*['"]#e91e63['"]/i],
  ["native deep pink", "#c2185b", /hotPinkDark:\s*['"]#c2185b['"]/i],
  ["native hot accent", "#ff2e7e", /hot:\s*['"]#ff2e7e['"]/i],
  ["native blush accent", "#fdeef2", /blush:\s*['"]#fdeef2['"]/i],
  ["native black ground", "#0a0a0c", /background:\s*['"]#0a0a0c['"]/i],
  ["native ink", "#141114", /ink:\s*['"]#141114['"]/i],
  ["native soft ink", "#5c4f56", /inkSoft:\s*['"]#5c4f56['"]/i],
  ["native muted text", "#b3a1ab", /muted:\s*['"]#b3a1ab['"]/i],
  ["native teal", "#0b7c6e", /teal:\s*['"]#0b7c6e['"]/i],
  ["native dark teal", "#095c51", /tealDark:\s*['"]#095c51['"]/i],
  ["native bright teal", "#43e0cb", /tealBright:\s*['"]#43e0cb['"]/i],
  ["native card", "#1d161d", /card:\s*['"]#1d161d['"]/i],
  ["native line", "#3a3038", /border:\s*['"]#3a3038['"]/i],
  ["native danger", "#f28b82", /danger:\s*['"]#f28b82['"]/i],
  ["native warning", "#e0b34c", /warning:\s*['"]#e0b34c['"]/i],
  ["native dark panel", "#171217", /darkPanel:\s*['"]#171217['"]/i],
  ["native soft pink", "#ff7eb0", /pinkSoft:\s*['"]#ff7eb0['"]/i],
  ["native hero rose", "#ffd3e2", /heroRose:\s*['"]#ffd3e2['"]/i],
  ["native hero copy", "#fff3f7", /heroCopy:\s*['"]#fff3f7['"]/i],
  ["native hero soft", "#ffe7ef", /heroSoft:\s*['"]#ffe7ef['"]/i],
  ["native hero glass", "rgba(255,255,255,0.16)", /heroGlass:\s*['"]rgba\(255,255,255,0\.16\)['"]/i],
];

const webTokens = [
  ["web pink", "#e91e63", /--pink:\s*#e91e63\s*;/i],
  ["web deep pink", "#c2185b", /--pink-dark:\s*#c2185b\s*;/i],
  ["web hot accent", "#ff2e7e", /--hot:\s*#ff2e7e\s*;/i],
  ["web soft pink", "#ff7eb0", /--pink-soft:\s*#ff7eb0\s*;/i],
  ["web ink", "#141114", /--ink:\s*#141114\s*;/i],
  ["web soft ink", "#5c4f56", /--ink-soft:\s*#5c4f56\s*;/i],
  ["web muted", "#b3a1ab", /--muted:\s*#b3a1ab\s*;/i],
  ["web grey", "#b8aeb4", /--grey:\s*#b8aeb4\s*;/i],
  ["web blush", "#fdeef2", /--blush:\s*#fdeef2\s*;/i],
  ["web black ground", "#0a0a0c", /--(?:bg|cream):\s*#0a0a0c\s*;/i],
  ["web card", "#1d161d", /--card:\s*#1d161d\s*;/i],
  ["web panel", "#171217", /--panel:\s*#171217\s*;/i],
  ["web line", "#3a3038", /--line:\s*#3a3038\s*;/i],
  ["web teal", "#0b7c6e", /--teal:\s*#0b7c6e\s*;/i],
  ["web dark teal", "#095c51", /--teal-dark:\s*#095c51\s*;/i],
  ["web bright teal", "#43e0cb", /--teal-bright:\s*#43e0cb\s*;/i],
  ["web gold", "#bd7c18", /--gold:\s*#bd7c18\s*;/i],
  ["web danger", "#f28b82", /--danger:\s*#f28b82\s*;/i],
];

for (const [label, value, pattern] of nativeTokens) {
  if (!pattern.test(mobileTheme)) failures.push(label + " drifted (expected " + value + ")");
}

for (const [label, value, pattern] of webTokens) {
  if (!pattern.test(webSource)) failures.push(label + " drifted (expected " + value + ")");
}

const nativeRequirements = [
  ["native dark hero surface", mobileTheme.includes("backgroundColor: colors.dark") && mobileSource.includes("<View style={[s.hero,")],
  ["native hero headline", mobileSource.includes("BOOTS, DENIM & TURQUOISE — STRAIGHT FROM POST, TEXAS")],
  ["native turquoise outline", mobileSource.includes("borderColor: colors.tealBright")],
  ["native La Posta wordmark", mobileSource.includes("La Posta<Text style={{ color: colors.hot }}>.</Text>")],
  ["native brand eyebrow", mobileSource.includes("WESTERN STYLE · SMALL-TOWN HEART")],
  ["native reservation promise", mobileSource.includes("Reserve. Pick up. Make it yours.")],
  ["native camera modal token", productsSource.includes("backgroundColor: colors.darkPanel")],
  ["responsive product imagery", mobileSource.includes("const imageHeight = contentWidth >= 900 ? 210 : contentWidth >= 560 ? 180 : 150;")],
  ["native live catalog hero art", mobileSource.includes("const featuredProduct = useMemo") && mobileSource.includes("source={{ uri: featuredProduct.imageUrl }}") && mobileSource.includes("LIVE CATALOG")],
  ["native catalog accessibility", mobileSource.includes('accessibilityLabel={`Filter catalog by ${c}`') && mobileSource.includes('accessibilityState={{ selected: category === c }}') && mobileSource.includes('accessibilityHint="Opens product details"')],
  ["native photo pending placeholder", mobileSource.includes("Photo pending") && mobileSource.includes("colors.darkPanel") && mobileSource.includes("fonts.script")],
];

for (const [label, passed] of nativeRequirements) {
  if (!passed) failures.push("native visual requirement missing: " + label);
}

const forbiddenNativeLiterals = ["#ffd3e2", "#fff3f7", "#ffe7ef", "rgba(255,255,255,0.16)", "#000000", "#111"];
for (const literal of forbiddenNativeLiterals) {
  if (mobileSource.includes(literal) || productsSource.includes(literal)) {
    failures.push("native screen uses un-tokenized color literal: " + literal);
  }
}

const webRequirements = [
  ["web dark hero gradient", webSource.includes("linear-gradient(135deg, #0a0a0c 0%, #141114 100%)")],
  ["web turquoise hero edge", webSource.includes("border-bottom: 3px solid var(--teal-bright)")],
  ["web hero headline", webSource.includes("Your next favorite piece is waiting.")],
  ["web reservation card", webSource.includes("Reserve. Pick up. Make it yours.")],
  ["web responsive catalog grid", webSource.includes("grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));")],
  ["web staging banner", webSource.includes('<div class="staging-bar">')],
  ["web live catalog hero art", webSource.includes('id="hero-art"') && webSource.includes('id="hero-art-image"') && webSource.includes('var featured = products.find')],
  ["web photo pending placeholder", webSource.includes('class="product-placeholder"') && webSource.includes("photo pending")],
];

for (const [label, passed] of webRequirements) {
  if (!passed) failures.push("web visual requirement missing: " + label);
}

const sharedBrandLanguage = [
  ["shared western eyebrow", mobileSource.toLowerCase().includes("western style") && webSource.toLowerCase().includes("western style")],
  ["shared reservation promise", mobileSource.includes("Reserve. Pick up. Make it yours.") && webSource.includes("Reserve. Pick up. Make it yours.")],
  ["shared small-town language", mobileSource.toLowerCase().includes("small-town") && webSource.toLowerCase().includes("small-town")],
];

for (const [label, passed] of sharedBrandLanguage) {
  if (!passed) failures.push("shared brand language missing: " + label);
}

if (failures.length) {
  console.error("La Posta visual parity check failed:");
  for (const failure of failures) console.error("- " + failure);
  process.exit(1);
}

console.log("La Posta visual parity check passed: native and web dark palettes, platform-specific hero structure, and shared brand language are aligned.");