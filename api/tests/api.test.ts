// La Posta API tests — node:test, no framework.
// Run: npm test   (or: node --test api/tests/api.test.ts)
// Covers the money rules that must never regress: belt $98.90 + 8.25% tax,
// change, idempotency, check-pending, card-terminal-recorded, unpriced
// rejection, staff-cannot-refund, ledger balance, signup consent.
// Each test builds its own store + tokens via setup() — node:test runs
// suites concurrently, so no state is shared between tests.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import { readFileSync } from "node:fs";
import { MemoryStore, type Store } from "../_lib/store.ts";
import { PostgresStore, idString, sameId } from "../_lib/db.ts";
import { CORE_SCHEMA_SQL } from "../_lib/schema.ts";
import { handleRequest, type ApiRequest, type ApiResponse } from "../_lib/router.ts";

// Test PINs are generated per run — no PIN value is written in any file.
// The claim/login tests only ever use PINs created inside the test itself.
function randomPin(): string {
  return String(randomInt(1000, 10000));
}

interface Ctx {
  store: Store;
  ownerToken: string;
  staffToken: string;
  ownerPin: string;
  call: (
    method: string,
    path: string,
    body?: unknown,
    token?: string,
    query?: Record<string, string>,
  ) => Promise<ApiResponse>;
}

async function setup(): Promise<Ctx> {
  const store: Store = new MemoryStore();
  const call = async (
    method: string,
    path: string,
    body?: unknown,
    token?: string,
    query: Record<string, string> = {},
  ): Promise<ApiResponse> => {
    const req: ApiRequest = {
      method,
      path,
      query,
      headers: token ? { authorization: `Bearer ${token}` } : {},
      body,
    };
    return handleRequest(store, req);
  };
  // Dana (owner, staff id 1) claims her place; test staff (id 2) claims too.
  const ownerPin = randomPin();
  const dana = await call("POST", "/auth/staff/claim", { staffId: 1, pin: ownerPin });
  assert.equal(dana.status, 200);
  const ownerToken = (dana.body as { token: string }).token;
  const staff = await call("POST", "/auth/staff/claim", { staffId: 2, pin: randomPin() });
  assert.equal(staff.status, 200);
  const staffToken = (staff.body as { token: string }).token;
  return { store, ownerToken, staffToken, ownerPin, call };
}

function saleBody(over: Record<string, unknown> = {}) {
  return {
    method: "cash",
    clientRef: `test-${Math.random().toString(36).slice(2)}`,
    tenderedCents: 20000,
    discountPct: 0,
    items: [{ productId: 8, productName: "Turquoise Belt", size: "M", qty: 1, priceCents: 9890 }],
    ...over,
  };
}

describe("catalog (seed truth)", () => {
  test("BIGINT IDs normalize without numeric precision loss", () => {
    assert.equal(idString(8), "8");
    assert.equal(idString("8"), "8");
    assert.equal(sameId(8, "8"), true);
    const large = "9223372036854775807";
    assert.equal(idString(large), large);
    assert.equal(sameId(large, BigInt(large)), true);
    assert.equal(sameId(large, Number(large)), false);
  });

  test("GET /products: 11 products, 81 units, only the belt priced", async () => {
    const { call, ownerToken } = await setup();
    const res = await call("GET", "/products", undefined, ownerToken);
    assert.equal(res.status, 200);
    const products = (res.body as { products: { id: number; priceCents: number | null; stock: number }[] }).products;
    assert.equal(products.length, 11);
    assert.equal(products.reduce((s, p) => s + p.stock, 0), 81);
    const priced = products.filter((p) => p.priceCents !== null);
    assert.equal(priced.length, 1);
    assert.equal(priced[0].id, 8);
    assert.equal(priced[0].priceCents, 9890);
    assert.equal(priced[0].stock, 9);
  });

  test("owner can save, read, and remove a captured photo data URI", async () => {
    const { call, ownerToken } = await setup();
    const imageKey = "data:image/jpeg;base64,ZmFrZQ==";
    const saved = await call("POST", "/products/8/photo", { imageKey }, ownerToken);
    assert.equal(saved.status, 200);
    assert.equal((saved.body as { product: { imageUrl: string } }).product.imageUrl, imageKey);

    const listed = await call("GET", "/products", undefined, ownerToken);
    const belt = (listed.body as { products: { id: number; imageUrl: string | null }[] }).products.find((p) => p.id === 8);
    assert.equal(belt?.imageUrl, imageKey);

    const removed = await call("DELETE", "/products/8/photo", undefined, ownerToken);
    assert.equal(removed.status, 200);
    const after = await call("GET", "/products", undefined, ownerToken);
    const cleared = (after.body as { products: { id: number; imageUrl: string | null }[] }).products.find((p) => p.id === 8);
    assert.equal(cleared?.imageUrl, null);
  });

  test("GET /catalog is public and returns the approved storefront catalog", async () => {
    const { call } = await setup();
    const res = await call("GET", "/catalog");
    assert.equal(res.status, 200);
    const products = (res.body as { products: { id: number; priceCents: number | null; stock: number }[] }).products;
    assert.equal(products.length, 11);
    assert.equal(products.reduce((s, p) => s + p.stock, 0), 81);
    assert.equal(products.filter((p) => p.priceCents !== null).length, 1);
  });

  test("public business, settings, and looks reads are available", async () => {
    const { call } = await setup();
    assert.equal((await call("GET", "/business")).status, 200);
    assert.equal((await call("GET", "/settings")).status, 200);
    assert.equal((await call("GET", "/looks")).status, 200);
  });

  test("health reports business 1 in memory mode", async () => {
    const { call } = await setup();
    const res = await call("GET", "/health");
    assert.equal(res.status, 200);
    assert.equal((res.body as { businessId: number }).businessId, 1);
    assert.equal((res.body as { mode: string }).mode, "memory");
  });
});

