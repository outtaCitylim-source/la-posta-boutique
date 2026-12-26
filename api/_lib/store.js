// La Posta P0 — seed-backed in-memory store (staging/demo only).
//
// State lives in memory. Without DATABASE_URL (see api/_lib/db.ts) every
// deploy/instance starts from db/seed-approved.json and forgets writes on
// restart. NEVER production.
//
// Canonical facts (from db/seed-approved.json — never invented here):
// - Business 1: La Posta Boutique, 412 N Broadway St, Post, TX 79356,
//   (806) 495-2648. Tax 8.25%, delivery $8.95, free delivery at $150.
// - 11 products / 81 units. ONLY Turquoise Belt is priced ($98.90 / 9890c);
//   the other 10 have priceCents null until Dana names them.
// - Staff places: Dana Bird (owner, invited/unclaimed) + one test staff
//   place (unclaimed). NO PIN values exist anywhere in this codebase.
//   PINs are set only by Dana herself via POST /auth/staff/claim and are
//   hashed with node:crypto scrypt — never stored, returned, or logged.
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { SEED_APPROVED } from "./seed.js";
export const BUSINESS_ID = 1;
export const TAX_RATE_PCT = 8.25;
// The seed file is snake_case (price_cents, tax_rate_pct, hours_note).
// Map it explicitly to the API's camelCase shapes — never read a seed
// field by a name it does not have.
const SEED = SEED_APPROVED;
/** Fixed TCPA consent record. Wording version v1; Dana may replace the text. */
export const CONSENT_TEXT_V1 = "La Posta Boutique rewards: I agree to receive marketing messages about " +
    "rewards, sales, and new arrivals by text and/or email. Message/data rates " +
    "may apply. Reply STOP to opt out at any time.";
