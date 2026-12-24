// Guarded staging-only verification for POST /api/v1/inventory/receive and
// GET /api/v1/payments/connections. Never targets production and never prints
// PINs or tokens. Restores synthetic stock changes in finally.
//
// Safe local run (PIN typed privately, never saved in shell history or chat):
//   read -rsp "Staging staff PIN: " STAGING_OWNER_PIN; echo
//   STAGING_API_BASE_URL="https://la-posta-boutique-staging.vercel.app" \
//   STAGING_WRITE_CONFIRMATION="YES" \
//   STAGING_OWNER_ID=1 \
//   STAGING_OWNER_PIN="$STAGING_OWNER_PIN" \
//   npm run verify:staging:receiving
//   unset STAGING_OWNER_PIN

const CANONICAL_BASE_URL = "https://la-posta-boutique-staging.vercel.app";
const baseUrl = process.env.STAGING_API_BASE_URL;
const confirmation = process.env.STAGING_WRITE_CONFIRMATION;
const ownerId = Number(process.env.STAGING_OWNER_ID);
const ownerPin = process.env.STAGING_OWNER_PIN;

function fail(message) {
  throw new Error(message);
}

if (baseUrl !== CANONICAL_BASE_URL) {
  fail("Refusing writes: STAGING_API_BASE_URL must equal https://la-posta-boutique-staging.vercel.app.");
}
if (confirmation !== "YES") {
  fail("Refusing writes: STAGING_WRITE_CONFIRMATION must be exactly YES.");
}
if (!Number.isInteger(ownerId) || ownerId < 1) {
  fail("Refusing writes: STAGING_OWNER_ID must be a positive integer.");
}
if (!ownerPin) {
  fail("Refusing writes: STAGING_OWNER_PIN is required and is never printed.");
}

function expect(condition, message) {
  if (!condition) fail(message);
}

function safeServerMessage(body) {
  if (!body || typeof body !== "object") return "request failed";
  const error = body.error;
  if (typeof error === "string") return error;
  if (error && typeof error === "object") return error.message || error.code || "request failed";
  return body.message || "request failed";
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
    try {
      body = JSON.parse(text);
    } catch {
      body = { raw: text.slice(0, 200) };
    }
  }
  if (!response.ok && !options.allowFailure) {
    throw new Error(`${path} returned ${response.status}: ${safeServerMessage(body)}`);
  }
  return { status: response.status, body };
}

