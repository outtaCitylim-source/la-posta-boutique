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
  'var API = "/api/v1"',
  'request("/catalog")',
  'request("/looks")',
  'request("/business")',
  'request("/settings")',
  'request("/health")',
  'request("/orders"',
  'request("/signups"',
  "price in store",
  "No card is charged"
];

for (const marker of requiredMarkers) {
  if (!html.toLowerCase().includes(marker.toLowerCase())) {
    fail("missing required marker: " + marker);
  }
}

const openCount = html.split("<script").length - 1;
const closeCount = html.split("</script>").length - 1;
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
const remoteMarkup = html.split("\n").some((line) => {
  const value = line.toLowerCase();
  const approvedBrandFont = value.includes("fonts.googleapis.com") || value.includes("fonts.gstatic.com");
  if (approvedBrandFont) return false;
  return value.includes('href="http://')
    || value.includes('href="https://')
    || value.includes("href='http://")
    || value.includes("href='https://")
    || value.includes('src="http://')
    || value.includes('src="https://')
    || value.includes("src='http://")
    || value.includes("src='https://");
});
if (remoteMarkup) {
  fail("unexpected remote HTML asset or link found; use same-origin assets and API paths");
}

console.log(JSON.stringify({
  ok: true,
  file: "public/index.html",
  inlineScripts: 1,
  requiredMarkers: requiredMarkers.length,
  stagingOnly: true,
  storeSubmission: false
}));