export const CONSENT_VERSION = "v1";
export const CONSENT_OPT_OUT = "Reply STOP to opt out";
/** The four verified looks. Product ids reference db/seed-approved.json only. */
export const LOOKS = [
    { id: "rodeo-night", name: "Rodeo Night", productIds: [2, 4, 8] },
    { id: "sunday-best", name: "Sunday Best", productIds: [9, 10, 6] },
    { id: "date-night", name: "Date Night", productIds: [3, 5, 11] },
    { id: "sparkle-and-shine", name: "Sparkle & Shine", productIds: [7, 8, 11] },
];
// ---------------------------------------------------------------------------
// PIN hashing (node:crypto scrypt). PINs are never stored, returned, or logged.
// ---------------------------------------------------------------------------
export function hashPin(pin) {
    const salt = randomBytes(16);
    const hash = scryptSync(pin, salt, 64);
    return `scrypt$v1$${salt.toString("hex")}$${hash.toString("hex")}`;
}
export function verifyPin(pin, stored) {
    const parts = stored.split("$");
    if (parts.length !== 4 || parts[0] !== "scrypt" || parts[1] !== "v1")
        return false;
    const salt = Buffer.from(parts[2], "hex");
    const expected = Buffer.from(parts[3], "hex");
    const actual = scryptSync(pin, salt, 64);
    return (actual.length === expected.length && timingSafeEqual(actual, expected));
}
export function hashClaimCode(code) {
    return createHash("sha256").update(code, "utf8").digest("hex");
}
export function newToken() {
    return randomBytes(32).toString("hex");
}
export function nowIso() {
    return new Date().toISOString();
}
function nextId(rows) {
    return rows.reduce((m, r) => Math.max(m, r.id), 0) + 1;
}
// ---------------------------------------------------------------------------
// MemoryStore — seed-backed, per-instance. Staging/demo only.
// ---------------------------------------------------------------------------
export class MemoryStore {
    mode = "memory";
    business;
    settings;
    launchAnswers;
    products = [];
    movements = [];
    staff = [];
    sessions = new Map();
    devices = [];
    sales = [];
    orders = [];
    signups = [];
    customers = [];
    auditEvents = [];
    tasks = [];
    faireOrders = [];
    holds = [];
    alerts = [];
    expenses = [];
    constructor(options = {}) {
        const b = SEED.business;
        this.business = {
            id: BUSINESS_ID,
            name: b.name,
            address: b.address,
            phone: b.phone,
            email: b.email,
            hours: b.hours,
            hoursNote: b.hours_note ?? null,
        };
        const s = SEED.settings;
        this.settings = {
            taxRatePct: s.tax_rate_pct,
            deliveryFeeCents: s.delivery_fee_cents,
            freeDeliveryAtCents: s.free_delivery_at_cents,
            loyaltyThresholdCents: s.loyalty_threshold_cents,
            loyaltyRewardCents: s.loyalty_reward_cents,
            loyaltyVipRewardCents: s.loyalty_vip_reward_cents,
        };
        // Launch Answers: all blank in production — Dana fills them. Never invent.
        this.launchAnswers = {
            holidayHours: null,
            shipping: null,
            returns: null,
            holds: null,
            privacyUrl: null,
            supportUrl: null,
            loyaltyWording: null,
            liveSlot: null,
        };
        for (const p of SEED.products) {
            this.products.push({
                id: p.id,
                businessId: BUSINESS_ID,
                name: p.name,
                category: p.category,
                description: null,
                sizes: [...p.sizes],
                priceCents: p.price_cents,
                hidden: false,
                imageKey: null,
                imageUrl: null,
                createdAt: nowIso(),
            });
            // Opening inventory movement — the ledger source of truth for stock.
            const seeded = p.stock_seeded;
            this.movements.push({
                id: nextId(this.movements),
                businessId: BUSINESS_ID,
                productId: p.id,
                kind: "opening",
                qtyDelta: seeded,
                reason: "Opening inventory (seed-approved)",
                refSaleId: null,
                refOrderId: null,
                createdBy: null,
                createdAt: nowIso(),
            });
        }
        // Staff places: Dana Bird (owner, invited/unclaimed) + one test staff
        // place (unclaimed). No PIN values anywhere.
        this.staff.push({
            id: 1,
            businessId: BUSINESS_ID,
            name: "Dana Bird",
            role: "owner",
            isActive: true,
            pinHash: null,
            claimCodeHash: options.claimCodes?.[1] ? hashClaimCode(options.claimCodes[1].code) : null,
            claimCodeExpiresAt: options.claimCodes?.[1] ? (options.claimCodes[1].expiresAt ?? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()) : null,
            lastLoginAt: null,
            createdAt: nowIso(),
        }, {
            id: 2,
            businessId: BUSINESS_ID,
            name: "Test Staff (staging only)",
            role: "staff",
            isActive: true,
            pinHash: null,
            claimCodeHash: options.claimCodes?.[2] ? hashClaimCode(options.claimCodes[2].code) : null,
            claimCodeExpiresAt: options.claimCodes?.[2] ? (options.claimCodes[2].expiresAt ?? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()) : null,
            lastLoginAt: null,
            createdAt: nowIso(),
        });
    }
    // -- business / settings -------------------------------------------------
    async getBusiness() {
        return { ...this.business };
    }
    async updateBusiness(patch) {
        const { id, ...rest } = patch;
        this.business = { ...this.business, ...rest, id: BUSINESS_ID };
        return { ...this.business };
    }
    async getSettings() {
        return { ...this.settings };
    }
    async updateSettings(patch) {
        this.settings = { ...this.settings, ...patch };
        return { ...this.settings };
    }
    async getLaunchAnswers() {
        return { ...this.launchAnswers };
    }
    async updateLaunchAnswers(patch) {
        this.launchAnswers = { ...this.launchAnswers, ...patch };
        return { ...this.launchAnswers };
    }
    // -- products / inventory -------------------------------------------------
    async listProducts() {
        return this.products.map((p) => ({ ...p, sizes: [...p.sizes] }));
    }
    async getProduct(id) {
        const p = this.products.find((x) => x.id === id);
        return p ? { ...p, sizes: [...p.sizes] } : null;
    }
    async saveProduct(input) {
        if (input.id != null) {
            const p = this.products.find((x) => x.id === input.id);
            if (!p)
                throw new Error("PRODUCT_NOT_FOUND");
            const { id, businessId, ...rest } = input;
            Object.assign(p, rest);
            if (rest.sizes)
                p.sizes = [...rest.sizes];
            return { ...p, sizes: [...p.sizes] };
        }
        const p = {
            id: nextId(this.products),
            businessId: BUSINESS_ID,
            name: input.name ?? "Unnamed product",
            category: input.category ?? "Uncategorized",
            description: input.description ?? null,
            sizes: input.sizes ? [...input.sizes] : [],
            // New products are unpriced until Dana names a price. Never invent one.
            priceCents: input.priceCents ?? null,
            hidden: input.hidden ?? false,
            imageKey: input.imageKey ?? null,
            imageUrl: input.imageUrl ?? null,
            createdAt: nowIso(),
        };
        this.products.push(p);
        return { ...p, sizes: [...p.sizes] };
    }
    async deleteProduct(id) {
        const i = this.products.findIndex((x) => x.id === id);
        if (i === -1)
            return false;
        this.products.splice(i, 1);
        return true;
    }
    async setProductPhoto(id, imageKey) {
        const p = this.products.find((x) => x.id === id);
        if (!p)
            return null;
        p.imageKey = imageKey;
        p.imageUrl = imageKey ? imageKey : null;
        return { ...p, sizes: [...p.sizes] };
    }
    async stockOf(productId) {
        return this.movements
            .filter((m) => m.productId === productId)
            .reduce((s, m) => s + m.qtyDelta, 0);
    }
    async listMovements(productId) {
        const rows = productId
            ? this.movements.filter((m) => m.productId === productId)
            : this.movements;
        return [...rows].reverse().map((m) => ({ ...m }));
    }
    async addMovement(m) {
        const row = {
            ...m,
            id: nextId(this.movements),
            businessId: BUSINESS_ID,
            createdAt: nowIso(),
        };
        this.movements.push(row);
        return { ...row };
    }
    // -- staff / sessions / devices -------------------------------------------
    async listStaff() {
        return this.staff.map((s) => ({ ...s }));
    }
    async getStaff(id) {
        const s = this.staff.find((x) => x.id === id);
        return s ? { ...s } : null;
    }
    async inviteStaff(name, role) {
        const s = {
            id: nextId(this.staff),
            businessId: BUSINESS_ID,
            name,
            role,
            isActive: true,
            pinHash: null,
            claimCodeHash: null,
            claimCodeExpiresAt: null,
            lastLoginAt: null,
            createdAt: nowIso(),
        };
        this.staff.push(s);
        return { ...s };
    }
    async setStaffActive(id, active) {
        const s = this.staff.find((x) => x.id === id);
        if (!s)
            return null;
        s.isActive = active;
        return { ...s };
    }
    async consumeStaffClaimCode(id, code) {
        const s = this.staff.find((x) => x.id === id);
        if (!s || s.claimCodeHash === null)
            return false;
        if (s.claimCodeExpiresAt && new Date(s.claimCodeExpiresAt).getTime() <= Date.now())
            return false;
        const actual = Buffer.from(hashClaimCode(code), "hex");
        const expected = Buffer.from(s.claimCodeHash, "hex");
        if (actual.length !== expected.length || !timingSafeEqual(actual, expected))
            return false;
        s.claimCodeHash = null;
        s.claimCodeExpiresAt = null;
        return true;
    }
    async claimStaff(id, pin) {
        const s = this.staff.find((x) => x.id === id);
        if (!s)
            return null;
        s.pinHash = hashPin(pin);
        return { ...s };
    }
    async setLastLogin(id) {
        const s = this.staff.find((x) => x.id === id);
        if (s)
            s.lastLoginAt = nowIso();
    }
    async createSession(staffId) {
        const session = {
            token: newToken(),
            staffId,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        };
        this.sessions.set(session.token, session);
        return { ...session };
    }
    async getSession(token) {
        const s = this.sessions.get(token);
        if (!s)
            return null;
        if (new Date(s.expiresAt).getTime() < Date.now()) {
            this.sessions.delete(token);
            return null;
        }
        return { ...s };
    }
    async revokeSession(token) {
        this.sessions.delete(token);
    }
    async listDevices() {
        return this.devices.map((d) => ({ ...d }));
    }
    async registerDevice(staffId, d) {
        const row = {
            id: nextId(this.devices),
            businessId: BUSINESS_ID,
            staffId,
            label: d.label ?? null,
            platform: d.platform ?? null,
            appVersion: d.appVersion ?? null,
            lastActivityAt: nowIso(),
            isActive: true,
        };
        this.devices.push(row);
        return { ...row };
    }
    // -- sales ------------------------------------------------------------------
    async findSaleByClientRef(clientRef) {
        const s = this.sales.find((x) => x.clientRef === clientRef);
        return s ? { ...s, items: s.items.map((i) => ({ ...i })) } : null;
    }
    async createSale(s) {
        const id = nextId(this.sales);
        const row = {
            ...s,
            id,
            businessId: BUSINESS_ID,
            receiptNumber: `LP-${String(id).padStart(4, "0")}`,
            items: s.items.map((i) => ({ ...i })),
            createdAt: nowIso(),
        };
        this.sales.push(row);
        return { ...row, items: row.items.map((i) => ({ ...i })) };
    }
    async getSale(id) {
        const s = this.sales.find((x) => x.id === id);
        return s ? { ...s, items: s.items.map((i) => ({ ...i })) } : null;
    }
    async listSales() {
        return [...this.sales].reverse().map((s) => ({ ...s, items: s.items.map((i) => ({ ...i })) }));
    }
    async updateSale(id, patch) {
        const s = this.sales.find((x) => x.id === id);
        if (!s)
            return null;
        Object.assign(s, patch);
        return { ...s, items: s.items.map((i) => ({ ...i })) };
    }
    // -- orders -----------------------------------------------------------------
    async findOrderByClientRef(clientRef) {
        const row = this.orders.find((o) => o.clientRef === clientRef);
        return row ? { ...row, items: row.items.map((i) => ({ ...i })) } : null;
    }
    async createOrder(o) {
        if (o.clientRef) {
            const existing = await this.findOrderByClientRef(o.clientRef);
            if (existing)
                return existing;
        }
        const row = {
            ...o,
            id: nextId(this.orders),
            businessId: BUSINESS_ID,
            items: o.items.map((i) => ({ ...i })),
            createdAt: nowIso(),
        };
        this.orders.push(row);
        return { ...row, items: row.items.map((i) => ({ ...i })) };
    }
    async getOrder(id) {
        const o = this.orders.find((x) => x.id === id);
        return o ? { ...o, items: o.items.map((i) => ({ ...i })) } : null;
    }
    async listOrders() {
        return [...this.orders].reverse().map((o) => ({ ...o, items: o.items.map((i) => ({ ...i })) }));
    }
    async updateOrder(id, patch) {
        const o = this.orders.find((x) => x.id === id);
        if (!o)
            return null;
        Object.assign(o, patch);
        return { ...o, items: o.items.map((i) => ({ ...i })) };
    }
    // -- signups / customers ------------------------------------------------------
    async createSignup(s) {
        const row = {
            ...s,
            id: nextId(this.signups),
            businessId: BUSINESS_ID,
            createdAt: nowIso(),
        };
        this.signups.push(row);
        return { ...row };
    }
    async listCustomers() {
        return this.customers.map((c) => ({ ...c }));
    }
    async getCustomer(id) {
        const c = this.customers.find((x) => x.id === id);
        return c ? { ...c } : null;
    }
    async findCustomerByPhone(phone) {
        const norm = phone.replace(/\D/g, "");
        const c = this.customers.find((x) => x.phone && x.phone.replace(/\D/g, "") === norm);
        return c ? { ...c } : null;
    }
    async saveCustomer(input) {
        if (input.id != null) {
            const c = this.customers.find((x) => x.id === input.id);
            if (!c)
                throw new Error("CUSTOMER_NOT_FOUND");
            const { id, businessId, ...rest } = input;
            Object.assign(c, rest);
            return { ...c };
        }
        const c = {
            id: nextId(this.customers),
            businessId: BUSINESS_ID,
            name: input.name ?? "Customer",
            phone: input.phone ?? null,
            email: input.email ?? null,
            isVip: input.isVip ?? false,
            loyaltyPointsCents: input.loyaltyPointsCents ?? 0,
            createdAt: nowIso(),
        };
        this.customers.push(c);
        return { ...c };
    }
    // -- audit --------------------------------------------------------------------
    async addAuditEvent(e) {
        const row = {
            ...e,
            id: nextId(this.auditEvents),
            businessId: BUSINESS_ID,
            createdAt: nowIso(),
        };
        this.auditEvents.push(row);
        return { ...row };
    }
    async listAuditEvents(limit = 100) {
        return [...this.auditEvents].reverse().slice(0, limit).map((e) => ({ ...e }));
    }
    // -- tasks / looks / faire / holds / alerts ------------------------------------
    async listTasks() {
        return this.tasks.map((t) => ({ ...t }));
    }
    async createTask(title) {
        const t = {
            id: nextId(this.tasks),
            businessId: BUSINESS_ID,
            title,
            done: false,
            createdAt: nowIso(),
            updatedAt: nowIso(),
        };
        this.tasks.push(t);
        return { ...t };
    }
    async updateTask(id, patch) {
        const t = this.tasks.find((x) => x.id === id);
        if (!t)
            return null;
        const { id: _id, businessId: _b, ...rest } = patch;
        Object.assign(t, rest, { updatedAt: nowIso() });
        return { ...t };
    }
    async deleteTask(id) {
        const i = this.tasks.findIndex((x) => x.id === id);
        if (i === -1)
            return false;
        this.tasks.splice(i, 1);
        return true;
    }
    async listLooks() {
        return LOOKS.map((l) => ({ ...l, productIds: [...l.productIds] }));
    }
    async listFaireOrders() {
        return [...this.faireOrders].reverse().map((f) => ({ ...f, items: f.items.map((i) => ({ ...i })) }));
    }
    async createFaireOrder(vendor, items) {
        const f = {
            id: nextId(this.faireOrders),
            businessId: BUSINESS_ID,
            vendor,
            status: "placed",
            items: items.map((i) => ({ ...i })),
            createdAt: nowIso(),
        };
        this.faireOrders.push(f);
        return { ...f, items: f.items.map((i) => ({ ...i })) };
    }
    async receiveFaireOrder(id, actorStaffId) {
        const f = this.faireOrders.find((x) => x.id === id);
        if (!f || f.status === "received")
            return f ?? null;
        f.status = "received";
        for (const item of f.items) {
            if (item.productId != null) {
                await this.addMovement({
                    productId: item.productId,
                    kind: "receiving",
                    qtyDelta: item.qty,
                    reason: `Faire order #${f.id} received (${f.vendor})`,
                    refSaleId: null,
                    refOrderId: null,
                    createdBy: actorStaffId,
                });
            }
        }
        return { ...f, items: f.items.map((i) => ({ ...i })) };
    }
    async listHolds() {
        return this.holds.map((h) => ({ ...h }));
    }
    async createHold(h) {
        const row = { ...h, id: nextId(this.holds), businessId: BUSINESS_ID, createdAt: nowIso() };
        this.holds.push(row);
        return { ...row };
    }
    async setHoldStatus(id, status) {
        const h = this.holds.find((x) => x.id === id);
        if (!h)
            return null;
        h.status = status;
        return { ...h };
    }
    async listAlerts() {
        return this.alerts.map((a) => ({ ...a }));
    }
    async createAlert(message, level) {
        const a = {
            id: nextId(this.alerts),
            businessId: BUSINESS_ID,
            message,
            level,
            createdAt: nowIso(),
        };
        this.alerts.push(a);
        return { ...a };
    }
    // -- expenses -------------------------------------------------------------------
    async listExpenses() {
        return [...this.expenses].reverse().map((e) => ({ ...e }));
    }
    async addExpense(e) {
        const row = { ...e, id: nextId(this.expenses), businessId: BUSINESS_ID, createdAt: nowIso() };
        this.expenses.push(row);
        return { ...row };
    }
    async deleteExpense(id) {
        const i = this.expenses.findIndex((x) => x.id === id);
        if (i === -1)
            return false;
        this.expenses.splice(i, 1);
        return true;
    }
}
/** Public staff shape — PIN hashes and tokens are never serialized. */
export function publicStaff(s) {
    return {
        id: s.id,
        name: s.name,
        role: s.role,
        isActive: s.isActive,
        hasPin: s.pinHash !== null,
        lastLoginAt: s.lastLoginAt,
        createdAt: s.createdAt,
    };
}