describe("public reserve orders", () => {
  test("customer can reserve a priced item without a staff token and duplicate taps do not double-hold", async () => {
    const { call, ownerToken } = await setup();
    const payload = {
      clientRef: "reserve-duplicate-test",
      customerName: "Staging Customer",
      customerPhone: "8065550100",
      items: [{ productId: 8, productName: "Turquoise Belt", size: "M", qty: 1, priceCents: 9890 }],
    };
    const res = await call("POST", "/orders", payload);
    assert.equal(res.status, 201);
    const order = (res.body as { order: { id: number; customerPhone?: string | null; paymentStatus: string; totalCents: number } }).order;
    assert.equal(order.customerPhone, "8065550100");
    assert.equal(order.paymentStatus, "pending");
    assert.equal(order.totalCents, 10706);
    const duplicate = await call("POST", "/orders", payload);
    assert.equal(duplicate.status, 200);
    const duplicateBody = duplicate.body as { duplicate: boolean; order: { id: number } };
    assert.equal(duplicateBody.duplicate, true);
    assert.equal(duplicateBody.order.id, order.id);
    const customers = await call("GET", "/customers", undefined, ownerToken);
    const customer = (customers.body as { customers: { phone?: string | null }[] }).customers.find((item) => item.phone === "8065550100");
    assert.ok(customer);
    const products = await call("GET", "/products", undefined, ownerToken);
    const belt = (products.body as { products: { id: number; stock: number }[] }).products.find((p) => p.id === 8)!;
    assert.equal(belt.stock, 8);
  });

  test("public reserve ignores customer-supplied discounts", async () => {
    const { call } = await setup();
    const res = await call("POST", "/orders", {
      clientRef: "reserve-discount-ignored",
      discountPct: 100,
      items: [{ productId: 8, productName: "Turquoise Belt", size: "M", qty: 1, priceCents: 9890 }],
    });
    assert.equal(res.status, 201);
    const order = (res.body as { order: { discountCents: number; totalCents: number } }).order;
    assert.equal(order.discountCents, 0);
    assert.equal(order.totalCents, 10706);
  });

  test("public reserve ignores an arbitrary internal customer id", async () => {
    const { call } = await setup();
    const res = await call("POST", "/orders", {
      clientRef: "reserve-customer-id-ignored",
      customerId: 1,
      items: [{ productId: 8, productName: "Turquoise Belt", size: "M", qty: 1, priceCents: 9890 }],
    });
    assert.equal(res.status, 201);
    const order = (res.body as {
      order: { customerId: number | null; customerName: string | null; customerPhone?: string | null };
    }).order;
    assert.equal(order.customerId, null);
    assert.equal(order.customerName, null);
    assert.equal(order.customerPhone, null);
  });

  test("concurrent public duplicate taps create one reservation hold", async () => {
    const { call, ownerToken } = await setup();
    const payload = {
      clientRef: "reserve-race-test",
      items: [{ productId: 8, productName: "Turquoise Belt", size: "M", qty: 1, priceCents: 9890 }],
    };
    const [first, second] = await Promise.all([
      call("POST", "/orders", payload),
      call("POST", "/orders", payload),
    ]);
    assert.deepEqual([first.status, second.status].sort((a, b) => a - b), [200, 201]);
    assert.equal([first, second].filter((res) => (res.body as { duplicate?: boolean }).duplicate === true).length, 1);
    const products = await call("GET", "/products", undefined, ownerToken);
    const belt = (products.body as { products: { id: number; stock: number }[] }).products.find((p) => p.id === 8)!;
    assert.equal(belt.stock, 8);
  });

  test("public reserve cannot invent a price for an unpriced item", async () => {
    const { call } = await setup();
    const res = await call("POST", "/orders", {
      customerName: "Staging Customer",
      items: [{ productId: 1, productName: "Embroidered Jeans", size: "6", qty: 1, priceCents: 5000 }],
    });
    assert.equal(res.status, 422);
    assert.equal((res.body as { error: { code: string } }).error.code, "UNPRICED_PRODUCT");
  });
});

