const CANONICAL_BASE_URL = "https://la-posta-boutique-staging.vercel.app";
const baseUrl = process.env.STAGING_API_BASE_URL;
const confirmation = process.env.STAGING_WRITE_CONFIRMATION;
const ownerId = Number(process.env.STAGING_OWNER_ID);
const ownerPin = process.env.STAGING_OWNER_PIN;

function fail(message) {
  throw new Error(message);
}

if (baseUrl !== CANONICAL_BASE_URL) fail("Refusing writes: STAGING_API_BASE_URL must equal the canonical staging URL.");
if (confirmation !== "YES") fail("Refusing writes: STAGING_WRITE_CONFIRMATION must be exactly YES.");
if (!Number.isInteger(ownerId) || ownerId < 1) fail("Refusing writes: STAGING_OWNER_ID must be a positive integer Actions secret.");
if (!ownerPin) fail("Refusing writes: STAGING_OWNER_PIN is required and is never printed.");

function expect(condition, message) {
  if (!condition) fail(message);
}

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
  const priced = products.filter((product) => product.priceCents != null);
  const units = products.reduce((sum, product) => sum + Number(product.stock || 0), 0);
  expect(products.length === 11, `${label}: expected 11 products, got ${products.length}`);
  expect(units === 81, `${label}: expected 81 units, got ${units}`);
  expect(priced.length === 1, `${label}: expected exactly one priced product, got ${priced.length}`);
  expect(Number(priced[0]?.priceCents) === 9890, `${label}: expected the priced product at 9890 cents`);
  expect(products.filter((product) => product.priceCents == null).length === 10, `${label}: expected ten unpriced products`);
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
  if (!response.ok && !options.allowFailure) {
    throw new Error(path + " returned " + response.status + ": " + safeServerMessage(body));
  }
  return { status: response.status, body };
}

