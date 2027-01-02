// La Posta P0 API router — implements docs/api-contract.yaml exactly.
// Pure request/response function over the Store interface, so it runs the
// same against the memory store (staging/demo) and Postgres (db.ts).
// No framework. Money is integer cents; tax 8.25% snapshotted per order.
// Payment states are truthful and distinct: recorded / pending / succeeded
// / failed / refunded / voided. A manually recorded card tender is NEVER
// "succeeded". business_id is always 1, server-side — never from the body.

import { createHash, randomBytes } from "node:crypto";
import { taxCents, saleTotal, changeDue } from "../../server/src/money.js";
import { balance, assertCanSell } from "../../server/src/ledger.js";
import { idString } from "./db.js";
import {
  BUSINESS_ID,
  CONSENT_TEXT_V1,
  CONSENT_VERSION,
  CONSENT_OPT_OUT,
  publicStaff,
  verifyPin,
  type Store,
  type StaffPlace,
  type Role,
  type SaleMethod,
  type PaymentStatus,
  type SaleItem,
  type OrderStatus,
} from "./store.js";

export interface ApiRequest {
  method: string;
  /** Path after /api/v1, e.g. "/products/3/photo". */
  path: string;
  query: Record<string, string | string[] | undefined>;
  headers: Record<string, string | undefined>;
  body?: unknown;
}

export interface ApiResponse {
  status: number;
  body: unknown;
}

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const err = (status: number, code: string, message: string) => new ApiError(status, code, message);
const ok = (status: number, body: unknown): ApiResponse => ({ status, body });
const fail = (e: ApiError) => ({ status: e.status, body: { error: { code: e.code, message: e.message } } });

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function bodyObj(req: ApiRequest): Record<string, unknown> {
  if (req.body == null) return {};
  if (typeof req.body !== "object" || Array.isArray(req.body)) {
    throw err(400, "BAD_BODY", "Request body must be a JSON object.");
  }
  return req.body as Record<string, unknown>;
}

function reqStr(v: unknown, field: string, max?: number): string {
  if (typeof v !== "string" || v.trim() === "") throw err(400, "BAD_FIELD", `${field} is required.`);
  if (max != null && v.length > max) throw err(400, "BAD_FIELD", `${field} is too long.`);
  return v;
}

function optStr(v: unknown, max?: number): string | null {
  if (v == null) return null;
  if (typeof v !== "string") throw err(400, "BAD_FIELD", "Expected a string.");
  if (max != null && v.length > max) throw err(400, "BAD_FIELD", "Value is too long.");
  return v;
}

function reqInt(v: unknown, field: string): number {
  if (typeof v !== "number" || !Number.isInteger(v)) throw err(400, "BAD_FIELD", `${field} must be an integer.`);
  return v;
}

function reqNum(v: unknown, field: string): number {
  if (typeof v !== "number" || !Number.isFinite(v)) throw err(400, "BAD_FIELD", `${field} must be a number.`);
  return v;
}

function asId(seg: string | undefined): number {
  const n = Number(seg);
  if (!seg || !Number.isSafeInteger(n) || n < 1) throw err(400, "BAD_ID", "Invalid or unsafe id in path.");
  return n;
}

function queryStr(req: ApiRequest, name: string): string | undefined {
  const v = req.query[name];
  return typeof v === "string" ? v : undefined;
}

async function authStaff(req: ApiRequest, store: Store): Promise<StaffPlace> {
  const h = req.headers["authorization"] ?? req.headers["Authorization"];
  if (!h || !h.startsWith("Bearer ")) {
    throw err(401, "UNAUTHENTICATED", "Sign in with a staff PIN first.");
  }
  const token = h.slice("Bearer ".length).trim();
  const session = await store.getSession(token);
  if (!session) throw err(401, "UNAUTHENTICATED", "Session expired or invalid. Sign in again.");
  const staff = await store.getStaff(session.staffId);
  if (!staff || !staff.isActive) throw err(401, "UNAUTHENTICATED", "Staff place is inactive.");
  return staff;
}

function requireOwnerOrConsultant(staff: StaffPlace): void {
  // Contract: refund/void/settings/product-delete/payment-connect are
  // owner/consultant only. (server/src/permissions.ts lists refund/void
  // under staff actions in the legacy Muse app; the API contract tightens
  // this — the contract governs here.)
  if (staff.role !== "owner" && staff.role !== "consultant") {
    throw err(403, "FORBIDDEN", "Only the owner or a consultant can do that.");
  }
}

function requireOwner(staff: StaffPlace): void {
  if (staff.role !== "owner") {
    throw err(403, "FORBIDDEN", "Only the owner can do that.");
  }
}

async function audit(
  store: Store,
  staff: StaffPlace | null,
  action: string,
  detail: Record<string, unknown> = {},
): Promise<void> {
  await store.addAuditEvent({
    actorStaffId: staff?.id ?? null,
    actorName: staff?.name ?? null,
    action,
    detail,
  });
}