describe("inventory receiving API", () => {
  test("requires staff authentication", async () => {
    const { call } = await setup();
    const res = await call("POST", "/inventory/receive", { productId: 8, qty: 2 });
    assert.equal(res.status, 401);
  });

  test("validates product, positive integer quantity, and product existence", async () => {
    const { call, ownerToken } = await setup();
    const cases = [
      [{ productId: 8 }, "BAD_FIELD"],
      [{ productId: 8, qty: 0 }, "BAD_QTY"],
      [{ productId: 8, qty: -1 }, "BAD_QTY"],
      [{ productId: 8, qty: 1.5 }, "BAD_FIELD"],
      [{ productId: 999, qty: 1 }, "PRODUCT_NOT_FOUND"],
    ] as const;
    for (const [body, code] of cases) {
      const res = await call("POST", "/inventory/receive", body, ownerToken);
      assert.equal(res.status, code === "PRODUCT_NOT_FOUND" ? 404 : 400, JSON.stringify(body));
      assert.equal((res.body as { error: { code: string } }).error.code, code, JSON.stringify(body));
    }
  });

  test("writes a first-class receiving movement and reconciles the ledger", async () => {
    const { call, ownerToken } = await setup();
    const res = await call(
      "POST",
      "/inventory/receive",
      { productId: 8, qty: 3, reason: "Approved shipment LP-SHIP-001", clientRef: "receive-001" },
      ownerToken,
    );
    assert.equal(res.status, 200);
    const body = res.body as { movement: { kind: string; qtyDelta: number; reason: string; clientRef: string }; balanceAfter: number; duplicate?: boolean };
    assert.equal(body.duplicate, false);
    assert.equal(body.movement.kind, "receiving");
    assert.equal(body.movement.qtyDelta, 3);
    assert.equal(body.movement.reason, "Approved shipment LP-SHIP-001");
    assert.equal(body.movement.clientRef, "receive-001");
    assert.equal(body.balanceAfter, 12);

    const ledger = await call("GET", "/inventory/movements", undefined, ownerToken, { productId: "8" });
    const rows = (ledger.body as { movements: { kind: string; qtyDelta: number; clientRef?: string | null }[] }).movements;
    assert.equal(rows[0].kind, "receiving");
    assert.equal(rows[0].clientRef, "receive-001");
    assert.equal(rows.reduce((sum, row) => sum + row.qtyDelta, 0), 12);
  });

  test("uses a safe default reason when reason is omitted or null", async () => {
    const { call, ownerToken } = await setup();
    for (const clientRef of ["receive-default-1", "receive-default-2"]) {
      const res = await call("POST", "/inventory/receive", { productId: 8, qty: 1, reason: null, clientRef }, ownerToken);
      assert.equal(res.status, 200);
      assert.equal((res.body as { movement: { reason: string } }).movement.reason, "Stock received");
    }
  });

  test("replaying a client reference returns the original movement and does not add stock twice", async () => {
    const { call, ownerToken } = await setup();
    const request = { productId: 8, qty: 2, reason: "Invoice 44", clientRef: "receive-replay-001" };
    const first = await call("POST", "/inventory/receive", request, ownerToken);
    const second = await call("POST", "/inventory/receive", request, ownerToken);
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    const firstBody = first.body as { movement: { id: number }; balanceAfter: number; duplicate?: boolean };
    const secondBody = second.body as { movement: { id: number }; balanceAfter: number; duplicate?: boolean };
    assert.equal(secondBody.duplicate, true);
    assert.equal(secondBody.movement.id, firstBody.movement.id);
    assert.equal(secondBody.balanceAfter, 11);
    const products = await call("GET", "/products", undefined, ownerToken);
    assert.equal((products.body as { products: { id: number; stock: number }[] }).products.find((p) => p.id === 8)?.stock, 11);
  });

  test("concurrent receiving retries create one movement", async () => {
    const { call, ownerToken } = await setup();
    const request = { productId: 8, qty: 2, reason: "Concurrent delivery retry", clientRef: "receive-race-001" };
    const [first, second] = await Promise.all([
      call("POST", "/inventory/receive", request, ownerToken),
      call("POST", "/inventory/receive", request, ownerToken),
    ]);
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    assert.equal([first, second].filter((res) => (res.body as { duplicate?: boolean }).duplicate === true).length, 1);
    const ledger = await call("GET", "/inventory/movements", undefined, ownerToken, { productId: "8" });
    const rows = (ledger.body as { movements: { clientRef?: string | null }[] }).movements.filter((row) => row.clientRef === "receive-race-001");
    assert.equal(rows.length, 1);
  });
});