function ref(prefix) {
  return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

const evidence = {
  baseUrl: CANONICAL_BASE_URL,
  timestamp: new Date().toISOString(),
  staffId: ownerId,
  product: {},
  cashSale: {},
  checkSale: {},
  refundSale: {},
  reservation: {},
  closeout: {},
};

let token = null;
let cashSaleId = null;
let cashVoided = false;
let checkSaleId = null;
let checkVoided = false;
let refundSaleId = null;
let refundRestored = false;
const reservationOrderIds = [];

try {
  const login = await call("/api/v1/auth/staff/login", {
    method: "POST",
    body: {
      staffId: ownerId,
      pin: ownerPin,
      deviceLabel: "La Posta staging write evidence",
      platform: "github-actions",
      appVersion: "staging-evidence",
    },
  });
  token = login.body.token;
  const staff = login.body.staff || {};
  expect(typeof token === "string" && token.length > 20, "Login did not return a usable session token.");
  expect(staff.role === "owner" || staff.role === "consultant", "The supplied staff place cannot void evidence sales.");

  const productsResponse = await call("/api/v1/products", { token });
  const products = productsResponse.body.products || [];
  const belt = products.find((product) => /turquoise belt/i.test(String(product.name)));
  expect(belt, "Turquoise Belt was not found in the staging catalog.");
  expect(Number(belt.priceCents) === 9890, "Turquoise Belt is not priced at 9890 cents in staging.");
  const beforeStock = Number(belt.stock);
  expect(Number.isFinite(beforeStock) && beforeStock > 0, "Turquoise Belt has no available staging stock.");
  evidence.catalogBefore = approvedCatalogSummary(products, "catalog before synthetic writes");
  const item = {
    productId: Number(belt.id),
    productName: belt.name,
    size: Array.isArray(belt.sizes) && belt.sizes.length ? belt.sizes[0] : null,
    qty: 1,
    priceCents: 9890,
  };
  evidence.product = { id: Number(belt.id), name: belt.name, priceCents: 9890, stockBefore: beforeStock };

  // Prove the durable store cannot oversell a public reservation under concurrency.
  // The requests use different clientRefs so this tests stock atomicity, not only idempotency.
  const reservationQty = Math.floor(beforeStock / 2) + 1;
  const reservationBodies = ["a", "b"].map((suffix) => ({
    clientRef: ref("staging-reservation-" + suffix),
    customerName: "Synthetic staging reservation",
    items: [{ ...item, qty: reservationQty }],
  }));
  const reservationResponses = await Promise.all(
    reservationBodies.map((body) =>
      call("/api/v1/orders", { method: "POST", body, allowFailure: true }),
    ),
  );
  const successfulReservations = reservationResponses.filter((response) => response.status === 201);
  expect(
    successfulReservations.length === 1,
    "Concurrent reservations must produce exactly one success; statuses were " +
      reservationResponses.map((response) => response.status).join(","),
  );
  for (const response of successfulReservations) {
    const order = unwrap(response.body, "order");
    const orderId = Number(order.id);
    expect(Number.isInteger(orderId) && orderId > 0, "Successful reservation did not return a numeric order id.");
    reservationOrderIds.push(orderId);
    const cancelled = await call("/api/v1/orders/" + orderId + "/status", {
      method: "POST",
      token,
      body: { status: "cancelled" },
    });
    const cancelledOrder = unwrap(cancelled.body, "order");
    expect(
      cancelled.status === 200 && cancelledOrder.status === "cancelled",
      "Successful synthetic reservation did not cancel cleanly.",
    );
  }
  const afterReservationResponse = await call("/api/v1/products", { token });
  const afterReservationProducts = afterReservationResponse.body.products || [];
  const afterReservationBelt = afterReservationProducts.find(
    (product) => Number(product.id) === Number(belt.id),
  );
  expect(
    Number(afterReservationBelt && afterReservationBelt.stock) === beforeStock,
    "Concurrent reservation cleanup did not restore the original stock.",
  );
  evidence.reservation = {
    qtyEach: reservationQty,
    statuses: reservationResponses.map((response) => response.status),
    successfulCount: successfulReservations.length,
    cancelledOrderIds: reservationOrderIds,
    stockRestored: true,
  };

  const cashClientRef = ref("staging-cash");
  const cashBody = {
    method: "cash",
    clientRef: cashClientRef,
    discountPct: 0,
    tenderedCents: 11000,
    items: [item],
  };
  const cashResponse = await call("/api/v1/sales", { method: "POST", token, body: cashBody });
  const cashSale = unwrap(cashResponse.body, "sale");
  cashSaleId = Number(cashSale.id);
  expect(cashResponse.status === 201 && Number.isInteger(cashSaleId), "Cash sale was not created with a numeric id.");
  expect(cashSale.method === "cash", "Cash evidence returned the wrong payment method.");
  expect(cashSale.paymentStatus === "succeeded", "Cash evidence did not return paymentStatus=succeeded.");
  expect(Number(cashSale.totalCents) === 10706, "Cash sale total did not equal $107.06.");
  expect(Number(cashSale.changeCents) === 294, "Cash sale change did not equal $2.94.");
  expect(typeof cashSale.receiptNumber === "string" && /^LP-/.test(cashSale.receiptNumber), "Cash sale did not return an LP receipt number.");
  const duplicateResponse = await call("/api/v1/sales", { method: "POST", token, body: cashBody });
  const duplicateSale = unwrap(duplicateResponse.body, "sale");
  expect(duplicateResponse.status === 200 && Number(duplicateSale.id) === cashSaleId, "Duplicate clientRef did not return the original cash sale.");
  evidence.cashSale = {
    id: cashSaleId,
    receiptNumber: cashSale.receiptNumber,
    totalCents: Number(cashSale.totalCents),
    changeCents: Number(cashSale.changeCents),
    duplicateReturnedSameId: true,
  };

  const cashVoid = await call("/api/v1/sales/" + cashSaleId + "/void", {
    method: "POST",
    token,
    body: { reason: "Automated staging evidence; restore immediately." },
  });
  const voidedCashSale = unwrap(cashVoid.body, "sale");
  expect(cashVoid.status === 200 && voidedCashSale.status === "voided", "Cash sale was not voided cleanly.");
  cashVoided = true;

  const checkBody = {
    method: "check",
    clientRef: ref("staging-check"),
    checkNumber: ref("CHK"),
    discountPct: 0,
    items: [item],
  };
  const checkResponse = await call("/api/v1/sales", { method: "POST", token, body: checkBody });
  const checkSale = unwrap(checkResponse.body, "sale");
  checkSaleId = Number(checkSale.id);
  expect(checkResponse.status === 201 && Number.isInteger(checkSaleId), "Check sale was not created with a numeric id.");
  expect(checkSale.method === "check", "Check evidence returned the wrong payment method.");
  expect(checkSale.paymentStatus === "pending", "Check sale did not remain paymentStatus=pending.");
  expect(checkSale.checkNumber === checkBody.checkNumber, "Check sale did not return the submitted check number.");
  expect(Number(checkSale.totalCents) === 10706, "Check sale total did not equal $107.06.");
  evidence.checkSale = {
    id: checkSaleId,
    receiptNumber: checkSale.receiptNumber,
    totalCents: Number(checkSale.totalCents),
    paymentStatus: checkSale.paymentStatus,
  };

  const checkVoid = await call("/api/v1/sales/" + checkSaleId + "/void", {
    method: "POST",
    token,
    body: { reason: "Automated staging evidence; restore immediately." },
  });
  const voidedCheckSale = unwrap(checkVoid.body, "sale");
  expect(checkVoid.status === 200 && voidedCheckSale.status === "voided", "Check sale was not voided cleanly.");
  checkVoided = true;

  const refundBody = {
    method: "cash",
    clientRef: ref("staging-refund"),
    discountPct: 0,
    tenderedCents: 11000,
    items: [item],
  };
  const refundSaleResponse = await call("/api/v1/sales", { method: "POST", token, body: refundBody });
  const refundSale = unwrap(refundSaleResponse.body, "sale");
  refundSaleId = Number(refundSale.id);
  expect(refundSaleResponse.status === 201 && Number.isInteger(refundSaleId), "Refund evidence sale was not created with a numeric id.");
  expect(Number(refundSale.totalCents) === 10706, "Refund evidence sale total did not equal $107.06.");

  const refundResponse = await call("/api/v1/sales/" + refundSaleId + "/refund", {
    method: "POST",
    token,
    body: { amountCents: 10706, note: "Automated staging evidence; restore immediately." },
  });
  const refundedSale = unwrap(refundResponse.body, "sale");
  expect(
    refundResponse.status === 200 &&
      refundedSale.status === "refunded" &&
      refundedSale.paymentStatus === "refunded" &&
      Number(refundedSale.refundedCents) === 10706,
    "Full cash refund did not restore the sale truthfully.",
  );
  refundRestored = true;
  evidence.refundSale = {
    id: refundSaleId,
    receiptNumber: refundSale.receiptNumber,
    totalCents: Number(refundedSale.totalCents),
    refundedCents: Number(refundedSale.refundedCents),
    status: refundedSale.status,
    paymentStatus: refundedSale.paymentStatus,
  };

  const afterResponse = await call("/api/v1/products", { token });
  const afterProducts = afterResponse.body.products || [];
  const afterBelt = afterProducts.find((product) => Number(product.id) === Number(belt.id));
  const stockAfter = Number(afterBelt && afterBelt.stock);
  expect(stockAfter === beforeStock, "Voided synthetic sales did not restore the original stock.");
  evidence.product.stockAfter = stockAfter;

  const closeout = await call("/api/v1/closeout/today", { token });
  evidence.closeout = closeout.body;

  const finalCatalogResponse = await call("/api/v1/products", { token });
  evidence.catalogAfter = approvedCatalogSummary(finalCatalogResponse.body.products || [], "catalog after synthetic cleanup");
  evidence.status = "passed";
  console.log(JSON.stringify(evidence, null, 2));
} catch (error) {
  evidence.status = "failed";
  evidence.error = error instanceof Error ? error.message : "staging write probe failed";
  console.log(JSON.stringify(evidence, null, 2));
  process.exitCode = 1;
} finally {
  if (token && cashSaleId && !cashVoided) {
    try { await call("/api/v1/sales/" + cashSaleId + "/void", { method: "POST", token, body: { reason: "Automated cleanup after failed staging evidence." } }); } catch {}
  }
  if (token && checkSaleId && !checkVoided) {
    try { await call("/api/v1/sales/" + checkSaleId + "/void", { method: "POST", token, body: { reason: "Automated cleanup after failed staging evidence." } }); } catch {}
  }
  if (token && refundSaleId && !refundRestored) {
    try { await call("/api/v1/sales/" + refundSaleId + "/refund", { method: "POST", token, body: { amountCents: 10706, note: "Automated cleanup after failed staging evidence." } }); } catch {}
    try { await call("/api/v1/sales/" + refundSaleId + "/void", { method: "POST", token, body: { reason: "Automated cleanup after failed staging evidence." } }); } catch {}
  }
  if (token) {
    for (const orderId of reservationOrderIds) {
      try {
        await call("/api/v1/orders/" + orderId + "/status", {
          method: "POST",
          token,
          body: { status: "cancelled" },
        });
      } catch {}
    }
    try { await call("/api/v1/auth/staff/logout", { method: "POST", token }); } catch {}
  }
}
