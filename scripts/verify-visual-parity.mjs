import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const mobileTheme = readFileSync(join(root, "apps/mobile/src/theme.ts"), "utf8");
const mobileSource = readFileSync(join(root, "apps/mobile/src/screens/Catalog.tsx"), "utf8");
const productsSource = readFileSync(join(root, "apps/mobile/src/screens/Products.tsx"), "utf8");
const appSource = readFileSync(join(root, "apps/mobile/App.tsx"), "utf8");
const appConfig = readFileSync(join(root, "apps/mobile/app.json"), "utf8");

function listSourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return listSourceFiles(path);
    return /\\.(?:tsx?|jsx?)$/.test(entry.name) ? [path] : [];
  });
}

const allNativeSource = [
  join(root, "apps/mobile/App.tsx"),
  ...listSourceFiles(join(root, "apps/mobile/src")),
].map((path) => readFileSync(path, "utf8")).join("\\n");
const webSource = readFileSync(join(root, "public/index.html"), "utf8");

// Light Muse storefront is the design authority: warm white ground, white cards, hot pink hierarchy, turquoise accent, and gold staging strip.
// Do not change these expectations to a dark palette merely to make CI pass.

const failures = [];

const nativeTokens = [
  ["native warm white ground", "#fffcfd", /background:\s*['"]#fffcfd['"]/i],
  ["native hot pink", "#e91e63", /hotPink:\s*['"]#e91e63['"]/i],
  ["native deep pink", "#c2185b", /hotPinkDark:\s*['"]#c2185b['"]/i],
  ["native action pink", "#ff2e7e", /hot:\s*['"]#ff2e7e['"]/i],
  ["native blush", "#fdeef2", /blush:\s*['"]#fdeef2['"]/i],
  ["native white card", "#ffffff", /card:\s*['"]#ffffff['"]/i],
  ["native ink", "#141114", /ink:\s*['"]#141114['"]/i],
  ["native muted copy", "#4c444a", /muted:\s*['"]#4c444a['"]/i],
  ["native border", "#f0ccd6", /border:\s*['"]#f0ccd6['"]/i],
  ["native turquoise", "#43e0cb", /tealBright:\s*['"]#43e0cb['"]/i],
  ["native staging gold", "#9a7900", /staging:\s*['"]#9a7900['"]/i],
];

const webTokens = [
  ["web light ground", "#fffcfd", /--ground:\s*#fffcfd\s*;/i],
  ["web hot pink", "#e91e63", /--pink:\s*#e91e63\s*;/i],
  ["web deep pink", "#c2185b", /--pink-deep:\s*#c2185b\s*;/i],
  ["web action pink", "#ff2e7e", /--hot:\s*#ff2e7e\s*;/i],
  ["web blush", "#fdeef2", /--blush:\s*#fdeef2\s*;/i],
  ["web white card", "#ffffff", /--white:\s*#ffffff\s*;/i],
  ["web ink", "#141114", /--ink:\s*#141114\s*;/i],
  ["web muted copy", "#4c444a", /--muted:\s*#4c444a\s*;/i],
  ["web border", "#f0ccd6", /--line:\s*#f0ccd6\s*;/i],
  ["web turquoise", "#43e0cb", /--turquoise:\s*#43e0cb\s*;/i],
  ["web staging gold", "#9a7900", /--staging:\s*#9a7900\s*;/i],
];

for (const [label, value, pattern] of nativeTokens) {
  if (!pattern.test(mobileTheme)) failures.push(label + " drifted (expected " + value + ")");
}

for (const [label, value, pattern] of webTokens) {
  if (!pattern.test(webSource)) failures.push(label + " drifted (expected " + value + ")");
}

const forbiddenDarkSurfaceLiterals = [
  "background: '#0a0a0c'",
  "--bg: #0a0a0c",
  "--card: #1d161d",
  "--panel: #171217",
];
for (const literal of forbiddenDarkSurfaceLiterals) {
  if (mobileTheme.includes(literal) || webSource.includes(literal)) {
    failures.push("light storefront regressed to dark surface literal: " + literal);
  }
}

const nativeRequirements = [
  ["light appearance", JSON.parse(appConfig).expo.userInterfaceStyle === "light"],
  ["bundled brand fonts", ["Anton", "Archivo", "GreatVibes", "PinyonScript"].every(name =>
    appSource.includes(name + "_400Regular.ttf") && mobileTheme.includes("'" + name + "'"))],
  ["native light catalog surface", mobileSource.includes("Customer-facing storefront header") && mobileTheme.includes("backgroundColor: colors.background")],
  ["native La Posta wordmark", mobileSource.includes("La Posta")],
  ["native Boutique lockup", mobileSource.includes("BOUTIQUE")],
  ["native quote and address block", mobileSource.includes("In order to be irreplaceable one must be different.") && mobileSource.includes("8.2K followers")],
  ["native gold staging banner", appSource.includes("APP_ENVIRONMENT === 'staging'") && appSource.includes("colors.staging")],
  ["native light splash background", appConfig.includes('"backgroundColor": "#fffcfd"')],
  ["native pink category pills", mobileSource.includes("category === c ? s.pillActive : null")],
  ["native white product cards", mobileSource.includes("backgroundColor: colors.white") && mobileSource.includes("borderColor: colors.border")],
  ["native turquoise photo placeholder", mobileSource.includes("👗") && mobileSource.includes("No photo yet")],
  ["native live catalog data selector", mobileSource.includes("featuredProduct") && mobileSource.includes("imageUrl")],
  ["native camera modal token", productsSource.includes("backgroundColor: colors.darkPanel")],
  ["responsive product imagery", mobileSource.includes("const imageHeight = contentWidth >= 900 ? 210 : contentWidth >= 560 ? 180 : 150;")],
  ["native catalog accessibility", mobileSource.includes("accessibilityLabel") && mobileSource.includes("Filter catalog by") && mobileSource.includes("accessibilityState={{ selected: category === c }}")],
];

for (const [label, passed] of nativeRequirements) {
  if (!passed) failures.push("native visual requirement missing: " + label);
}

const forbiddenNativeLiterals = ["#0a0a0c", "#141114", "#1d161d", "#171217", "#000000", "#111"];
for (const literal of forbiddenNativeLiterals) {
  // The shared ink token is allowed for text, never as a dark screen literal.
  const source = allNativeSource.replace("ink: '#141114'", "");
  if (source.includes(literal)) {
    failures.push("native screen still uses old dark literal: " + literal);
  }
}

const webRequirements = [
  ["local brand fonts", !webSource.includes("fonts.googleapis.com") &&
    ["Anton", "Archivo", "ArchivoBold", "GreatVibes", "PinyonScript"].every(name => webSource.includes("/fonts/" + name + ".ttf"))],
  ["web light ground", webSource.includes("--ground: #fffcfd")],
  ["web ink hero frame", webSource.includes("background: var(--ink)") && webSource.includes("border: 2px solid var(--turquoise)")],
  ["web staging gold strip", webSource.includes("background: var(--staging)")],
  ["web pink pill navigation", webSource.includes("nav-primary") && webSource.includes("border-radius: 999px")],
  ["web white product cards", webSource.includes("background: var(--white)")],
  ["web turquoise accent", webSource.includes("--turquoise: #43e0cb")],
  ["web centered 1080px shell", webSource.includes("width: min(1080px")],
  ["web reference fonts", webSource.includes("Pinyon Script") && webSource.includes("Great Vibes") && webSource.includes("Anton") && webSource.includes("Archivo")],
  ["web info strip", webSource.includes('class="info-strip"')],
  ["web app panel", webSource.includes('id="app"') && webSource.includes("The staging ecosystem")],
  ["web lookbook section", webSource.includes("lookbook-grid")],
  ["web responsive catalog grid", webSource.includes("grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));")],
  ["web staging marker", webSource.includes("Staging storefront")],
  ["Muse storefront photography and VIP goals", webSource.includes("url('/western.jpg')") && mobileSource.includes("western.jpg") && webSource.includes('class="stamps"') && readFileSync(join(root, "apps/mobile/assets/western.jpg")).length > 0],
  ["web photo placeholder", webSource.includes('class="product-placeholder"') && webSource.includes("no photo yet")],
];

for (const [label, passed] of webRequirements) {
  if (!passed) failures.push("web visual requirement missing: " + label);
}

const sharedBrandLanguage = [
  ["shared pink brand", mobileSource.includes("BOUTIQUE") && webSource.includes("Boutique")],
  ["shared staff boundary", mobileSource.includes("Staff sign-in") && webSource.includes("card payments stay disconnected")],
  ["shared staging truth", appSource.includes("Development build") && webSource.includes("No real card payments")],
];

for (const [label, passed] of sharedBrandLanguage) {
  if (!passed) failures.push("shared brand language missing: " + label);
}

if (failures.length) {
  console.error("La Posta visual parity check failed:");
  for (const failure of failures) console.error("- " + failure);
  process.exit(1);
}

console.log("La Posta visual parity check passed: light storefront palette, gold staging status, pink brand hierarchy, turquoise placeholder accent, and responsive native/web structure are aligned.");