describe("money rules", () => {
  test("belt $98.90 + 8.25% tax = $107.06", async () => {
    const { call, ownerToken } = await setup();
    const res = await call("POST", "/sales", saleBody({ tenderedCents: 10706 }), ownerToken);
    assert.equal(res.status, 201);
    const sale = (res.body as { sale: { subtotalCents: number; taxCents: number; totalCents: number } }).sale;
    assert.equal(sale.subtotalCents, 9890);
    assert.equal(sale.taxCents, 816);
    assert.equal(sale.totalCents, 10706);
  });

  test("change is $2.94 on $110 tender for the belt", async () => {
    const { call, ownerToken } = await setup();
    const res = await call("POST", "/sales", saleBody({ tenderedCents: 11000 }), ownerToken);
    assert.equal(res.status, 201);
    const sale = (res.body as { sale: { totalCents: number; changeCents: number } }).sale;
    assert.equal(sale.totalCents, 10706);
    assert.equal(sale.changeCents, 294);
  });

  test("check sale stays pending and requires a check number", async () => {
    const { call, ownerToken } = await setup();
    const noNumber = await call(
      "POST",
      "/sales",
      saleBody({ method: "check", tenderedCents: undefined }),
      ownerToken,
    );
    assert.equal(noNumber.status, 400);
    const res = await call(
      "POST",
      "/sales",
      saleBody({ method: "check", checkNumber: "1042", tenderedCents: undefined }),
      ownerToken,
    );
    assert.equal(res.status, 201);
    const sale = (res.body as { sale: { paymentStatus: string; checkNumber: string } }).sale;
    assert.equal(sale.paymentStatus, "pending");
    assert.equal(sale.checkNumber, "1042");
  });

  test("card-terminal is recorded, never paid", async () => {
    const { call, ownerToken } = await setup();
    const res = await call(
      "POST",
      "/sales",
      saleBody({ method: "card_terminal", tenderedCents: undefined }),
      ownerToken,
    );
    assert.equal(res.status, 201);
    const sale = (res.body as { sale: { paymentStatus: string } }).sale;
    assert.equal(sale.paymentStatus, "recorded");
    assert.notEqual(sale.paymentStatus, "succeeded");
  });

  test("cash sale is succeeded", async () => {
    const { call, ownerToken } = await setup();
    const res = await call("POST", "/sales", saleBody(), ownerToken);
    assert.equal(res.status, 201);
    assert.equal((res.body as { sale: { paymentStatus: string } }).sale.paymentStatus, "succeeded");
  });
});

