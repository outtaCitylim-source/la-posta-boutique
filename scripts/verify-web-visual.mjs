import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const url = process.env.STAGING_WEB_URL || "https://la-posta-boutique-staging.vercel.app";
const outputDir = process.env.OUTPUT_DIR || "artifacts/web-visual";
const playwrightRoot = process.env.PLAYWRIGHT_ROOT;
if (!playwrightRoot) throw new Error("PLAYWRIGHT_ROOT is required");

await fs.mkdir(outputDir, { recursive: true });
const { chromium } = await import(
  pathToFileURL(path.join(playwrightRoot, "node_modules/playwright/index.mjs")).href
);

const surfaces = [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "tablet", width: 1024, height: 1366 },
  { name: "phone", width: 390, height: 844 },
];
const requiredCopy = [
  "West Texas, your way.",
  "La Posta VIP",
  "La Posta",
];
const requiredStagingCopy = [
  "Staging storefront",
  "No real card payments",
  "Internal testing only",
  "Price in store",
];
const results = [];
const failures = [];
const browser = await chromium.launch({ headless: true });

try {
  for (const surface of surfaces) {
    const page = await browser.newPage({
      viewport: { width: surface.width, height: surface.height },
      deviceScaleFactor: 1,
      colorScheme: "light",
    });
    const result = {
      surface: surface.name,
      viewport: surface,
      url,
      status: null,
      productCount: null,
      stockCount: null,
      screenshot: `${surface.name}.png`,
    };
    try {
      const response = await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      result.status = response?.status() ?? null;
      if (!response || result.status < 200 || result.status >= 400) {
        throw new Error(`unexpected HTTP status ${result.status}`);
      }

      await page.waitForFunction(
        () =>
          document.querySelector("#hero-product-count")?.textContent?.trim() === "11" &&
          document.querySelector("#hero-stock-count")?.textContent?.trim() === "81",
        undefined, { timeout: 60000 },
      );

      const bodyText = await page.locator("body").innerText();
      const normalizedBodyText = bodyText.toLocaleLowerCase();
      for (const copy of requiredCopy) {
        if (!normalizedBodyText.includes(copy.toLocaleLowerCase())) {
          throw new Error(`missing required storefront copy: ${copy}`);
        }
      }
      for (const copy of requiredStagingCopy) {
        if (!normalizedBodyText.includes(copy.toLocaleLowerCase())) {
          throw new Error(`missing required staging safety copy: ${copy}`);
        }
      }

      await page.locator("#motion").waitFor({ state: "visible" });
      await page.locator("#shop").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
      await page.locator("#guide-box").waitFor({ state: "visible", timeout: 5000 });
      await page.locator("#guide-next").click();
      if (!(await page.locator("#guide-link").getAttribute("href"))?.startsWith("#")) throw new Error("Missing shopping tip destination");
      await page.locator(".guide-close").click();
      await page.locator("#guide-open").waitFor({ state: "visible" });
      await page.evaluate(() => window.scrollTo({top: 0, behavior: "instant"}));
      const catalogStatus = await page.locator("#catalog-status").innerText();
      if (!catalogStatus.includes("Live staging catalog connected.")) {
        throw new Error(`catalog status is not live staging: ${catalogStatus}`);
      }
      const reserveButtonCount = await page.locator("button[data-reserve]").count();
      if (reserveButtonCount < 1) {
        throw new Error("live catalog rendered no reservable priced item");
      }

      result.productCount = await page.locator("#hero-product-count").textContent();
      result.stockCount = await page.locator("#hero-stock-count").textContent();
      result.reserveButtonCount = reserveButtonCount;
      await page.screenshot({
        path: path.join(outputDir, result.screenshot),
        fullPage: true,
      });
      results.push(result);
    } catch (error) {
      failures.push(`${surface.name}: ${error instanceof Error ? error.message : String(error)}`);
      results.push({ ...result, error: error instanceof Error ? error.message : String(error) });
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}

const manifest = {
  environment: "staging",
  url,
  commit: process.env.GITHUB_SHA || "local",
  run: process.env.GITHUB_RUN_ID || "local",
  publicReadsOnly: true,
  productionTargeted: false,
  paymentProviderUsed: false,
  physicalDeviceEvidence: false,
  surfaces: results,
  failures,
};
await fs.writeFile(
  path.join(outputDir, "web-visual-evidence.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
if (failures.length > 0) {
  throw new Error(`web visual verification failed: ${failures.join("; ")}`);
}
console.log(JSON.stringify(manifest, null, 2));