function isHttpsUrl(v: string): boolean {
  try {
    const u = new URL(v);
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

/** Payment status truth table — see docs/payment-flow.md. */
function statusForMethod(method: SaleMethod): PaymentStatus {
  switch (method) {
    case "cash":
      return "succeeded";
    case "check":
    case "pay_in_store":
      return "pending";
    case "card_terminal":
    case "square":
    case "clover":
    case "la_posta_payments":
    case "gift_card":
      // Manually recorded card / third-party tender: recorded, never paid.
      return "recorded";
  }
}

const SALE_METHODS: SaleMethod[] = [
  "cash",
  "check",
  "la_posta_payments",
  "square",
  "clover",
  "card_terminal",
  "pay_in_store",
  "gift_card",
];

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Validate sale/order line items against the catalog.
 * - A product with priceCents null (Dana has not priced it) can NEVER be
 *   sold — no made-up price, the request is rejected.
 * - The server price is truth: a body price that disagrees is rejected.
 * - Stock is checked against the ledger balance.
 */
async function validateItems(
  store: Store,
  rawItems: unknown,
): Promise<{ items: SaleItem[]; subtotalCents: number }> {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw err(400, "BAD_ITEMS", "At least one item is required.");
  }
  const items: SaleItem[] = [];
  let subtotal = 0;
  for (const raw of rawItems) {
    if (typeof raw !== "object" || raw === null) throw err(400, "BAD_ITEMS", "Each item must be an object.");
    const it = raw as Record<string, unknown>;
    const qty = reqInt(it.qty, "items[].qty");
    if (qty < 1 || qty > 999) throw err(400, "BAD_QTY", "Quantity must be 1–999.");
    const productId = it.productId == null ? null : reqInt(it.productId, "items[].productId");
    const productName = reqStr(it.productName, "items[].productName", 200);
    const size = optStr(it.size, 40);
    let priceCents: number;
    if (productId != null) {
      const product = await store.getProduct(productId);
      if (!product) throw err(400, "PRODUCT_NOT_FOUND", `Product ${productId} does not exist.`);
      if (product.priceCents == null) {
        throw err(
          422,
          "UNPRICED_PRODUCT",
          `"${product.name}" has no price yet — Dana has not priced it. It cannot be sold at a made-up price.`,
        );
      }
      priceCents = reqInt(it.priceCents, "items[].priceCents");
      if (priceCents !== product.priceCents) {
        throw err(
          400,
          "PRICE_MISMATCH",
          `"${product.name}" is priced at ${product.priceCents} cents. The register price is the price.`,
        );
      }
      const stock = await store.stockOf(productId);
      assertCanSell(stock, qty);
    } else {
      // Custom / non-catalog line (e.g. a service or fee line).
      priceCents = reqInt(it.priceCents, "items[].priceCents");
      if (priceCents < 0) throw err(400, "BAD_PRICE", "Price cannot be negative.");
    }
    items.push({ productId, productName, size, qty, priceCents });
    subtotal += priceCents * qty;
  }
  return { items, subtotalCents: subtotal };
}

async function decrementForSale(
  store: Store,
  saleId: number,
  items: SaleItem[],
  actorStaffId: number | null,
): Promise<void> {
  for (const it of items) {
    if (it.productId == null) continue;
    await store.addMovement({
      productId: it.productId,
      kind: "sale",
      qtyDelta: -it.qty,
      reason: `Sale ${saleId}`,
      refSaleId: saleId,
      refOrderId: null,
      createdBy: actorStaffId,
    });
  }
}

async function restoreForSale(
  store: Store,
  saleId: number,
  items: SaleItem[],
  reason: string,
  actorStaffId: number | null,
): Promise<void> {
  for (const it of items) {
    if (it.productId == null) continue;
    await store.addMovement({
      productId: it.productId,
      kind: "return",
      qtyDelta: it.qty,
      reason,
      refSaleId: saleId,
      refOrderId: null,
      createdBy: actorStaffId,
    });
  }
}

function csvEscape(v: string | number | null | undefined): string {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------
export async function handleRequest(store: Store, req: ApiRequest): Promise<ApiResponse> {
  const segments = req.path.split("/").filter(Boolean);
  const method = req.method.toUpperCase();
  try {
    // -- health (public) -----------------------------------------------------
    if (method === "GET" && segments.length === 1 && segments[0] === "health") {
      return ok(200, {
        ok: true,
        service: "la-posta-api",
        businessId: BUSINESS_ID,
        mode: store.mode,
        version: "0.1.0",
      });
    }

    // -- auth: claim / login (public) ----------------------------------------
    if (method === "POST" && segments.join("/") === "auth/staff/claim") {
      const b = bodyObj(req);
      const staffId = reqInt(b.staffId, "staffId");
      const pin = reqStr(b.pin, "pin");
      if (!/^[0-9]{4,8}$/.test(pin)) {
        throw err(400, "BAD_PIN", "PIN must be 4–8 digits.");
      }
      const staff = await store.getStaff(staffId);
      if (!staff) throw err(404, "STAFF_NOT_FOUND", "No such staff place.");
      if (!staff.isActive) throw err(403, "STAFF_INACTIVE", "That staff place is inactive.");
      if (staff.pinHash !== null) {
        // Recovery path: a claim whose PIN write landed but whose response
        // was lost (function error, timeout, dropped connection) otherwise
        // dead-ends here forever — the place reads as claimed, yet the
        // claimant never got a session and support had to write the hash
        // directly in the database (Dec 30, 2026 staging incident). A claim
        // retried with the PIN that actually verifies is a login by another
        // name: issue the session instead of a dead-end 409. A wrong PIN
        // still gets the 409 and reveals nothing about the stored PIN.
        if (!verifyPin(pin, staff.pinHash)) {
          throw err(409, "ALREADY_CLAIMED", "That staff place is already claimed. Use login.");
        }
        await store.setLastLogin(staffId);
        const recovered = await store.createSession(staffId);
        await audit(store, staff, "staff.claim", { staffId, recovered: true });
        return ok(200, { token: recovered.token, expiresAt: recovered.expiresAt, staff: publicStaff(staff) });
      }
      const session = await store.claimStaff(staffId, pin);
      if (!session) throw err(409, "ALREADY_CLAIMED", "Staff place unavailable. Use login.");
      return ok(200, { token: session.token, expiresAt: session.expiresAt, staff: { ...publicStaff(staff), hasPin: true } });
    }

    if (method === "POST" && segments.join("/") === "auth/staff/login") {
      const b = bodyObj(req);
      const staffId = reqInt(b.staffId, "staffId");
      const pin = reqStr(b.pin, "pin");
      const staff = await store.getStaff(staffId);
      if (!staff || !staff.isActive || staff.pinHash === null || !verifyPin(pin, staff.pinHash)) {
        throw err(401, "BAD_LOGIN", "Wrong PIN or inactive staff place.");
      }
      await store.setLastLogin(staffId);
      if (b.deviceLabel != null || b.platform != null || b.appVersion != null) {
        await store.registerDevice(staffId, {
          label: optStr(b.deviceLabel, 80),
          platform: optStr(b.platform, 40),
          appVersion: optStr(b.appVersion, 40),
        });
      }
      const session = await store.createSession(staffId);
      await audit(store, staff, "staff.login", { staffId });
      return ok(200, { token: session.token, expiresAt: session.expiresAt, staff: publicStaff(staff) });
    }

    if (method === "POST" && segments.join("/") === "auth/staff/logout") {
      const staff = await authStaff(req, store);
      const h = req.headers["authorization"] ?? req.headers["Authorization"];
      await store.revokeSession(h!.slice("Bearer ".length).trim());
      await audit(store, staff, "staff.logout", { staffId: staff.id });
      return ok(200, { signedOut: true });
    }

    // -- signups (public; marketing consent required) ------------------------
    if (method === "POST" && segments.length === 1 && segments[0] === "signups") {
      const b = bodyObj(req);
      const phone = reqStr(b.phone, "phone", 40);
      const email = optStr(b.email, 200);
      if (b.marketingConsent !== true) {
        throw err(400, "CONSENT_REQUIRED", "Marketing consent is required to join rewards.");
      }
      const shared = b.shared === true;
      const discountPct = shared ? 20 : email ? 10 : 5;
      const rewardCode = `LP-${randomSuffix()}`;
      const signup = await store.createSignup({
        phone,
        email,
        rewardCode,
        discountPct,
        marketingConsent: true,
        consentText: CONSENT_TEXT_V1,
        consentVersion: CONSENT_VERSION,
        consentChannel: typeof b.channel === "string" ? b.channel : "in_store",
        consentAt: new Date().toISOString(),
        optOutMethod: CONSENT_OPT_OUT,
      });
      return ok(201, { signup });
    }

    // -- public storefront reads / reserve order -----------------------------
    // Customer-facing mobile screens intentionally do not carry a staff token.
    // Keep admin catalog mutation, register, inventory, money, and settings
    // behind auth; expose only read-only storefront data and reserve creation.
    if (method === "GET" && segments.length === 1 && segments[0] === "catalog") {
      const products = await store.listProducts();
      const withStock = [];
      for (const p of products) {
        withStock.push({ ...p, stock: await store.stockOf(p.id) });
      }
      return ok(200, { products: withStock.filter((p) => !p.hidden) });
    }

    if (method === "GET" && segments.length === 1 && segments[0] === "business") {
      return ok(200, { business: await store.getBusiness() });
    }

    if (method === "GET" && segments.length === 1 && segments[0] === "settings") {
      return ok(200, { settings: await store.getSettings(), launchAnswers: await store.getLaunchAnswers() });
    }

    if (method === "GET" && segments.length === 1 && segments[0] === "looks") {
      const looks = await store.listLooks();
      const products = await store.listProducts();
      const byId = new Map(products.map((p) => [idString(p.id), p]));
      return ok(200, {
        looks: looks.map((l) => ({
          ...l,
          products: l.productIds.map((id) => byId.get(idString(id))).filter(Boolean),
        })),
      });
    }

    if (method === "POST" && segments.length === 1 && segments[0] === "orders") {
      const b = bodyObj(req);
      const clientRef = optStr(b.clientRef, 200);
      if (clientRef) {
        const existing = await store.findOrderByClientRef(clientRef);
        if (existing) return ok(200, { order: existing, duplicate: true });
      }
      const { items, subtotalCents } = await validateItems(store, b.items);
      const settings = await store.getSettings();
      // Public customers cannot apply internal discounts. Discounts require a
      // staff-controlled, validated eligibility path and are never accepted from
      // the unauthenticated request body.
      const discountPct = 0;
      const discountCents = Math.min(Math.round((subtotalCents * discountPct) / 100), subtotalCents);
      const { taxCents: tax, totalCents } = saleTotal(subtotalCents, discountCents, settings.taxRatePct);
      const fulfillment = b.fulfillment === "delivery" || b.fulfillment === "shipping" ? b.fulfillment : "pickup";
      const customerName = optStr(b.customerName, 120);
      const customerPhone = optStr(b.customerPhone, 40);
      // Never trust an internal customerId from an unauthenticated public
      // reservation. A phone lookup/create below is the only public association.
      let customerId: number | null = null;
      if (customerPhone) {
        const existingCustomer = await store.findCustomerByPhone(customerPhone);
        const customer = existingCustomer ?? await store.saveCustomer({ name: customerName ?? "Customer", phone: customerPhone });
        customerId = customer.id;
      }
      const created = await store.createOrderIfNew({
        clientRef,
        customerId,
        customerName,
        customerPhone,
        status: "new",
        fulfillment,
        method: "pay_in_store",
        paymentStatus: "pending",
        subtotalCents,
        discountCents,
        taxCents: tax,
        totalCents,
        items,
      });
      if (!created.created) {
        return ok(200, { order: created.order, duplicate: true });
      }
      const order = created.order;
      await audit(store, null, "order.place", { orderId: order.id, totalCents });
      return ok(201, { order, duplicate: false });
    }

    // -- everything below requires a staff session ----------------------------
    const staff = await authStaff(req, store);

    // -- staff ---------------------------------------------------------------
    if (segments[0] === "staff") {
      if (method === "GET" && segments.length === 1) {
        const list = await store.listStaff();
        return ok(200, { staff: list.map(publicStaff) });
      }
      if (method === "POST" && segments.length === 1) {
        requireOwner(staff);
        const b = bodyObj(req);
        const name = reqStr(b.name, "name", 120);
        const role = b.role as Role;
        if (role !== "owner" && role !== "staff" && role !== "consultant") {
          throw err(400, "BAD_ROLE", "role must be owner, staff, or consultant.");
        }
        const place = await store.inviteStaff(name, role);
        await audit(store, staff, "staff.invite", { staffId: place.id, role });
        return ok(201, { staff: publicStaff(place) });
      }
      if (method === "POST" && segments.length === 3 && segments[2] === "active") {
        requireOwner(staff);
        const id = asId(segments[1]);
        const b = bodyObj(req);
        const active = b.active === true;
        const target = await store.getStaff(id);
        if (!target) throw err(404, "STAFF_NOT_FOUND", "No such staff place.");
        if (!active && target.role === "owner") {
          const owners = (await store.listStaff()).filter((s) => s.role === "owner" && s.isActive);
          if (owners.length <= 1) {
            throw err(409, "LAST_OWNER", "The last active owner cannot be deactivated.");
          }
        }
        const updated = (await store.setStaffActive(id, active))!;
        await audit(store, staff, "staff.set_active", { staffId: id, active });
        return ok(200, { staff: publicStaff(updated) });
      }
    }

    // -- products --------------------------------------------------------------
    if (segments[0] === "products") {
      if (method === "GET" && segments.length === 1) {
        const products = await store.listProducts();
        const withStock = [];
        for (const p of products) {
          withStock.push({ ...p, stock: await store.stockOf(p.id) });
        }
        return ok(200, { products: withStock });
      }
      if (method === "POST" && segments.length === 1) {
        const b = bodyObj(req);
        const saved = await store.saveProduct({
          id: b.id == null ? null : reqInt(b.id, "id"),
          name: b.name != null ? reqStr(b.name, "name", 200) : undefined,
          category: b.category != null ? reqStr(b.category, "category", 120) : undefined,
          description: b.description != null ? optStr(b.description, 2000) : undefined,
          sizes: Array.isArray(b.sizes) ? (b.sizes as string[]) : undefined,
          priceCents: b.priceCents == null ? undefined : reqInt(b.priceCents, "priceCents"),
          hidden: typeof b.hidden === "boolean" ? b.hidden : undefined,
        });
        await audit(store, staff, "product.save", { productId: saved.id, name: saved.name });
        return ok(200, { product: { ...saved, stock: await store.stockOf(saved.id) } });
      }
      if (method === "DELETE" && segments.length === 2) {
        requireOwnerOrConsultant(staff);
        const id = asId(segments[1]);
        const product = await store.getProduct(id);
        if (!product) throw err(404, "PRODUCT_NOT_FOUND", "No such product.");
        await store.deleteProduct(id);
        await audit(store, staff, "product.delete", { productId: id, name: product.name });
        return ok(200, { deleted: true, productId: id });
      }
      if (segments.length === 3 && segments[2] === "photo") {
        const id = asId(segments[1]);
        if (method === "POST") {
          const b = bodyObj(req);
          // P0 media is intentionally bounded and database-backed: the
          // client sends a compressed JPEG data URI, which is persisted in
          // media_assets. HTTPS image URLs remain accepted for later storage
          // adapters, but arbitrary strings are rejected.
          const imageKey = reqStr(b.imageKey, "imageKey", 2_000_000);
          if (
            !imageKey.startsWith("https://") &&
            !/^data:image\/(jpeg|jpg|png);base64,[A-Za-z0-9+/=]+$/.test(imageKey)
          ) {
            throw err(400, "BAD_IMAGE", "Photo must be an HTTPS URL or a base64 image data URI.");
          }
          const updated = await store.setProductPhoto(id, imageKey);
          if (!updated) throw err(404, "PRODUCT_NOT_FOUND", "No such product.");
          await audit(store, staff, "product.photo_set", { productId: id });
          return ok(200, { product: { ...updated, stock: await store.stockOf(id) } });
        }
        if (method === "DELETE") {
          const updated = await store.setProductPhoto(id, null);
          if (!updated) throw err(404, "PRODUCT_NOT_FOUND", "No such product.");
          await audit(store, staff, "product.photo_removed", { productId: id });
          return ok(200, { product: { ...updated, stock: await store.stockOf(id) } });
        }
      }
    }

    // -- inventory ---------------------------------------------------------------
    if (segments[0] === "inventory") {
      if (method === "POST" && segments[1] === "adjust") {
        const b = bodyObj(req);
        const productId = reqInt(b.productId, "productId");
        const qtyDelta = reqInt(b.qtyDelta, "qtyDelta");
        const kind = b.kind as string;
        if (!["damage", "correction", "recount"].includes(kind)) {
          throw err(400, "BAD_KIND", "kind must be damage, correction, or recount; use /inventory/receive for receiving.");
        }
        const reason = reqStr(b.reason, "reason", 300);
        const product = await store.getProduct(productId);
        if (!product) throw err(404, "PRODUCT_NOT_FOUND", "No such product.");
        if (qtyDelta === 0) throw err(400, "BAD_QTY", "qtyDelta cannot be zero.");
        const before = await store.stockOf(productId);
        if (before + qtyDelta < 0) {
          throw err(400, "OUT_OF_STOCK", `Adjustment would take "${product.name}" below zero (have ${before}).`);
        }
        const movement = await store.addMovement({
          productId,
          kind: kind as "damage" | "correction" | "recount",
          qtyDelta,
          reason,
          refSaleId: null,
          refOrderId: null,
          createdBy: staff.id,
        });
        await audit(store, staff, "inventory.adjust", { productId, qtyDelta, kind });
        return ok(200, { movement, balanceAfter: before + qtyDelta });
      }
      if (method === "POST" && segments[1] === "receive") {
        const b = bodyObj(req);
        const productId = reqInt(b.productId, "productId");
        const qty = reqInt(b.qty, "qty");
        if (!Number.isSafeInteger(productId) || productId < 1) throw err(400, "BAD_FIELD", "productId must be a positive safe integer.");
        if (!Number.isSafeInteger(qty) || qty < 1 || qty > 2147483647) throw err(400, "BAD_QTY", "qty must be between 1 and 2147483647.");
        const clientRef = reqStr(b.clientRef, "clientRef", 80);
        const reason = b.reason == null ? "Stock received" : reqStr(b.reason, "reason", 300);
        const product = await store.getProduct(productId);
        if (!product) throw err(404, "PRODUCT_NOT_FOUND", "No such product.");
        const result = await store.receiveInventory({ productId, qty, reason, clientRef, staff });
        if (result.conflict) throw err(409, "IDEMPOTENCY_CONFLICT", "clientRef was already used for a different receipt.");
        return ok(result.duplicate ? 200 : 201, {
          movement: result.movement, duplicate: result.duplicate, balanceAfter: await store.stockOf(productId),
        });
      }
      if (method === "GET" && segments[1] === "movements") {
        const productId = queryStr(req, "productId");
        const movements = await store.listMovements(productId ? asId(productId) : null);
        return ok(200, { movements });
      }
    }

    // -- sales ---------------------------------------------------------------------
    if (segments.join("/") === "register/layout") {
      if (method === "GET") return ok(200, { layout: await store.getRegisterLayout() });
      if (method === "PUT") {
        requireOwnerOrConsultant(staff);
        const layout = bodyObj(req).layout;
        if (!Array.isArray(layout) || layout.length > 48 || layout.some(x => typeof x !== "string" ||
          !/^[1-9]\d{0,14}:(bag|star|heart|tag|gift|diamond)$/.test(x)) ||
          new Set(layout.map(x => x.split(":")[0])).size !== layout.length) {
          throw err(400, "BAD_LAYOUT", "Choose a unique product and an available icon for each button.");
        }
        const products = await store.listProducts();
        if (layout.some(key => !products.some(p => String(p.id) === key.split(":")[0] && !p.hidden)))
          throw err(400, "BAD_LAYOUT", "Choose a visible product.");
        await store.saveRegisterLayout(layout);
        await audit(store, staff, "register.layout", { buttons: layout.length });
        return ok(200, { layout });
      }
    }
    if (segments[0] === "sales") {
      if (method === "GET" && segments.length === 1) {
        return ok(200, { sales: await store.listSales() });
      }
      if (method === "POST" && segments.length === 1) {
        const b = bodyObj(req);
        const method = b.method as SaleMethod;
        if (!SALE_METHODS.includes(method)) {
          throw err(400, "BAD_METHOD", `method must be one of ${SALE_METHODS.join(", ")}.`);
        }
        const clientRef = optStr(b.clientRef, 80);
        // Idempotency on clientRef per business — repeat returns the same
        // sale with 200, never double-decrements stock.
        if (clientRef) {
          const existing = await store.findSaleByClientRef(clientRef);
          if (existing) return ok(200, { sale: existing, duplicate: true });
        }
        if (method === "check" && !b.checkNumber) {
          throw err(400, "CHECK_NUMBER_REQUIRED", "A check sale requires checkNumber.");
        }
        const discountPct = b.discountPct == null ? 0 : reqNum(b.discountPct, "discountPct");
        if (discountPct < 0 || discountPct > 100) throw err(400, "BAD_DISCOUNT", "discountPct must be 0–100.");
        const { items, subtotalCents } = await validateItems(store, b.items);
        const settings = await store.getSettings();
        let discountCents = Math.round((subtotalCents * discountPct) / 100);
        const member = b.customerId == null ? null : await store.getCustomer(reqInt(b.customerId, "customerId"));
        if (b.customerId != null && !member) throw err(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
        const vipVisit = !!member && method === "cash" && subtotalCents > discountCents;
        const fifthVisit = vipVisit && member != null && (await store.vipProgress(member.id)).visits >= 4;
        const fifthDiscount = fifthVisit ? Math.min(500, subtotalCents - discountCents) : 0;
        if (b.fifthDiscountCents != null && b.fifthDiscountCents !== fifthDiscount) throw err(409, "VIP_REFRESH", "Look up the member again to refresh the ticket.");
        discountCents += fifthDiscount;
        let vipSpent = 0;
        if (b.useLoyaltyReward === true) {
          const reward = member?.isVip ? settings.loyaltyVipRewardCents : settings.loyaltyRewardCents;
          if (!member || method !== "cash" || settings.loyaltyThresholdCents <= 0 ||
              member.loyaltyPointsCents < settings.loyaltyThresholdCents || reward <= 0 ||
              subtotalCents - discountCents < reward) throw err(409, "VIP_BALANCE", "Reward unavailable for this ticket.");
          vipSpent = settings.loyaltyThresholdCents;
          discountCents += reward;
        }
        discountCents = Math.min(discountCents, subtotalCents);
        const { taxCents: tax, totalCents } = saleTotal(subtotalCents, discountCents, settings.taxRatePct);
        const paymentStatus = statusForMethod(method);
        let tenderedCents: number | null = b.tenderedCents == null ? null : reqInt(b.tenderedCents, "tenderedCents");
        let changeCents: number | null = null;
        if (method === "cash") {
          if (tenderedCents == null) throw err(400, "TENDER_REQUIRED", "Cash sales require tenderedCents.");
          try {
            changeCents = changeDue(tenderedCents, totalCents);
          } catch {
            throw err(400, "INSUFFICIENT_TENDER", "Tendered amount is less than the total.");
          }
        }
        const created = await store.createSaleWithInventory({
          vipVisit, fifthVisit, vipSpent,
          vipEarned: member && paymentStatus === "succeeded" ? subtotalCents - discountCents : 0,
          clientRef,
          method,
          paymentStatus,
          subtotalCents,
          discountCents,
          taxCents: tax,
          totalCents,
          tenderedCents,
          changeCents,
          checkNumber: method === "check" ? reqStr(b.checkNumber, "checkNumber", 40) : null,
          customerId: b.customerId == null ? null : reqInt(b.customerId, "customerId"),
          customerName: optStr(b.customerName, 120),
          signupId: b.signupId == null ? null : reqInt(b.signupId, "signupId"),
          items,
          status: "completed",
          refundedCents: 0,
          createdBy: staff.id,
        }, staff.id);
        if (!created.created) {
          return ok(200, { sale: created.sale, duplicate: true });
        }
        const sale = created.sale;
        await audit(store, staff, "sale.complete", {
          saleId: sale.id,
          receiptNumber: sale.receiptNumber,
          totalCents,
          method,
          paymentStatus,
        });
        return ok(201, { sale });
      }
      if (method === "POST" && segments.length === 3 && segments[2] === "refund") {
        requireOwnerOrConsultant(staff);
        const id = asId(segments[1]);
        const b = bodyObj(req);
        const amountCents = reqInt(b.amountCents, "amountCents");
        if (amountCents < 1) throw err(400, "BAD_AMOUNT", "amountCents must be at least 1.");
        const sale = await store.getSale(id);
        if (!sale) throw err(404, "SALE_NOT_FOUND", "No such sale.");
        if (sale.status === "voided") throw err(409, "SALE_VOIDED", "A voided sale cannot be refunded.");
        const refundable = sale.totalCents - sale.refundedCents;
        if (amountCents > refundable) {
          throw err(400, "REFUND_TOO_LARGE", `Only ${refundable} cents remain refundable on this sale.`);
        }
        const full = amountCents === sale.totalCents && sale.refundedCents === 0;
        const updated = (await store.settleSale(
          id,
          {
            refundedCents: sale.refundedCents + amountCents,
            status: sale.refundedCents + amountCents >= sale.totalCents ? "refunded" : sale.status,
            paymentStatus: "refunded" as PaymentStatus,
          },
          full ? sale.items : [],
          full,
          `Full refund of ${sale.receiptNumber}`,
          staff.id,
        ))!;
        await audit(store, staff, "sale.refund", {
          saleId: id,
          amountCents,
          full,
          note: optStr(b.note, 300),
        });
        return ok(200, { sale: updated });
      }
      if (method === "POST" && segments.length === 3 && segments[2] === "void") {
        requireOwnerOrConsultant(staff);
        const id = asId(segments[1]);
        const b = bodyObj(req);
        const sale = await store.getSale(id);
        if (!sale) throw err(404, "SALE_NOT_FOUND", "No such sale.");
        if (sale.status === "voided") throw err(409, "ALREADY_VOIDED", "Sale is already voided.");
        if (sale.status === "refunded") throw err(409, "ALREADY_REFUNDED", "A refunded sale cannot be voided.");
        const updated = (await store.settleSale(
          id,
          {
            status: "voided",
            paymentStatus: "voided" as PaymentStatus,
          },
          sale.items,
          true,
          `Void of ${sale.receiptNumber}`,
          staff.id,
        ))!;
        await audit(store, staff, "sale.void", { saleId: id, reason: optStr(b.reason, 300) });
        return ok(200, { sale: updated });
      }
    }

    // -- orders ---------------------------------------------------------------------
    if (segments[0] === "orders") {
      if (method === "GET" && segments.length === 1) {
        return ok(200, { orders: await store.listOrders() });
      }
      if (method === "POST" && segments.length === 1) {
        const b = bodyObj(req);
        const { items, subtotalCents } = await validateItems(store, b.items);
        const settings = await store.getSettings();
        const discountPct = b.discountPct == null ? 0 : reqNum(b.discountPct, "discountPct");
        if (discountPct < 0 || discountPct > 100) throw err(400, "BAD_DISCOUNT", "discountPct must be 0–100.");
        const discountCents = Math.min(Math.round((subtotalCents * discountPct) / 100), subtotalCents);
        const { taxCents: tax, totalCents } = saleTotal(subtotalCents, discountCents, settings.taxRatePct);
        const fulfillment = b.fulfillment === "delivery" || b.fulfillment === "shipping" ? b.fulfillment : "pickup";
        const clientRef = optStr(b.clientRef, 200);
        const created = await store.createOrderIfNew({
          clientRef,
          customerId: b.customerId == null ? null : reqInt(b.customerId, "customerId"),
          customerName: optStr(b.customerName, 120),
          status: "new",
          fulfillment,
          method: "pay_in_store",
          paymentStatus: "pending",
          subtotalCents,
          discountCents,
          taxCents: tax,
          totalCents,
          items,
        }, staff.id);
        if (!created.created) {
          return ok(200, { order: created.order, duplicate: true });
        }
        const order = created.order;
        await audit(store, staff, "order.place", { orderId: order.id, totalCents });
        return ok(201, { order, duplicate: false });
      }
      if (method === "POST" && segments.length === 3 && segments[2] === "status") {
        const id = asId(segments[1]);
        const b = bodyObj(req);
        const status = b.status as OrderStatus;
        const valid: OrderStatus[] = ["new", "preparing", "ready", "picked_up", "shipped", "cancelled"];
        if (!valid.includes(status)) throw err(400, "BAD_STATUS", `status must be one of ${valid.join(", ")}.`);
        const order = await store.getOrder(id);
        if (!order) throw err(404, "ORDER_NOT_FOUND", "No such order.");
        if (order.status === "cancelled" && status !== "cancelled") {
          throw err(409, "ORDER_CANCELLED", "A cancelled order cannot move again.");
        }
        if (status === "cancelled" && order.status !== "cancelled") {
          // Cancel restores reserved stock.
          for (const it of order.items) {
            if (it.productId == null) continue;
            await store.addMovement({
              productId: it.productId,
              kind: "hold_release",
              qtyDelta: it.qty,
              reason: `Order #${order.id} cancelled`,
              refSaleId: null,
              refOrderId: order.id,
              createdBy: staff.id,
            });
          }
        }
        const updated = (await store.updateOrder(id, { status }))!;
        await audit(store, staff, "order.status", { orderId: id, status });
        return ok(200, { order: updated });
      }
      if (method === "POST" && segments.length === 3 && segments[2] === "paid") {
        const id = asId(segments[1]);
        const b = bodyObj(req);
        const order = await store.getOrder(id);
        if (!order) throw err(404, "ORDER_NOT_FOUND", "No such order.");
        if (order.status === "cancelled") throw err(409, "ORDER_CANCELLED", "A cancelled order cannot be paid.");
        const method = (b.method ?? "cash") as SaleMethod;
        if (!SALE_METHODS.includes(method)) throw err(400, "BAD_METHOD", "Unknown payment method.");
        if (method === "check" && !b.checkNumber) {
          throw err(400, "CHECK_NUMBER_REQUIRED", "A check payment requires checkNumber.");
        }
        const updated = (await store.updateOrder(id, {
          method,
          paymentStatus: statusForMethod(method),
        }))!;
        await audit(store, staff, "order.paid", { orderId: id, method, paymentStatus: updated.paymentStatus });
        return ok(200, { order: updated });
      }
    }

    // -- closeout -------------------------------------------------------------------
    if (method === "GET" && segments.join("/") === "closeout/today") {
      const date = todayStr();
      const sales = (await store.listSales()).filter(
        (s) => s.createdAt.slice(0, 10) === date,
      );
      const active = sales.filter((s) => s.status !== "voided");
      const voided = sales.filter((s) => s.status === "voided");
      const byMethod: Record<string, number> = {};
      let gross = 0;
      let tax = 0;
      let refunds = 0;
      for (const s of active) {
        byMethod[s.method] = (byMethod[s.method] ?? 0) + s.totalCents;
        gross += s.totalCents;
        tax += s.taxCents;
        refunds += s.refundedCents;
      }
      return ok(200, {
        date,
        salesCount: active.length,
        byMethod,
        grossCents: gross,
        refundsCents: refunds,
        taxCents: tax,
        netCents: gross - refunds,
        voidedCount: voided.length,
        voidedCents: voided.reduce((s, x) => s + x.totalCents, 0),
      });
    }

    // -- books + expenses -------------------------------------------------------------
    if (segments[0] === "books" && method === "GET" && segments.length === 1) {
      const start = queryStr(req, "start");
      const end = queryStr(req, "end");
      if (!start || !end || !/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
        throw err(400, "BAD_RANGE", "start and end query params are required as YYYY-MM-DD.");
      }
      const inRange = (iso: string) => iso.slice(0, 10) >= start && iso.slice(0, 10) <= end;
      const sales = (await store.listSales()).filter((s) => inRange(s.createdAt) && s.status !== "voided");
      const expenses = (await store.listExpenses()).filter((e) => e.date >= start && e.date <= end);
      const gross = sales.reduce((s, x) => s + x.totalCents, 0);
      const tax = sales.reduce((s, x) => s + x.taxCents, 0);
      const refunds = sales.reduce((s, x) => s + x.refundedCents, 0);
      const expenseTotal = expenses.reduce((s, x) => s + x.amountCents, 0);
      const salesCsv = [
        "receipt_number,date,method,payment_status,subtotal_cents,discount_cents,tax_cents,total_cents,refunded_cents,status",
        ...sales.map((s) =>
          [s.receiptNumber, s.createdAt.slice(0, 10), s.method, s.paymentStatus, s.subtotalCents, s.discountCents, s.taxCents, s.totalCents, s.refundedCents, s.status]
            .map(csvEscape).join(","),
        ),
      ].join("\n");
      const expensesCsv = [
        "id,date,description,category,amount_cents",
        ...expenses.map((e) => [e.id, e.date, e.description, e.category, e.amountCents].map(csvEscape).join(",")),
      ].join("\n");
      const summaryCsv = [
        "metric,amount_cents",
        `gross_sales,${gross}`,
        `refunds,${refunds}`,
        `tax_collected,${tax}`,
        `expenses,${expenseTotal}`,
        `net,${gross - refunds - expenseTotal}`,
      ].join("\n");
      return ok(200, {
        start,
        end,
        summary: {
          salesCount: sales.length,
          grossCents: gross,
          refundsCents: refunds,
          taxCents: tax,
          expensesCents: expenseTotal,
          netCents: gross - refunds - expenseTotal,
        },
        csv: { sales: salesCsv, expenses: expensesCsv, summary: summaryCsv },
      });
    }
    if (segments[0] === "expenses") {
      if (method === "GET" && segments.length === 1) {
        return ok(200, { expenses: await store.listExpenses() });
      }
      if (method === "POST" && segments.length === 1) {
        const b = bodyObj(req);
        const description = reqStr(b.description, "description", 300);
        const amountCents = reqInt(b.amountCents, "amountCents");
        if (amountCents < 0) throw err(400, "BAD_AMOUNT", "amountCents cannot be negative.");
        const date = typeof b.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : todayStr();
        const expense = await store.addExpense({
          description,
          amountCents,
          category: optStr(b.category, 120),
          date,
        });
        await audit(store, staff, "expense.add", { expenseId: expense.id, amountCents });
        return ok(201, { expense });
      }
      if (method === "DELETE" && segments.length === 2) {
        const id = asId(segments[1]);
        const deleted = await store.deleteExpense(id);
        if (!deleted) throw err(404, "EXPENSE_NOT_FOUND", "No such expense.");
        await audit(store, staff, "expense.delete", { expenseId: id });
        return ok(200, { deleted: true, expenseId: id });
      }
    }

    // -- customers ----------------------------------------------------------------------
    if (segments[0] === "customers") {
      if (method === "POST" && segments.length === 3 && segments[2] === "vip-post") {
        const id = asId(segments[1]);
        const b = bodyObj(req);
        if (b.reviewed !== true || !await store.getCustomer(id)) throw err(400, "BAD_REVIEW", "Review the tagged post with the member.");
        let url: URL;
        try { url = new URL(reqStr(b.postUrl, "postUrl", 2048)); }
        catch { throw err(400, "BAD_POST", "Enter a direct HTTPS post link."); }
        if (url.protocol !== "https:" || url.username || url.password || !url.hostname.includes(".") || url.pathname === "/")
          throw err(400, "BAD_POST", "Use the direct link to the post.");
        // Never fetch arbitrary links or retain customers' social URLs.
        const canonical = url.hostname.replace(/^www\./, "") + url.pathname.replace(/\/+$/, "") +
          ["v","story_fbid","id"].filter(k => url.searchParams.has(k)).map(k => "|" + k + "=" + url.searchParams.get(k)).join("");
        await store.approvePost(id, createHash("sha256").update(canonical).digest("hex"), staff.id);
        return ok(201, await store.vipProgress(id));
      }
      if (method === "POST" && segments.length === 3 && segments[2] === "text-consent") {
        const id = asId(segments[1]);
        const customer = await store.getCustomer(id);
        const { optedIn } = bodyObj(req);
        if (!customer?.phone || typeof optedIn !== "boolean") throw err(400, "BAD_CONSENT", "Choose a customer with a phone and a consent decision.");
        await store.setTextConsent(id, optedIn);
        await audit(store, staff, "customer.sms_consent", { customerId: id, optedIn, version: "vip-sms-v1" });
        return ok(200, { optedIn });
      }
      if (method === "GET" && segments.length === 2 && segments[1] === "lookup") {
        const phone = queryStr(req, "phone");
        if (!phone) throw err(400, "BAD_FIELD", "phone query param is required.");
        const customer = await store.findCustomerByPhone(phone);
        const config = await store.getSettings();
        return ok(200, {
          customer,
          progress: customer ? await store.vipProgress(customer.id) : null,
          reward: customer
            ? { availableCents: customer.loyaltyPointsCents >= config.loyaltyThresholdCents ? (customer.isVip ? config.loyaltyVipRewardCents : config.loyaltyRewardCents) : 0, pointsCents: customer.loyaltyPointsCents }
            : null,
        });
      }
      if (method === "GET" && segments.length === 1) {
        return ok(200, { customers: await store.listCustomers() });
      }
      if (method === "POST" && segments.length === 1) {
        const b = bodyObj(req);
        if (b.isVip !== undefined) requireOwnerOrConsultant(staff);
        if (b.id == null && typeof b.phone === "string" && await store.findCustomerByPhone(b.phone)) {
          throw err(409, "PHONE_EXISTS", "Customer already registered. Look up this number.");
        }
        const saved = await store.saveCustomer({
          id: b.id == null ? null : reqInt(b.id, "id"),
          name: b.name != null ? reqStr(b.name, "name", 200) : undefined,
          phone: b.phone != null ? optStr(b.phone, 40) : undefined,
          email: b.email != null ? optStr(b.email, 200) : undefined,
          isVip: typeof b.isVip === "boolean" ? b.isVip : undefined,
        });
        return ok(200, { customer: saved });
      }
    }

    // -- business / settings / launch -------------------------------------------------------
    if (segments[0] === "business") {
      if (method === "GET" && segments.length === 1) {
        return ok(200, { business: await store.getBusiness() });
      }
      if (method === "PUT" && segments.length === 1) {
        requireOwnerOrConsultant(staff);
        const b = bodyObj(req);
        const patch: Record<string, unknown> = {};
        for (const k of ["name", "address", "phone", "email", "hours", "hoursNote"]) {
          if (b[k] != null) patch[k] = reqStr(b[k], k, 300);
        }
        const updated = await store.updateBusiness(patch as never);
        await audit(store, staff, "business.update", { fields: Object.keys(patch) });
        return ok(200, { business: updated });
      }
    }
    if (segments[0] === "settings") {
      if (method === "GET" && segments.length === 1) {
        const settings = await store.getSettings();
        return ok(200, { settings, launchAnswers: await store.getLaunchAnswers() });
      }
      if (method === "PUT" && segments.length === 1) {
        requireOwnerOrConsultant(staff);
        const b = bodyObj(req);
        const patch: Record<string, unknown> = {};
        for (const k of [
          "taxRatePct",
          "deliveryFeeCents",
          "freeDeliveryAtCents",
          "loyaltyThresholdCents",
          "loyaltyRewardCents",
          "loyaltyVipRewardCents",
        ]) {
          if (b[k] != null) {
            const value = reqNum(b[k], k);
            if (k.startsWith("loyalty") && (!Number.isSafeInteger(value) || value < 1 || value > 10000000))
              throw err(400, "BAD_REWARD", "Use positive whole cents for rewards.");
            patch[k] = value;
          }
        }
        const updated = await store.updateSettings(patch as never);
        await audit(store, staff, "settings.update", { fields: Object.keys(patch) });
        return ok(200, { settings: updated });
      }
    }
    if (method === "PUT" && segments.join("/") === "launch-answers") {
      requireOwnerOrConsultant(staff);
      const b = bodyObj(req);
      const patch: Record<string, unknown> = {};
      for (const k of ["holidayHours", "shipping", "returns", "holds", "privacyUrl", "supportUrl", "loyaltyWording", "liveSlot"]) {
        if (b[k] != null) patch[k] = reqStr(b[k], k, 2000);
      }
      for (const urlField of ["privacyUrl", "supportUrl"]) {
        if (patch[urlField] != null && !isHttpsUrl(patch[urlField] as string)) {
          throw err(400, "BAD_URL", `${urlField} must be an https URL.`);
        }
      }
      const updated = await store.updateLaunchAnswers(patch as never);
      await audit(store, staff, "launch_answers.update", { fields: Object.keys(patch) });
      return ok(200, { launchAnswers: updated });
    }
    if (method === "GET" && segments.join("/") === "launch-readiness") {
      const products = await store.listProducts();
      const answers = await store.getLaunchAnswers();
      const blockers: { code: string; message: string; link: string }[] = [];
      const readyItems: string[] = [];
      const unpriced = products.filter((p) => p.priceCents == null);
      if (unpriced.length > 0) {
        blockers.push({
          code: "UNPRICED_PRODUCTS",
          message: `${unpriced.length} of ${products.length} products have no price yet — Dana has not priced them.`,
          link: "/products",
        });
      } else readyItems.push("All products priced");
      const noPhoto = products.filter((p) => !p.imageKey);
      if (noPhoto.length > 0) {
        blockers.push({
          code: "MISSING_PHOTOS",
          message: `${noPhoto.length} products have no photo yet.`,
          link: "/products",
        });
      } else readyItems.push("All products have photos");
      const blankAnswers = (Object.entries(answers) as [string, string | null][]).filter(([, v]) => !v);
      if (blankAnswers.length > 0) {
        blockers.push({
          code: "LAUNCH_ANSWERS_BLANK",
          message: `Launch Answers incomplete: ${blankAnswers.map(([k]) => k).join(", ")} still need Dana.`,
          link: "/launch-answers",
        });
      } else readyItems.push("Launch Answers complete");
      const owner = (await store.listStaff()).find((s) => s.role === "owner");
      if (owner && owner.pinHash === null) {
        blockers.push({
          code: "OWNER_PIN_UNCLAIMED",
          message: "Owner PIN not claimed yet — Dana claims her staff place first.",
          link: "/auth/staff/claim",
        });
      } else readyItems.push("Owner PIN claimed");
      // Payments: truthful — nothing is connected until Dana connects it.
      blockers.push({
        code: "PAYMENTS_NOT_CONNECTED",
        message: "Stripe, Square, and Clover are all not_connected. Dana connects them on the provider site.",
        link: "/payments/connections",
      });
      // Ledger balance check: every product's stock must equal its movements.
      let ledgerBalanced = true;
      for (const p of products) {
        const movements = await store.listMovements(p.id);
        const bal = balance(
          movements.map((m) => ({
            variantId: m.productId,
            // server/src/ledger.ts has no receiving/recount kinds; they map
            // to adjustment/correction for that legacy ledger calculation.
            kind: (m.kind === "receiving" ? "adjustment" : m.kind === "recount" ? "correction" : m.kind) as
              | "opening"
              | "sale"
              | "return"
              | "adjustment"
              | "damage"
              | "correction"
              | "hold"
              | "hold_release",
            qtyDelta: m.qtyDelta,
          })),
          p.id,
        );
        const stock = await store.stockOf(p.id);
        if (bal !== stock) ledgerBalanced = false;
      }
      if (ledgerBalanced) readyItems.push("Inventory ledger balances to stock");
      return ok(200, {
        ready: blockers.length === 0,
        blockers,
        readyItems,
        ledgerBalanced,
        unpricedCount: unpriced.length,
      });
    }

    // -- payments / audit / devices / dashboard -----------------------------------------------
    if (method === "GET" && segments.join("/") === "payments/connections") {
      // Truthful until Dana connects a provider on the provider's own site.
      // This endpoint never changes these values in code.
      return ok(200, {
        connections: {
          stripe: { status: "not_connected" },
          square: { status: "not_connected" },
          clover: { status: "not_connected" },
        },
        note: "Card providers connect on the provider site by the owner. No live Stripe in P0.",
      });
    }
    if (method === "GET" && segments.join("/") === "audit-events") {
      requireOwnerOrConsultant(staff);
      const limit = queryStr(req, "limit");
      return ok(200, { auditEvents: await store.listAuditEvents(limit ? Number(limit) : 100) });
    }
    if (method === "GET" && segments.join("/") === "devices") {
      requireOwnerOrConsultant(staff);
      return ok(200, { devices: await store.listDevices() });
    }
    if (method === "GET" && segments.join("/") === "dashboard") {
      const date = todayStr();
      const sales = (await store.listSales()).filter(
        (s) => s.createdAt.slice(0, 10) === date && s.status !== "voided",
      );
      const orders = await store.listOrders();
      const products = await store.listProducts();
      const lowStock = [];
      for (const p of products) {
        const stock = await store.stockOf(p.id);
        if (stock <= 2) lowStock.push({ productId: p.id, name: p.name, stock });
      }
      return ok(200, {
        date,
        todaySalesCount: sales.length,
        todaySalesTotalCents: sales.reduce((s, x) => s + x.totalCents, 0),
        openOrders: orders.filter((o) => ["new", "preparing", "ready"].includes(o.status)).length,
        lowStock,
        unpricedCount: products.filter((p) => p.priceCents == null).length,
        totalProducts: products.length,
      });
    }

    // -- tasks -------------------------------------------------------------------------
    if (segments[0] === "tasks") {
      if (method === "GET" && segments.length === 1) {
        return ok(200, { tasks: await store.listTasks() });
      }
      if (method === "POST" && segments.length === 1) {
        const b = bodyObj(req);
        const title = reqStr(b.title, "title", 300);
        return ok(201, { task: await store.createTask(title) });
      }
      if (segments.length === 2) {
        const id = asId(segments[1]);
        if (method === "PUT" || method === "PATCH") {
          const b = bodyObj(req);
          const patch: Record<string, unknown> = {};
          if (b.title != null) patch.title = reqStr(b.title, "title", 300);
          if (typeof b.done === "boolean") patch.done = b.done;
          const updated = await store.updateTask(id, patch as never);
          if (!updated) throw err(404, "TASK_NOT_FOUND", "No such task.");
          return ok(200, { task: updated });
        }
        if (method === "DELETE") {
          const deleted = await store.deleteTask(id);
          if (!deleted) throw err(404, "TASK_NOT_FOUND", "No such task.");
          return ok(200, { deleted: true, taskId: id });
        }
      }
    }

    // -- looks ---------------------------------------------------------------------------
    if (method === "GET" && segments.join("/") === "looks") {
      const looks = await store.listLooks();
      const products = await store.listProducts();
      const byId = new Map(products.map((p) => [idString(p.id), p]));
      return ok(200, {
        looks: looks.map((l) => ({
          ...l,
          products: l.productIds.map((id) => byId.get(idString(id))).filter(Boolean),
        })),
      });
    }

    // -- faire -----------------------------------------------------------------------------
    if (segments[0] === "faire") {
      if (method === "GET" && segments.length === 1) {
        return ok(200, { faireOrders: await store.listFaireOrders() });
      }
      if (method === "POST" && segments.length === 1) {
        const b = bodyObj(req);
        const vendor = reqStr(b.vendor, "vendor", 200);
        if (!Array.isArray(b.items) || b.items.length === 0) {
          throw err(400, "BAD_ITEMS", "At least one item is required.");
        }
        const items = (b.items as Record<string, unknown>[]).map((it) => ({
          productId: it.productId == null ? null : reqInt(it.productId, "items[].productId"),
          name: reqStr(it.name, "items[].name", 200),
          qty: reqInt(it.qty, "items[].qty"),
        }));
        const order = await store.createFaireOrder(vendor, items);
        await audit(store, staff, "faire.order", { faireOrderId: order.id, vendor });
        return ok(201, { faireOrder: order });
      }
      if (method === "POST" && segments.length === 3 && segments[2] === "receive") {
        const id = asId(segments[1]);
        const order = await store.receiveFaireOrder(id, staff.id);
        if (!order) throw err(404, "FAIRE_ORDER_NOT_FOUND", "No such Faire order.");
        await audit(store, staff, "faire.receive", { faireOrderId: id });
        return ok(200, { faireOrder: order });
      }
    }

    // -- holds / alerts -----------------------------------------------------------------------
    if (segments[0] === "holds") {
      if (method === "GET" && segments.length === 1) {
        return ok(200, { holds: await store.listHolds() });
      }
      if (method === "POST" && segments.length === 1) {
        const b = bodyObj(req);
        const hold = await store.createHold({
          customerName: optStr(b.customerName, 120),
          productId: b.productId == null ? null : reqInt(b.productId, "productId"),
          qty: b.qty == null ? 1 : reqInt(b.qty, "qty"),
          status: "active",
        });
        return ok(201, { hold });
      }
      if (method === "POST" && segments.length === 3 && segments[2] === "status") {
        const id = asId(segments[1]);
        const b = bodyObj(req);
        const status = b.status as "active" | "released" | "converted";
        if (!["active", "released", "converted"].includes(status)) {
          throw err(400, "BAD_STATUS", "status must be active, released, or converted.");
        }
        const hold = await store.setHoldStatus(id, status);
        if (!hold) throw err(404, "HOLD_NOT_FOUND", "No such hold.");
        return ok(200, { hold });
      }
    }
    if (segments[0] === "alerts") {
      if (method === "GET" && segments.length === 1) {
        return ok(200, { alerts: await store.listAlerts() });
      }
      if (method === "POST" && segments.length === 1) {
        const b = bodyObj(req);
        const alert = await store.createAlert(
          reqStr(b.message, "message", 500),
          b.level === "warning" ? "warning" : "info",
        );
        return ok(201, { alert });
      }
    }

    return fail(err(404, "NOT_FOUND", `No route for ${method} ${req.path}.`));
  } catch (e) {
    if (e instanceof Error && e.message === "VIP_POST") return fail(err(409, "VIP_POST", "Post already credited or goal complete."));
    if (e instanceof Error && e.message === "VIP_REFRESH") return fail(err(409, "VIP_REFRESH", "Look up the member again before checkout."));
    if (e instanceof Error && e.message === "VIP_BALANCE") return fail(err(409, "VIP_BALANCE", "Refresh the member balance."));
    if (e instanceof ApiError) return fail(e);
    if (e instanceof Error && (e.message === "OUT_OF_STOCK" || e.message === "BAD_QTY")) {
      return fail(err(400, e.message, e.message === "OUT_OF_STOCK" ? "Not enough stock for that quantity." : "Invalid quantity."));
    }
    return fail(err(500, "INTERNAL", e instanceof Error ? e.message : "Internal error."));
  }
}

function randomSuffix(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = randomBytes(6);
  for (const b of bytes) out += chars[b % chars.length];
  return out;
}