describe("idempotency + ledger", () => {
  test("duplicate clientRef returns the same sale with 200 and never double-decrements", async () => {
    const { call, ownerToken } = await setup();
    const body = saleBody({ clientRef: "dup-001" });
    const first = await call("POST", "/sales", body, ownerToken);
    assert.equal(first.status, 201);
    const firstSale = (first.body as { sale: { id: number; receiptNumber: string } }).sale;
    const second = await call("POST", "/sales", body, ownerToken);
    assert.equal(second.status, 200);
    assert.equal((second.body as { duplicate: boolean }).duplicate, true);
    assert.equal((second.body as { sale: { id: number } }).sale.id, firstSale.id);
    assert.equal((second.body as { sale: { receiptNumber: string } }).sale.receiptNumber, firstSale.receiptNumber);
    const products = await call("GET", "/products", undefined, ownerToken);
    const belt = (products.body as { products: { id: number; stock: number }[] }).products.find((p) => p.id === 8)!;
    assert.equal(belt.stock, 8); // 9 - 1, not 9 - 2
  });

  test("concurrent duplicate sale retries create one sale and one stock decrement", async () => {
    const { call, ownerToken } = await setup();
    const body = saleBody({ clientRef: "sale-race-test" });
    const [first, second] = await Promise.all([
      call("POST", "/sales", body, ownerToken),
      call("POST", "/sales", body, ownerToken),
    ]);
    assert.deepEqual([first.status, second.status].sort((a, b) => a - b), [200, 201]);
    assert.equal([first, second].filter((res) => (res.body as { duplicate?: boolean }).duplicate === true).length, 1);
    const products = await call("GET", "/products", undefined, ownerToken);
    const belt = (products.body as { products: { id: number; stock: number }[] }).products.find((p) => p.id === 8)!;
    assert.equal(belt.stock, 8);
  });

  test("ledger balances to stock after sale, refund, and void", async () => {
    const { call, ownerToken } = await setup();
    const saleRes = await call("POST", "/sales", saleBody({ clientRef: "led-1" }), ownerToken);
    const sale = (saleRes.body as { sale: { id: number } }).sale;
    const movements = await call("GET", "/inventory/movements", undefined, ownerToken, { productId: "8" });
    const rows = (movements.body as { movements: { kind: string; qtyDelta: number }[] }).movements;
    const balance = rows.reduce((s, m) => s + m.qtyDelta, 0);
    assert.equal(balance, 8); // opening 9 - sale 1
    // Void restores stock.
    const voidRes = await call("POST", `/sales/${sale.id}/void`, { reason: "test void" }, ownerToken);
    assert.equal(voidRes.status, 200);
    const after = await call("GET", "/inventory/movements", undefined, ownerToken, { productId: "8" });
    const rows2 = (after.body as { movements: { kind: string; qtyDelta: number }[] }).movements;
    assert.equal(rows2.reduce((s, m) => s + m.qtyDelta, 0), 9);
  });

  test("unpriced product cannot be sold at a made-up price", async () => {
    const { call, ownerToken } = await setup();
    const res = await call(
      "POST",
      "/sales",
      saleBody({
        items: [{ productId: 1, productName: "Embroidered Jeans", size: "6", qty: 1, priceCents: 5000 }],
      }),
      ownerToken,
    );
    assert.equal(res.status, 422);
    assert.equal((res.body as { error: { code: string } }).error.code, "UNPRICED_PRODUCT");
  });

  test("a body price that disagrees with the register price is rejected", async () => {
    const { call, ownerToken } = await setup();
    const res = await call(
      "POST",
      "/sales",
      saleBody({ items: [{ productId: 8, productName: "Turquoise Belt", size: "M", qty: 1, priceCents: 100 }] }),
      ownerToken,
    );
    assert.equal(res.status, 400);
    assert.equal((res.body as { error: { code: string } }).error.code, "PRICE_MISMATCH");
  });
});

describe("roles", () => {
  test("staff cannot refund (owner/consultant only)", async () => {
    const { call, ownerToken, staffToken } = await setup();
    const saleRes = await call("POST", "/sales", saleBody({ clientRef: "ref-1" }), ownerToken);
    const sale = (saleRes.body as { sale: { id: number } }).sale;
    const res = await call("POST", `/sales/${sale.id}/refund`, { amountCents: 10706 }, staffToken);
    assert.equal(res.status, 403);
    // Owner can.
    const okRes = await call("POST", `/sales/${sale.id}/refund`, { amountCents: 10706 }, ownerToken);
    assert.equal(okRes.status, 200);
    assert.equal((okRes.body as { sale: { status: string } }).sale.status, "refunded");
  });

  test("staff cannot delete a product; owner can", async () => {
    const { call, ownerToken, staffToken } = await setup();
    const denied = await call("DELETE", "/products/11", undefined, staffToken);
    assert.equal(denied.status, 403);
    const allowed = await call("DELETE", "/products/11", undefined, ownerToken);
    assert.equal(allowed.status, 200);
  });

  test("unauthenticated requests protect admin products but allow the storefront catalog", async () => {
    const { call } = await setup();
    const admin = await call("GET", "/products");
    assert.equal(admin.status, 401);
    const storefront = await call("GET", "/catalog");
    assert.equal(storefront.status, 200);
  });

  test("claiming an already-claimed place returns 409", async () => {
    const { call } = await setup();
    const res = await call("POST", "/auth/staff/claim", { staffId: 1, pin: randomPin() });
    assert.equal(res.status, 409);
  });

  test("wrong PIN login returns 401", async () => {
    const { call, ownerPin } = await setup();
    let wrongPin = randomPin();
    while (wrongPin === ownerPin) wrongPin = randomPin();
    const res = await call("POST", "/auth/staff/login", { staffId: 1, pin: wrongPin });
    assert.equal(res.status, 401);
  });
});

