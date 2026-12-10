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

const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)];
if (scripts.length !== 1) {
  fail("expected exactly one inline script, found " + scripts.length);
}

try {
  new vm.Script(scripts[0][1], { filename: "public/index.html:inline-script" });
} catch (error) {
  fail("inline JavaScript does not compile: " + (error instanceof Error ? error.message : String(error)));
}

if (/eas\\s+submit|--auto-submit|fastlane\\s+(pilot|deliver|upload)/i.test(html)) {
  fail("store submission command found in public storefront");
}
if (/https?:\\/\\/(?!la-posta-boutique-staging\\.vercel\\.app)/i.test(html)) {
  fail("unexpected remote URL found in public storefront");
}

console.log(JSON.stringify({
  ok: true,
  file: "public/index.html",
  inlineScripts: scripts.length,
  requiredMarkers: requiredMarkers.length,
  stagingOnly: true,
  storeSubmission: false
}));
