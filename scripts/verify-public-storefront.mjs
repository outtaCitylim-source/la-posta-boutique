import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("public/index.html", "utf8");

function fail(message) {
  console.error("PUBLIC_STOREFRONT_CHECK_FAILED: " + message);
  process.exit(1);
}

const requiredMarkers = [
  "Staging storefront",
  "catalog-grid",
  "reserve-form",
  "rewards-form",
  "/api/v1/catalog",
  "/api/v1/looks",
  "/api/v1/business",
  "/api/v1/settings",
  "/api/v1/health",
  "/api/v1/orders",
  "/api/v1/signups",
  "price in store",
  "No card is charged"
];

for (const marker of requiredMarkers) {
  if (!html.toLowerCase().includes(marker.toLowerCase())) {
    fail("missing required marker: " + marker);
  }
}

const openCount = (html.match(/<script/gi) || []).length;
const closeCount = (html.match(/<\\/script>/gi) || []).length;
if (openCount !== 1 || closeCount !== 1) {
  fail("expected exactly one inline script, found " + openCount + " open and " + closeCount + " close tags");
}

const scriptStart = html.indexOf("<script");
const bodyStart = html.indexOf(">", scriptStart) + 1;
const bodyEnd = html.indexOf("</script>", bodyStart);
if (scriptStart < 0 || bodyStart <= 0 || bodyEnd < bodyStart) {
  fail("could not extract inline JavaScript");
}

try {
  new vm.Script(html.slice(bodyStart, bodyEnd), { filename: "public/index.html:inline-script" });
} catch (error) {
  fail("inline JavaScript does not compile: " + (error instanceof Error ? error.message : String(error)));
}

const lower = html.toLowerCase();
if (lower.includes("eas submit") || lower.includes("--auto-submit") || lower.includes("fastlane pilot")) {
  fail("store submission command found in public storefront");
}
if (lower.includes("http://") || lower.includes("https://")) {
  fail("unexpected remote URL found in public storefront; use same-origin API paths");
}

console.log(JSON.stringify({
  ok: true,
  file: "public/index.html",
  inlineScripts: 1,
  requiredMarkers: requiredMarkers.length,
  stagingOnly: true,
  storeSubmission: false
}));