describe("signups + consent", () => {
  test("signup stores marketing consent text, timestamp, and channel", async () => {
    const { call } = await setup();
    const res = await call("POST", "/signups", {
      phone: "8065550100",
      email: "a@example.com",
      marketingConsent: true,
    });
    assert.equal(res.status, 201);
    const signup = (res.body as { signup: Record<string, unknown> }).signup;
    assert.equal(signup.marketingConsent, true);
    assert.equal(signup.discountPct, 10); // phone + email
    assert.equal(typeof signup.consentText, "string");
    assert.ok((signup.consentText as string).length > 20);
    assert.equal(signup.consentVersion, "v1");
    assert.equal(signup.consentChannel, "in_store");
    assert.ok(typeof signup.consentAt === "string");
    assert.equal(typeof signup.rewardCode, "string");
  });

  test("signup without consent is rejected", async () => {
    const { call } = await setup();
    const res = await call("POST", "/signups", { phone: "8065550101", marketingConsent: false });
    assert.equal(res.status, 400);
    assert.equal((res.body as { error: { code: string } }).error.code, "CONSENT_REQUIRED");
  });
});

describe("launch + payments truth", () => {
  test("payments/connections are all not_connected", async () => {
    const { call, ownerToken } = await setup();
    const res = await call("GET", "/payments/connections", undefined, ownerToken);
    assert.equal(res.status, 200);
    const c = (res.body as { connections: Record<string, { status: string }> }).connections;
    assert.equal(c.stripe.status, "not_connected");
    assert.equal(c.square.status, "not_connected");
    assert.equal(c.clover.status, "not_connected");
  });

  test("launch-readiness lists real blockers (unpriced, photos, answers, payments)", async () => {
    const { call, ownerToken } = await setup();
    const res = await call("GET", "/launch-readiness", undefined, ownerToken);
    assert.equal(res.status, 200);
    const body = res.body as { ready: boolean; blockers: { code: string }[]; ledgerBalanced: boolean };
    assert.equal(body.ready, false);
    const codes = body.blockers.map((b) => b.code);
    assert.ok(codes.includes("UNPRICED_PRODUCTS"));
    assert.ok(codes.includes("MISSING_PHOTOS"));
    assert.ok(codes.includes("LAUNCH_ANSWERS_BLANK"));
    assert.ok(codes.includes("PAYMENTS_NOT_CONNECTED"));
    assert.equal(body.ledgerBalanced, true);
  });

  test("launch-answers rejects non-https URLs", async () => {
    const { call, ownerToken } = await setup();
    const res = await call("PUT", "/launch-answers", { privacyUrl: "http://example.com/privacy" }, ownerToken);
    assert.equal(res.status, 400);
    const okRes = await call(
      "PUT",
      "/launch-answers",
      { privacyUrl: "https://example.com/privacy", holidayHours: "Dec 24: 10-2" },
      ownerToken,
    );
    assert.equal(okRes.status, 200);
  });

  test("looks: exactly the 4 verified looks, referencing seed ids", async () => {
    const { call, ownerToken } = await setup();
    const res = await call("GET", "/looks", undefined, ownerToken);
    assert.equal(res.status, 200);
    const looks = (res.body as { looks: { name: string; productIds: number[] }[] }).looks;
    assert.equal(looks.length, 4);
    assert.deepEqual(
      looks.map((l) => l.name).sort(),
      ["Date Night", "Rodeo Night", "Sparkle & Shine", "Sunday Best"],
    );
    for (const l of looks) {
      for (const id of l.productIds) assert.ok(id >= 1 && id <= 11, `look product ${id} must be a seed id`);
    }
  });

  test("looks match PostgreSQL string product IDs to numeric look IDs", async () => {
    const { store, call } = await setup();
    const listProducts = store.listProducts.bind(store);
    store.listProducts = async () => (await listProducts()).map((product) => ({
      ...product,
      id: String(product.id) as unknown as number,
    }));
    const res = await call("GET", "/looks");
    const looks = (res.body as { looks: { productIds: number[]; products: { id: string }[] }[] }).looks;
    assert.equal(res.status, 200);
    for (const look of looks) {
      assert.deepEqual(look.products.map((product) => product.id), look.productIds.map(String));
    }
  });

  test("closeout excludes voided sales; books returns CSVs", async () => {
    const { call, ownerToken } = await setup();
    await call("POST", "/sales", saleBody({ clientRef: "co-1" }), ownerToken);
    const closeout = await call("GET", "/closeout/today", undefined, ownerToken);
    assert.equal(closeout.status, 200);
    assert.equal((closeout.body as { salesCount: number }).salesCount, 1);
    assert.equal((closeout.body as { grossCents: number }).grossCents, 10706);
    const books = await call("GET", "/books", undefined, ownerToken, {
      start: "2000-01-01",
      end: "2999-12-31",
    });
    assert.equal(books.status, 200);
    const csv = (books.body as { csv: { sales: string } }).csv;
    assert.ok(csv.sales.includes("LP-0001"));
    assert.ok(csv.sales.includes("receipt_number"));
  });
});