function ref(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function summarizeCatalog(products, label) {
  const priced = products.filter((product) => product.priceCents != null);
  const units = products.reduce((sum, product) => sum + Number(product.stock || 0), 0);
  expect(products.length === 11, `${label}: expected 11 products, got ${products.length}`);
  expect(units === 81, `${label}: expected 81 units, got ${units}`);
  expect(priced.length === 1, `${label}: expected 1 priced product, got ${priced.length}`);
  expect(Number(priced[0]?.priceCents) === 9890, `${label}: expected Turquoise Belt at 9890 cents`);
  return {
    productCount: products.length,
    totalUnits: units,
    pricedProductCount: priced.length,
    beltPriceCents: Number(priced[0].priceCents),
  };
}

const evidence = {
  environment: "staging",
  baseUrl: CANONICAL_BASE_URL,
  timestamp: new Date().toISOString(),
  staffId: ownerId,
  paymentsConnections: [],
  catalogBefore: null,
  sequentialProbe: null,
  concurrentProbe: null,
  ledgerCheck: null,
  restoration: null,
  catalogAfter: null,
};

let token = null;
let targetProductId = null;
let addedUnits = 0;

try {
  const login = await call("/api/v1/auth/staff/login", {
    method: "POST",
    body: {
      staffId: ownerId,
      pin: ownerPin,
      deviceLabel: "La Posta staging receiving verification",
      platform: "cli-staging-probe",
      appVersion: "staging-evidence",
    },
  });
  token = login.body.token;
  expect(typeof token === "string" && token.length > 20, "Login did not return a usable session token.");

  const payments = await call("/api/v1/payments/connections", { token });
  const rawConnections = payments.body.connections || payments.body.providers;
  const normalizedConnections = Array.isArray(rawConnections)
    ? rawConnections.map((row) => ({
        provider: String(row.provider || row.name || "").toLowerCase(),
        status: row.status,
      }))
    : rawConnections && typeof rawConnections === "object"
      ? Object.entries(rawConnections).map(([provider, row]) => ({
          provider: String(provider).toLowerCase(),
          status: row && typeof row === "object" ? row.status : row,
        }))
      : [];
  expect(normalizedConnections.length >= 3, "Expected stripe, square, and clover connection entries.");
  for (const provider of ["stripe", "square", "clover"]) {
    const entry = normalizedConnections.find((row) => row.provider === provider);
    expect(entry && entry.status === "not_connected", `Expected ${provider} to report not_connected.`);
  }
  evidence.paymentsConnections = normalizedConnections;

  const beforeProducts = (await call("/api/v1/products", { token })).body.products || [];
  evidence.catalogBefore = summarizeCatalog(beforeProducts, "catalog before receiving probe");
  const belt = beforeProducts.find((product) => /turquoise belt/i.test(String(product.name)));
  expect(belt, "Turquoise Belt was not found in staging catalog.");
  targetProductId = Number(belt.id);
  const beforeStock = Number(belt.stock);

  const seqRef = ref("staging-recv-seq");
  const seqPayload = {
    productId: targetProductId,
    qty: 2,
    reason: "Automated staging receiving verification (will restore immediately)",
    clientRef: seqRef,
  };
  const first = await call("/api/v1/inventory/receive", { method: "POST", token, body: seqPayload });
  expect(first.status === 200 || first.status === 201, `First receiving call returned unexpected HTTP ${first.status}.`);
  expect(first.body.duplicate === false, "First receiving call should return duplicate=false.");
  expect(first.body.movement?.kind === "receiving", `Expected movement.kind=receiving, got ${first.body.movement?.kind}`);
  expect(Number(first.body.movement?.qtyDelta) === 2, "Expected qtyDelta=2 on first receiving call.");
  expect(Number(first.body.balanceAfter) === beforeStock + 2, "Unexpected balanceAfter after first receiving call.");
  addedUnits += 2;

  const replay = await call("/api/v1/inventory/receive", { method: "POST", token, body: seqPayload });
  expect(replay.status === 200, "Replay receiving call did not return HTTP 200.");
  expect(replay.body.duplicate === true, "Replay receiving call should return duplicate=true.");
  expect(Number(replay.body.movement?.id) === Number(first.body.movement?.id), "Replay returned a different movement id.");
  expect(Number(replay.body.balanceAfter) === beforeStock + 2, "Replay changed stock balance.");
  evidence.sequentialProbe = {
    clientRef: seqRef,
    firstStatus: first.status,
    replayStatus: replay.status,
    movementId: Number(first.body.movement.id),
    kind: first.body.movement.kind,
    qtyDelta: Number(first.body.movement.qtyDelta),
    firstDuplicate: first.body.duplicate,
    replayDuplicate: replay.body.duplicate,
    sameMovementId: Number(replay.body.movement.id) === Number(first.body.movement.id),
    balanceBefore: beforeStock,
    balanceAfterFirst: Number(first.body.balanceAfter),
    balanceAfterReplay: Number(replay.body.balanceAfter),
  };

  const raceRef = ref("staging-recv-race");
  const racePayload = {
    productId: targetProductId,
    qty: 1,
    reason: "Automated staging concurrent receiving verification (will restore immediately)",
    clientRef: raceRef,
  };
  const settleRaceCall = (promise) =>
    promise.catch(() => ({ status: 0, body: {} }));
  const [raceA, raceB] = await Promise.all([
    settleRaceCall(call("/api/v1/inventory/receive", {
      method: "POST",
      token,
      body: racePayload,
      allowFailure: true,
    })),
    settleRaceCall(call("/api/v1/inventory/receive", {
      method: "POST",
      token,
      body: racePayload,
      allowFailure: true,
    })),
  ]);
  // Count successful non-duplicate creations before asserting the race contract
  // so finally can restore stock even when a concurrent response is unexpectedly
  // bad or one request fails after the other has committed.
  const raceCreations = [raceA, raceB].filter(
    (res) => (res.status === 200 || res.status === 201) && res.body.duplicate === false,
  ).length;
  addedUnits += raceCreations;
  expect(
    (raceA.status === 200 || raceA.status === 201) && (raceB.status === 200 || raceB.status === 201),
    `Concurrent receiving retries returned unexpected statuses ${raceA.status} and ${raceB.status}.`,
  );
  const dupCount = [raceA, raceB].filter((res) => res.body.duplicate === true).length;
  expect(dupCount === 1, `Expected exactly 1 duplicate=true across concurrent retries, got ${dupCount}.`);
  expect(Number(raceA.body.movement?.id) === Number(raceB.body.movement?.id), "Concurrent retries returned different movement ids.");
  evidence.concurrentProbe = {
    clientRef: raceRef,
    statuses: [raceA.status, raceB.status],
    movementId: Number(raceA.body.movement.id),
    kind: raceA.body.movement.kind,
    duplicateCount: dupCount,
    sameMovementId: Number(raceA.body.movement.id) === Number(raceB.body.movement.id),
    balanceAfter: Number(raceA.body.balanceAfter),
  };

  const movements = (await call(`/api/v1/inventory/movements?productId=${targetProductId}`, { token })).body.movements || [];
  const seqMovementId = Number(first.body.movement.id);
  const raceMovementId = Number(raceA.body.movement.id);
  const seqMatches = movements.filter((row) => Number(row.id) === seqMovementId);
  const raceMatches = movements.filter((row) => Number(row.id) === raceMovementId);
  const ledgerSum = movements.reduce((sum, row) => sum + Number(row.qtyDelta || 0), 0);
  expect(
    seqMatches.length === 1 && seqMatches[0].kind === "receiving" && Number(seqMatches[0].qtyDelta) === 2,
    "Expected exactly one receiving ledger row (+2) for sequential clientRef.",
  );
  expect(
    raceMatches.length === 1 && raceMatches[0].kind === "receiving" && Number(raceMatches[0].qtyDelta) === 1,
    "Expected exactly one receiving ledger row (+1) for concurrent clientRef.",
  );
  expect(ledgerSum === beforeStock + addedUnits, `Ledger sum ${ledgerSum} did not equal expected stock ${beforeStock + addedUnits}.`);
  evidence.ledgerCheck = {
    sequentialMovementId: seqMovementId,
    concurrentMovementId: raceMovementId,
    sequentialRows: seqMatches.length,
    concurrentRows: raceMatches.length,
    ledgerSum,
    expectedStockDuringProbe: beforeStock + addedUnits,
  };

  const restore = await call("/api/v1/inventory/adjust", {
    method: "POST",
    token,
    body: {
      productId: targetProductId,
      qtyDelta: -addedUnits,
      kind: "correction",
      reason: `Automated cleanup for staging receiving probes ${seqRef} and ${raceRef}`,
    },
  });
  expect(restore.status === 200 && Number(restore.body.balanceAfter) === beforeStock, "Cleanup did not restore exact starting stock.");
  evidence.restoration = {
    restoredQtyDelta: -addedUnits,
    movementId: Number(restore.body.movement?.id),
    balanceAfter: Number(restore.body.balanceAfter),
  };
  addedUnits = 0;

  const afterProducts = (await call("/api/v1/products", { token })).body.products || [];
  evidence.catalogAfter = summarizeCatalog(afterProducts, "catalog after receiving probe cleanup");

  console.log(JSON.stringify(evidence, null, 2));
} finally {
  if (token && targetProductId && addedUnits > 0) {
    try {
      await call("/api/v1/inventory/adjust", {
        method: "POST",
        token,
        body: {
          productId: targetProductId,
          qtyDelta: -addedUnits,
          kind: "correction",
          reason: "Emergency cleanup after interrupted staging receiving probe",
        },
      });
    } catch {}
  }
  if (token) {
    try {
      await call("/api/v1/auth/staff/logout", { method: "POST", token });
    } catch {}
  }
}
