const CANONICAL_BASE_URL = "https://la-posta-boutique-staging.vercel.app";
const SYNTHETIC_IMAGE = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAEAAAAAAAAAAAAAAAAAAAAA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABBQJ//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAwEBPwF//8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAgBAgEBPwF//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQAGPwJ//8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPyF//9k=";
const baseUrl = process.env.STAGING_API_BASE_URL;
const confirmation = process.env.STAGING_WRITE_CONFIRMATION;
const ownerId = Number(process.env.STAGING_OWNER_ID);
const ownerPin = process.env.STAGING_OWNER_PIN;

function fail(message) { throw new Error(message); }
function expect(condition, message) { if (!condition) fail(message); }
function unwrap(body, key) {
  if (body && body[key] != null) return body[key];
  if (body && body.data && body.data[key] != null) return body.data[key];
  return body;
}
function safeServerMessage(body) {
  if (!body || typeof body !== "object") return "request failed";
  const error = body.error;
  if (typeof error === "string") return error;
  if (error && typeof error === "object") return error.message || error.code || "request failed";
  return body.message || "request failed";
}

function approvedCatalogSummary(products, label) {
  const priced = products.filter((item) => item.priceCents != null);
  const units = products.reduce((sum, item) => sum + Number(item.stock || 0), 0);
  expect(products.length === 11, `${label}: expected 11 products, got ${products.length}`);
  expect(units === 81, `${label}: expected 81 units, got ${units}`);
  expect(priced.length === 1, `${label}: expected exactly one priced product, got ${priced.length}`);
  expect(Number(priced[0]?.priceCents) === 9890, `${label}: expected the priced product at 9890 cents`);
  expect(products.filter((item) => item.priceCents == null).length === 10, `${label}: expected ten unpriced products`);
  return { productCount: products.length, units, pricedProductCount: priced.length, beltPriceCents: Number(priced[0].priceCents) };
}
async function call(path, options = {}) {
  const headers = { accept: "application/json" };
  if (options.token) headers.authorization = "Bearer " + options.token;
  if (options.body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(new URL(path, baseUrl), {
    method: options.method || "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const text = await response.text();
  let body = {};
  if (text) {
    try { body = JSON.parse(text); } catch { body = { raw: text.slice(0, 200) }; }
  }
  if (!response.ok) throw new Error(path + " returned " + response.status + ": " + safeServerMessage(body));
  return { status: response.status, body };
}

if (baseUrl !== CANONICAL_BASE_URL) fail("Refusing writes: staging URL guard failed.");
if (confirmation !== "YES") fail("Refusing writes: confirmation must be exactly YES.");
if (!Number.isInteger(ownerId) || ownerId < 1) fail("Refusing writes: STAGING_OWNER_ID must be a positive integer.");
if (!ownerPin) fail("Refusing writes: STAGING_OWNER_PIN is required and is never printed.");

let token = null;
let productId = null;
let originalImageKey;
let originalCaptured = false;
let restored = false;

async function restoreOriginal() {
  if (!originalCaptured || !token || productId == null) return;
  if (originalImageKey == null) {
    await call("/api/v1/products/" + productId + "/photo", { method: "DELETE", token });
  } else {
    await call("/api/v1/products/" + productId + "/photo", { method: "POST", token, body: { imageKey: originalImageKey } });
  }
  restored = true;
}

const evidence = {
  baseUrl: CANONICAL_BASE_URL,
  timestamp: new Date().toISOString(),
  staffId: ownerId,
  product: {},
};

try {
  const login = await call("/api/v1/auth/staff/login", {
    method: "POST",
    body: { staffId: ownerId, pin: ownerPin, deviceLabel: "La Posta staging photo evidence", platform: "github-actions", appVersion: "staging-photo-evidence" },
  });
  token = login.body.token;
  const staff = login.body.staff || {};
  expect(typeof token === "string" && token.length > 20, "Login did not return a usable session token.");
  expect(staff.role === "owner" || staff.role === "consultant", "The supplied staff place cannot manage product photos.");

  const initial = await call("/api/v1/products", { token });
  const products = initial.body.products || [];
  evidence.catalogBefore = approvedCatalogSummary(products, "catalog before synthetic photo");
  const product = products.find((item) => /turquoise belt/i.test(String(item.name)));
  expect(product, "Turquoise Belt was not found in staging.");
  productId = Number(product.id);
  expect(Number.isInteger(productId) && productId > 0, "Photo evidence product id is invalid.");
  originalImageKey = product.imageKey == null ? null : String(product.imageKey);
  originalCaptured = true;
  evidence.product = {
    id: productId,
    name: product.name,
    originalImagePresent: originalImageKey !== null,
    originalImageLength: originalImageKey === null ? 0 : originalImageKey.length,
  };

  const saved = await call("/api/v1/products/" + productId + "/photo", {
    method: "POST",
    token,
    body: { imageKey: SYNTHETIC_IMAGE },
  });
  const savedProduct = unwrap(saved.body, "product");
  expect(saved.status === 200 && savedProduct.imageKey === SYNTHETIC_IMAGE, "Synthetic photo was not accepted by the API.");

  const reloaded = await call("/api/v1/products", { token });
  const reloadedProduct = (reloaded.body.products || []).find((item) => Number(item.id) === productId);
  expect(reloadedProduct && reloadedProduct.imageKey === SYNTHETIC_IMAGE, "Synthetic photo did not persist through catalog reload.");
  evidence.product.syntheticPersistedOnReload = true;

  await restoreOriginal();
  const finalRead = await call("/api/v1/products", { token });
  const finalProduct = (finalRead.body.products || []).find((item) => Number(item.id) === productId);
  const finalImageKey = finalProduct && finalProduct.imageKey == null ? null : String(finalProduct && finalProduct.imageKey);
  expect(finalProduct && finalImageKey === originalImageKey, "Original product photo was not restored exactly.");
  evidence.product.restoredExactly = true;
  evidence.product.finalImagePresent = finalImageKey !== null;
  const finalCatalog = await call("/api/v1/products", { token });
  evidence.catalogAfter = approvedCatalogSummary(finalCatalog.body.products || [], "catalog after synthetic photo cleanup");
  evidence.status = "passed";
  console.log(JSON.stringify(evidence, null, 2));
} catch (error) {
  evidence.status = "failed";
  evidence.error = error instanceof Error ? error.message : "staging photo probe failed";
  console.log(JSON.stringify(evidence, null, 2));
  process.exitCode = 1;
} finally {
  if (token && originalCaptured && !restored) {
    try { await restoreOriginal(); } catch {}
  }
  if (token) {
    try { await call("/api/v1/auth/staff/logout", { method: "POST", token }); } catch {}
  }
}