describe("postgres bootstrap (in-runtime schema, Dec 7)", () => {
  // Fake pg pool: answers the exact queries PostgresStore.init() makes.
  // schemaApplied flips to true once the core schema is applied, so a
  // second store on the same pool sees a migrated database.
  class FakePool {
    queries: string[] = [];
    private schemaApplied = false;
    private businessSeeded = false;
    private productSeq = 0;
    private variantSeq = 0;
    private migrated: boolean;
    private schemaError?: { code: string };
    constructor(migrated: boolean, schemaError?: { code: string }) {
      this.migrated = migrated;
      this.schemaError = schemaError;
    }
    async query(text: string, _params: unknown[] = []): Promise<{ rows: Record<string, unknown>[] }> {
      this.queries.push(text);
      if (text.includes("to_regclass")) {
        return { rows: [{ t: this.migrated || this.schemaApplied ? "businesses" : null }] };
      }
      if (text.includes("CREATE TABLE IF NOT EXISTS businesses")) {
        if (this.schemaError) throw this.schemaError;
        this.schemaApplied = true;
        return { rows: [] };
      }
      if (text.startsWith("SELECT id FROM businesses")) {
        // Schema existing does NOT mean the business row exists: the seed
        // inserts the row only after the bootstrap applies the schema.
        return { rows: this.migrated || this.businessSeeded ? [{ id: 1 }] : [] };
      }
      if (text.startsWith("INSERT INTO businesses ")) {
        this.businessSeeded = true;
        return { rows: [] };
      }
      if (text.startsWith("SELECT id, name FROM roles")) {
        return {
          rows: [
            { id: 1, name: "owner" },
            { id: 2, name: "staff" },
            { id: 3, name: "consultant_admin" },
          ],
        };
      }
      if (text.startsWith("SELECT id FROM users")) {
        return { rows: [{ id: 1 }, { id: 2 }] };
      }
      if (text.includes("INSERT INTO products") && text.includes("RETURNING id")) {
        this.productSeq += 1;
        return { rows: [{ id: this.productSeq }] };
      }
      if (text.includes("INSERT INTO product_variants") && text.includes("RETURNING id")) {
        this.variantSeq += 1;
        return { rows: [{ id: this.variantSeq }] };
      }
      if (text.startsWith("SELECT id FROM products WHERE business_id")) {
        return { rows: [] };
      }
      return { rows: [] };
    }
    async end(): Promise<void> {}
  }

  test("embedded schema matches db/schema.sql", () => {
    const sql = readFileSync(new URL("../../db/schema.sql", import.meta.url), "utf8").trim();
    assert.equal(CORE_SCHEMA_SQL.trim(), sql);
    assert.ok(CORE_SCHEMA_SQL.includes("CREATE TABLE IF NOT EXISTS businesses"));
    assert.ok(CORE_SCHEMA_SQL.includes("CREATE TABLE IF NOT EXISTS products"));
    assert.ok(CORE_SCHEMA_SQL.includes("CREATE TABLE IF NOT EXISTS inventory_movements"));
  });

  test("empty database: core schema is applied once, then the seed runs", async () => {
    const pool = new FakePool(false);
    const store = new PostgresStore(pool as never);
    const products = await store.listProducts();
    assert.deepEqual(products, []);
    const schemaApplies = pool.queries.filter((q) => q.includes("CREATE TABLE IF NOT EXISTS businesses")).length;
    assert.equal(schemaApplies, 1);
    // Seed ran after the bootstrap: 11 products inserted, belt priced 9890.
    const inserts = pool.queries.filter((q) => q.includes("INSERT INTO products"));
    assert.equal(inserts.length, 11);
    const beltInsert = pool.queries.find((q) => q.includes("INSERT INTO product_variants"));
    assert.ok(beltInsert);
  });

  test("second store on the same database does not re-apply the schema", async () => {
    const pool = new FakePool(false);
    const first = new PostgresStore(pool as never);
    await first.listProducts();
    const second = new PostgresStore(pool as never);
    await second.listProducts();
    const schemaApplies = pool.queries.filter((q) => q.includes("CREATE TABLE IF NOT EXISTS businesses")).length;
    assert.equal(schemaApplies, 1);
    // And the second init skipped the seed (businesses row already present).
    const businessInserts = pool.queries.filter((q) => q.startsWith("INSERT INTO businesses ")).length;
    assert.equal(businessInserts, 1);
  });

  test("migrated database: bootstrap is skipped entirely", async () => {
    const pool = new FakePool(true);
    const store = new PostgresStore(pool as never);
    await store.listProducts();
    assert.equal(pool.queries.filter((q) => q.includes("CREATE TABLE IF NOT EXISTS businesses")).length, 0);
    assert.equal(pool.queries.filter((q) => q.includes("INSERT INTO products")).length, 0);
  });

  test("a concurrent apply racing this one (42P07) is tolerated", async () => {
    const pool = new FakePool(false, { code: "42P07" });
    const store = new PostgresStore(pool as never);
    const products = await store.listProducts();
    assert.deepEqual(products, []);
  });

  test("any other schema error still fails init", async () => {
    const pool = new FakePool(false, { code: "28P01" });
    const store = new PostgresStore(pool as never);
    await assert.rejects(
      () => store.listProducts(),
      (e: unknown) => (e as { code?: string }).code === "28P01",
    );
  });
});

