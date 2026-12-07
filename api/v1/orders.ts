import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getStore } from "../_lib/db.js";
import { handleRequest, type ApiRequest } from "../_lib/router.js";
import { saleTotal } from "../../server/src/money.js";
import { assertCanSell } from "../../server/src/ledger.js";
import type { SaleItem, Store } from "../_lib/store.js";

function bodyObject(body: unknown): Record<string, unknown> {
  if (body == null || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("BAD_BODY");
  }
  return body as Record<string, unknown>;
}

function requiredString(value: unknown, field: string, max: number): string {
  if (typeof value !== "string" || value.trim() === "" || value.length > max) {
    throw new Error(`BAD_${field.toUpperCase()}`);
  }
  return value;
}

function optionalString(value: unknown, max: number): string | null {
  if (value == null) return null;
  if (typeof value !== "string" || value.length > max) throw new Error("BAD_FIELD");
  return value;
}

function integer(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new Error(`BAD_${field.toUpperCase()}`);
  }
  return value;
}

async function createPublicOrder(store: Store, body: unknown) {
  const input = bodyObject(body);
  const clientRef = optionalString(input.clientRef, 80);
  if (clientRef) {
    const existing = await store.findOrderByClientRef(clientRef);
    if (existing) return { order: existing, duplicate: true };
  }
  if (!Array.isArray(input.items) || input.items.length === 0) throw new Error("BAD_ITEMS");

  const items: SaleItem[] = [];
  let subtotalCents = 0;
  for (const raw of input.items) {
    if (raw == null || typeof raw !== "object" || Array.isArray(raw)) throw new Error("BAD_ITEMS");
    const line = raw as Record<string, unknown>;
    const productId = integer(line.productId, "product_id");
    const qty = integer(line.qty, "qty");
    if (qty < 1 || qty > 999) throw new Error("BAD_QTY");
    const product = await store.getProduct(productId);
    if (!product) throw new Error("PRODUCT_NOT_FOUND");
    if (product.priceCents == null) throw new Error("UNPRICED_PRODUCT");
    const priceCents = integer(line.priceCents, "price_cents");
    if (priceCents !== product.priceCents) throw new Error("PRICE_MISMATCH");
    assertCanSell(await store.stockOf(productId), qty);
    const productName = requiredString(line.productName, "product_name", 200);
    const size = optionalString(line.size, 40);
    items.push({ productId, productName, size, qty, priceCents });
    subtotalCents += priceCents * qty;
  }

  const discountPct = input.discountPct == null ? 0 : Number(input.discountPct);
  if (!Number.isFinite(discountPct) || discountPct < 0 || discountPct > 100) {
    throw new Error("BAD_DISCOUNT");
  }
  const discountCents = Math.min(Math.round((subtotalCents * discountPct) / 100), subtotalCents);
  const settings = await store.getSettings();
  const { taxCents, totalCents } = saleTotal(subtotalCents, discountCents, settings.taxRatePct);
  const fulfillment =
    input.fulfillment === "delivery" || input.fulfillment === "shipping"
      ? input.fulfillment
      : "pickup";

  const customerName = optionalString(input.customerName, 120);
  const customerPhone = optionalString(input.customerPhone, 40);
  let customerId = input.customerId == null ? null : integer(input.customerId, "customer_id");
  if (customerPhone) {
    const existingCustomer = await store.findCustomerByPhone(customerPhone);
    const customer = existingCustomer ?? await store.saveCustomer({ name: customerName ?? "Customer", phone: customerPhone });
    customerId = customer.id;
  }

  const order = await store.createOrder({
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
    taxCents,
    totalCents,
    items,
  });

  for (const item of items) {
    await store.addMovement({
      productId: item.productId!,
      kind: "hold",
      qtyDelta: -item.qty,
      reason: `Order #${order.id} reserve`,
      refSaleId: null,
      refOrderId: order.id,
      createdBy: null,
    });
  }
  await store.addAuditEvent({
    actorStaffId: null,
    actorName: "Customer",
    action: "order.place",
    detail: { orderId: order.id, totalCents },
  });
  return { order, duplicate: false };
}

function requestHeaders(req: VercelRequest): Record<string, string | undefined> {
  const headers: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(req.headers)) {
    headers[key] = Array.isArray(value) ? value.join(", ") : value;
  }
  return headers;
}

function readBody(req: VercelRequest): unknown {
  return req.body;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  try {
    const store = await getStore();

    if (req.method === "POST") {
      const result = await createPublicOrder(store, readBody(req));
      res.status(result.duplicate ? 200 : 201).json(result);
      return;
    }

    if (req.method === "GET") {
      const query: Record<string, string | string[] | undefined> = {};
      for (const [key, value] of Object.entries(req.query)) {
        if (key !== "route") query[key] = value as string | string[] | undefined;
      }
      const apiRequest: ApiRequest = {
        method: "GET",
        path: "/orders",
        query,
        headers: requestHeaders(req),
      };
      const result = await handleRequest(store, apiRequest);
      res.status(result.status).json(result.body);
      return;
    }

    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ error: { code: "METHOD_NOT_ALLOWED", message: "Method not allowed." } });
  } catch (error) {
    const code = error instanceof Error ? error.message : "INTERNAL";
    const status =
      code === "UNPRICED_PRODUCT" ? 422 :
      code === "OUT_OF_STOCK" ? 400 :
      code === "PRODUCT_NOT_FOUND" ? 400 :
      code === "PRICE_MISMATCH" ? 400 :
      code === "BAD_BODY" || code.startsWith("BAD_") ? 400 : 503;
    res.status(status).json({
      error: {
        code,
        message:
          code === "UNPRICED_PRODUCT"
            ? "That item has no price yet and cannot be reserved."
            : code === "OUT_OF_STOCK"
              ? "That item is no longer available in the requested quantity."
              : "The order could not be created.",
      },
    });
  }
}