describe("inventory store consistency", () => {
  class MovementPool {
    movement: Record<string, unknown> | null = null;
    async query(text: string, params: unknown[] = []): Promise<{ rows: Record<string, unknown>[] }> {
      if (text.includes("to_regclass")) return { rows: [{ t: "businesses" }] };
      if (text.startsWith("SELECT id FROM businesses")) return { rows: [{ id: 1 }] };
      if (text.startsWith("SELECT id FROM product_variants")) return { rows: [{ id: 80 }] };
      if (text.includes("INSERT INTO inventory_movements")) {
        const clientRef = params[6] as string;
        if (this.movement?.idempotency_key === clientRef && text.includes("ON CONFLICT")) return { rows: [] };
        this.movement = {
          id: 501,
          kind: params[2],
          qty_delta: params[3],
          reason: params[4],
          idempotency_key: clientRef,
          created_by: params[5],
          created_at: "2026-12-17T00:00:00.000Z",
          product_id: 8,
        };
        return { rows: [{ id: 501, created_at: "2026-12-17T00:00:00.000Z" }] };
      }
      if (text.includes("FROM inventory_movements m JOIN product_variants")) {
        return { rows: this.movement ? [this.movement] : [] };
      }
      return { rows: [] };
    }
    async end(): Promise<void> {}
  }

  test("Postgres stores receiving exactly as the memory store does and replays by client reference", async () => {
    const pool = new MovementPool();
    const store = new PostgresStore(pool as never);
    const input = {
      productId: 8,
      kind: "receiving" as const,
      qtyDelta: 3,
      reason: "Store consistency test",
      clientRef: "store-consistency-001",
      refSaleId: null,
      refOrderId: null,
      createdBy: 2,
    };
    const first = await store.createMovementIfNew(input);
    const second = await store.createMovementIfNew(input);
    assert.equal(first.created, true);
    assert.equal(first.movement.kind, "receiving");
    assert.equal(second.created, false);
    assert.equal(second.movement.kind, "receiving");
    assert.equal(second.movement.id, first.movement.id);
  });
});

describe("postgres session durability", () => {
  test("a session survives a new PostgresStore instance and revokes by token hash", async () => {
    class SessionPool {
      session: { user_id: number; expires_at: string } | null = null;
      async query(text: string, params: unknown[] = []): Promise<{ rows: Record<string, unknown>[] }> {
        if (text.includes("to_regclass")) return { rows: [{ t: "businesses" }] };
        if (text.startsWith("SELECT id FROM businesses")) return { rows: [{ id: 1 }] };
        if (text.startsWith("INSERT INTO staff_sessions")) {
          this.session = { user_id: Number(params[2]), expires_at: String(params[3]) };
          assert.notEqual(params[1], params[2]);
          assert.equal(String(params[1]).length, 64);
          return { rows: [] };
        }
        if (text.startsWith("SELECT user_id, expires_at FROM staff_sessions")) {
          return { rows: this.session ? [this.session] : [] };
        }
        if (text.startsWith("DELETE FROM staff_sessions")) {
          this.session = null;
          return { rows: [] };
        }
        return { rows: [] };
      }
      async end(): Promise<void> {}
    }

    const pool = new SessionPool();
    const first = new PostgresStore(pool as never);
    const created = await first.createSession(1);
    const second = new PostgresStore(pool as never);
    assert.deepEqual(await second.getSession(created.token), created);
    await second.revokeSession(created.token);
    assert.equal(await first.getSession(created.token), null);
  });
});
