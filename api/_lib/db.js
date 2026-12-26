// La Posta P0 — Postgres adapter (api/_lib/db.ts).
//
// If process.env.DATABASE_URL is set, the Vercel handler uses PostgresStore
// (pg Pool) against the tables in db/schema.sql. If it is not set, the app
// uses the in-memory seed store (api/_lib/store.ts) instead.
//
// STAGING/DEMO ONLY without a real Postgres: the memory store is
// per-instance and forgets writes on restart — never production.
//
// This file does NOT provision a database and does NOT set any env value.
// DATABASE_URL comes from the environment only (Vercel project settings or
// a local .env.local that is never committed). scripts/migrate.mjs applies
// db/schema.sql; this adapter additionally creates the small auxiliary
// tables the schema does not define (tasks, signups, faire orders, holds,
// alerts, expenses) with CREATE TABLE IF NOT EXISTS — it never edits
// db/schema.sql.
//
// Mapping notes (schema kinds are narrower than the API):
// - Movement kinds receiving/recount do not exist in the schema enum, so
//   they are stored as adjustment/correction. Reads return the stored kind.
// - Sale methods card_terminal/square/clover/la_posta_payments map to the
//   schema tender card_external; payment status stays truthful (recorded).
// - A register sale is stored as an orders row + a payments row + a
//   receipts row (receipt_text holds tendered/change/clientRef as JSON).
// - Staff sessions (Bearer tokens) stay in memory even in Postgres mode:
//   a restart signs everyone out. PINs are scrypt hashes in users.password_hash.
// - One product_variant per product (sku LP-<product id>); stock is the
//   inventory_movements ledger balance, exactly like the memory store.
import { BUSINESS_ID, LOOKS, hashClaimCode, hashPin, newToken, nowIso, } from "./store.js";
import { SEED_APPROVED } from "./seed.js";
const AUX_SCHEMA = `
CREATE TABLE IF NOT EXISTS tasks (
  id BIGSERIAL PRIMARY KEY, business_id BIGINT NOT NULL REFERENCES businesses(id),
  title TEXT NOT NULL, done BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS signups (
  id BIGSERIAL PRIMARY KEY, business_id BIGINT NOT NULL REFERENCES businesses(id),
  phone TEXT NOT NULL, email TEXT, reward_code TEXT NOT NULL, discount_pct INT NOT NULL,
  marketing_consent BOOLEAN NOT NULL, consent_text TEXT NOT NULL, consent_version TEXT NOT NULL,
  consent_channel TEXT NOT NULL, consent_at TIMESTAMPTZ NOT NULL, opt_out_method TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS faire_orders (
  id BIGSERIAL PRIMARY KEY, business_id BIGINT NOT NULL REFERENCES businesses(id),
  vendor TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'placed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS faire_order_items (
  id BIGSERIAL PRIMARY KEY, business_id BIGINT NOT NULL REFERENCES businesses(id),
  faire_order_id BIGINT NOT NULL REFERENCES faire_orders(id),
  product_id BIGINT, name TEXT NOT NULL, qty INT NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS holds (
  id BIGSERIAL PRIMARY KEY, business_id BIGINT NOT NULL REFERENCES businesses(id),
  customer_name TEXT, product_id BIGINT, qty INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active', created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS alerts (
  id BIGSERIAL PRIMARY KEY, business_id BIGINT NOT NULL REFERENCES businesses(id),
  message TEXT NOT NULL, level TEXT NOT NULL DEFAULT 'info',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS expenses (
  id BIGSERIAL PRIMARY KEY, business_id BIGINT NOT NULL REFERENCES businesses(id),
  description TEXT NOT NULL, amount_cents INT NOT NULL, category TEXT,
  date DATE NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
`;
const SETTING_KEYS = [
    "taxRatePct",
    "deliveryFeeCents",
    "freeDeliveryAtCents",
    "loyaltyThresholdCents",
    "loyaltyRewardCents",
    "loyaltyVipRewardCents",
];
const SETTING_DB_KEY = {
    taxRatePct: "tax_rate_pct",
    deliveryFeeCents: "delivery_fee_cents",
    freeDeliveryAtCents: "free_delivery_at_cents",
    loyaltyThresholdCents: "loyalty_threshold_cents",
    loyaltyRewardCents: "loyalty_reward_cents",
    loyaltyVipRewardCents: "loyalty_vip_reward_cents",
};
const LAUNCH_KEYS = [
    "holidayHours",
    "shipping",
    "returns",
    "holds",
    "privacyUrl",
    "supportUrl",
    "loyaltyWording",
    "liveSlot",
];
const LAUNCH_DB_KEY = {
    holidayHours: "launch.holiday_hours",
    shipping: "launch.shipping",
    returns: "launch.returns",
    holds: "launch.holds",
    privacyUrl: "launch.privacy_url",
    supportUrl: "launch.support_url",
    loyaltyWording: "launch.loyalty_wording",
    liveSlot: "launch.live_slot",
};
function toMovementKind(dbKind) {
    // adjustment/correction may have been written from receiving/recount;
    // the stored kind is what reads return (see mapping note above).
    return dbKind;
}
function toDbKind(kind) {
    if (kind === "receiving")
        return "adjustment";
    if (kind === "recount")
        return "correction";
    return kind;
}
function toDbTender(method) {
    if (method === "card_terminal" || method === "square" || method === "clover" || method === "la_posta_payments") {
        return "card_external";
    }
    return method; // cash | check | pay_in_store | gift_card
}
function saleMethodFromDb(tender, orderMethod) {
    if (tender === "card_external")
        return orderMethod ?? "card_terminal";
    return tender;
}
export class PostgresStore {
    mode = "postgres";
    pool;
    sessions = new Map();
    ready;
    constructor(pool) {
        this.pool = pool;
        this.ready = this.init();
    }
    async q(text, params = []) {
        await this.ready;
        const res = await this.pool.query(text, params);
        return res.rows;
    }
    /** Create aux tables and seed business 1 from db/seed-approved.json if empty. */
    async init() {
        await this.pool.query(AUX_SCHEMA);
        const existing = await this.pool.query("SELECT id FROM businesses WHERE id = $1", [BUSINESS_ID]);
        if (existing.rows.length > 0)
            return;
        const seed = SEED_APPROVED;
        await this.pool.query("INSERT INTO businesses (id, name, address, phone, email, hours_json) VALUES ($1,$2,$3,$4,$5,$6)", [BUSINESS_ID, seed.business.name, seed.business.address, seed.business.phone, seed.business.email, JSON.stringify({ hours: seed.business.hours, note: seed.business.hours_note })]);
        for (const [key, value] of Object.entries(seed.settings)) {
            if (key === "note")
                continue;
            await this.pool.query("INSERT INTO business_settings (business_id, key, value, version) VALUES ($1,$2,$3,1)", [BUSINESS_ID, key, String(value)]);
        }
        for (const role of ["owner", "staff", "consultant_admin"]) {
            await this.pool.query("INSERT INTO roles (business_id, name) VALUES ($1,$2)", [BUSINESS_ID, role]);
        }
        const roleRows = await this.pool.query("SELECT id, name FROM roles WHERE business_id = $1", [BUSINESS_ID]);
        const roleId = (name) => roleRows.rows.find((r) => r.name === name)?.id;
        // Staff places: Dana Bird (owner, unclaimed) + test staff (unclaimed). No PINs.
        await this.pool.query("INSERT INTO users (business_id, role_id, kind, email, phone, is_active) VALUES ($1,$2,'staff',NULL,NULL,true)", [BUSINESS_ID, roleId("owner")]);
        await this.pool.query("INSERT INTO users (business_id, role_id, kind, email, phone, is_active) VALUES ($1,$2,'staff',NULL,NULL,true)", [BUSINESS_ID, roleId("staff")]);
        // Staff display names live in an aux-free way: users has no name column,
        // so names are kept in business_settings under staff.<id>.name. The two
        // seeded users are ids 1 (Dana Bird) and 2 (Test Staff) by insert order.
        const staffNames = await this.pool.query("SELECT id FROM users WHERE business_id=$1 AND kind='staff' ORDER BY id", [BUSINESS_ID]);
        const [danaId, testId] = staffNames.rows.map((r) => r.id);
        await this.pool.query("INSERT INTO business_settings (business_id,key,value,version) VALUES ($1,$2,$3,1)", [BUSINESS_ID, `staff.${danaId}.name`, "Dana Bird"]);
        await this.pool.query("INSERT INTO business_settings (business_id,key,value,version) VALUES ($1,$2,$3,1)", [BUSINESS_ID, `staff.${testId}.name`, "Test Staff (staging only)"]);
        for (const p of seed.products) {
            const prod = await this.pool.query("INSERT INTO products (business_id, name, category, description, hidden) VALUES ($1,$2,$3,NULL,false) RETURNING id", [BUSINESS_ID, p.name, p.category]);
            const productId = prod.rows[0].id;
            const variant = await this.pool.query("INSERT INTO product_variants (business_id, product_id, sku, size, price_cents, cost_cents) VALUES ($1,$2,$3,NULL,$4,NULL) RETURNING id", [BUSINESS_ID, productId, `LP-${p.id}`, p.price_cents]);
            const variantId = variant.rows[0].id;
            await this.pool.query("INSERT INTO inventory_movements (business_id, variant_id, kind, qty_delta, reason) VALUES ($1,$2,'opening',$3,'Opening inventory (seed-approved)')", [BUSINESS_ID, variantId, p.stock_seeded]);
            // Sizes are not a schema column; keep them in business_settings.
            await this.pool.query("INSERT INTO business_settings (business_id,key,value,version) VALUES ($1,$2,$3,1)", [
                BUSINESS_ID,
                `product.${productId}.sizes`,
                JSON.stringify(p.sizes),
            ]);
        }
    }
    // -- settings helpers ------------------------------------------------------
    async getSetting(key) {
        const rows = await this.q("SELECT value FROM business_settings WHERE business_id=$1 AND key=$2 ORDER BY version DESC LIMIT 1", [BUSINESS_ID, key]);
        return rows.length ? rows[0].value : null;
    }
    async setSetting(key, value) {
        const rows = await this.q("SELECT MAX(version) AS v FROM business_settings WHERE business_id=$1 AND key=$2", [BUSINESS_ID, key]);
        const version = (rows[0]?.v ?? 0) + 1;
        await this.q("INSERT INTO business_settings (business_id,key,value,version) VALUES ($1,$2,$3,$4)", [BUSINESS_ID, key, value, version]);
    }
    async staffName(userId) {
        return (await this.getSetting(`staff.${userId}.name`)) ?? `Staff #${userId}`;
    }
    async staffRow(id) {
        const rows = await this.q(`SELECT u.id, u.role_id, u.password_hash, u.claim_code_hash, u.claim_code_expires_at,
              u.is_active, u.last_login_at, u.created_at, r.name AS role_name
       FROM users u LEFT JOIN roles r ON r.id = u.role_id
       WHERE u.business_id=$1 AND u.kind='staff' AND u.id=$2`, [BUSINESS_ID, id]);
        if (!rows.length)
            return null;
        const r = rows[0];
        const roleName = r.role_name;
        return {
            id: r.id,
            businessId: BUSINESS_ID,
            name: await this.staffName(r.id),
            role: (roleName === "consultant_admin" ? "consultant" : roleName),
            isActive: r.is_active,
            pinHash: r.password_hash ?? null,
            claimCodeHash: r.claim_code_hash ?? null,
            claimCodeExpiresAt: r.claim_code_expires_at ? new Date(r.claim_code_expires_at).toISOString() : null,
            lastLoginAt: r.last_login_at ? new Date(r.last_login_at).toISOString() : null,
            createdAt: new Date(r.created_at).toISOString(),
        };
    }
    async variantIdFor(productId) {
        const rows = await this.q("SELECT id FROM product_variants WHERE business_id=$1 AND product_id=$2 ORDER BY id LIMIT 1", [BUSINESS_ID, productId]);
        return rows.length ? rows[0].id : null;
    }
    async productRow(id) {
        const rows = await this.q(`SELECT p.id, p.name, p.category, p.description, p.hidden, p.created_at,
              v.price_cents
       FROM products p LEFT JOIN product_variants v ON v.product_id = p.id AND v.business_id = $1
       WHERE p.business_id=$1 AND p.id=$2 ORDER BY v.id LIMIT 1`, [BUSINESS_ID, id]);
        if (!rows.length)
            return null;
        const r = rows[0];
        const sizesRaw = await this.getSetting(`product.${id}.sizes`);
        return {
            id: r.id,
            businessId: BUSINESS_ID,
            name: r.name,
            category: r.category,
            description: r.description ?? null,
            sizes: sizesRaw ? JSON.parse(sizesRaw) : [],
            priceCents: r.price_cents ?? null,
            hidden: r.hidden,
            imageKey: null,
            imageUrl: null,
            createdAt: new Date(r.created_at).toISOString(),
        };
    }
    // -- business / settings -----------------------------------------------------
    async getBusiness() {
        const rows = await this.q("SELECT name, address, phone, email, hours_json FROM businesses WHERE id=$1", [BUSINESS_ID]);
        const r = rows[0];
        const hoursJson = (r.hours_json ?? {});
        return {
            id: BUSINESS_ID,
            name: r.name,
            address: r.address ?? "",
            phone: r.phone ?? "",
            email: r.email ?? "",
            hours: hoursJson.hours ?? "",
            hoursNote: hoursJson.note ?? null,
        };
    }
    async updateBusiness(patch) {
        const cur = await this.getBusiness();
        const next = { ...cur, ...patch, id: BUSINESS_ID };
        await this.q("UPDATE businesses SET name=$1, address=$2, phone=$3, email=$4, hours_json=$5 WHERE id=$6", [
            next.name,
            next.address,
            next.phone,
            next.email,
            JSON.stringify({ hours: next.hours, note: next.hoursNote }),
            BUSINESS_ID,
        ]);
        return next;
    }
    async getSettings() {
        const out = {};
        for (const k of SETTING_KEYS) {
            const raw = await this.getSetting(SETTING_DB_KEY[k]);
            out[k] = raw == null ? defaultSettings()[k] : Number(raw);
        }
        return out;
    }
    async updateSettings(patch) {
        for (const [k, v] of Object.entries(patch)) {
            if (v == null)
                continue;
            await this.setSetting(SETTING_DB_KEY[k], String(v));
        }
        return this.getSettings();
    }
    async getLaunchAnswers() {
        const out = {};
        for (const k of LAUNCH_KEYS) {
            out[k] = await this.getSetting(LAUNCH_DB_KEY[k]);
        }
        return out;
    }
    async updateLaunchAnswers(patch) {
        for (const [k, v] of Object.entries(patch)) {
            if (v == null)
                continue;
            await this.setSetting(LAUNCH_DB_KEY[k], v);
        }
        return this.getLaunchAnswers();
    }
    // -- products / inventory ------------------------------------------------------
    async listProducts() {
        const rows = await this.q("SELECT id FROM products WHERE business_id=$1 ORDER BY id", [BUSINESS_ID]);
        const out = [];
        for (const r of rows) {
            const p = await this.productRow(r.id);
            if (p) {
                // Photo: media_assets kind 'approved' holds the image key (url field).
                const media = await this.q("SELECT url FROM media_assets WHERE business_id=$1 AND variant_id IN (SELECT id FROM product_variants WHERE product_id=$2) AND kind='approved' ORDER BY id DESC LIMIT 1", [BUSINESS_ID, p.id]);
                if (media.length) {
                    p.imageKey = media[0].url;
                    p.imageUrl = media[0].url;
                }
                out.push(p);
            }
        }
        return out;
    }
    async getProduct(id) {
        const p = await this.productRow(id);
        if (!p)
            return null;
        const media = await this.q("SELECT url FROM media_assets WHERE business_id=$1 AND variant_id IN (SELECT id FROM product_variants WHERE product_id=$2) AND kind='approved' ORDER BY id DESC LIMIT 1", [BUSINESS_ID, id]);
        if (media.length) {
            p.imageKey = media[0].url;
            p.imageUrl = media[0].url;
        }
        return p;
    }
    async saveProduct(input) {
        if (input.id != null) {
            const existing = await this.productRow(input.id);
            if (!existing)
                throw new Error("PRODUCT_NOT_FOUND");
            await this.q("UPDATE products SET name=$1, category=$2, description=$3, hidden=$4 WHERE business_id=$5 AND id=$6", [
                input.name ?? existing.name,
                input.category ?? existing.category,
                input.description ?? existing.description,
                input.hidden ?? existing.hidden,
                BUSINESS_ID,
                input.id,
            ]);
            if (input.priceCents !== undefined) {
                const vid = await this.variantIdFor(input.id);
                if (vid)
                    await this.q("UPDATE product_variants SET price_cents=$1 WHERE id=$2", [input.priceCents, vid]);
            }
            if (input.sizes)
                await this.setSetting(`product.${input.id}.sizes`, JSON.stringify(input.sizes));
            return (await this.productRow(input.id));
        }
        const rows = await this.q("INSERT INTO products (business_id, name, category, description, hidden) VALUES ($1,$2,$3,$4,$5) RETURNING id", [BUSINESS_ID, input.name ?? "Unnamed product", input.category ?? "Uncategorized", input.description ?? null, input.hidden ?? false]);
        const id = rows[0].id;
        await this.q("INSERT INTO product_variants (business_id, product_id, sku, size, price_cents, cost_cents) VALUES ($1,$2,$3,NULL,$4,NULL)", [
            BUSINESS_ID,
            id,
            `LP-${id}`,
            input.priceCents ?? null,
        ]);
        if (input.sizes)
            await this.setSetting(`product.${id}.sizes`, JSON.stringify(input.sizes));
        return (await this.productRow(id));
    }
    async deleteProduct(id) {
        const rows = await this.q("DELETE FROM products WHERE business_id=$1 AND id=$2 RETURNING id", [BUSINESS_ID, id]);
        return rows.length > 0;
    }
    async setProductPhoto(id, imageKey) {
        const vid = await this.variantIdFor(id);
        if (!vid)
            return null;
        if (imageKey === null) {
            await this.q("DELETE FROM media_assets WHERE business_id=$1 AND variant_id=$2 AND kind='approved'", [BUSINESS_ID, vid]);
        }
        else {
            await this.q("INSERT INTO media_assets (business_id, variant_id, kind, url) VALUES ($1,$2,'approved',$3)", [BUSINESS_ID, vid, imageKey]);
        }
        return this.productRow(id);
    }
    async stockOf(productId) {
        const rows = await this.q("SELECT COALESCE(SUM(m.qty_delta),0) AS total FROM inventory_movements m JOIN product_variants v ON v.id=m.variant_id WHERE m.business_id=$1 AND v.product_id=$2", [BUSINESS_ID, productId]);
        return Number(rows[0].total);
    }
    async listMovements(productId) {
        const rows = productId
            ? await this.q(`SELECT m.id, m.kind, m.qty_delta, m.reason, m.created_by, m.created_at, v.product_id
           FROM inventory_movements m JOIN product_variants v ON v.id=m.variant_id
           WHERE m.business_id=$1 AND v.product_id=$2 ORDER BY m.id DESC`, [BUSINESS_ID, productId])
            : await this.q(`SELECT m.id, m.kind, m.qty_delta, m.reason, m.created_by, m.created_at, v.product_id
           FROM inventory_movements m JOIN product_variants v ON v.id=m.variant_id
           WHERE m.business_id=$1 ORDER BY m.id DESC`, [BUSINESS_ID]);
        return rows.map((r) => ({
            id: r.id,
            businessId: BUSINESS_ID,
            productId: r.product_id,
            kind: toMovementKind(r.kind),
            qtyDelta: r.qty_delta,
            reason: r.reason ?? null,
            refSaleId: null,
            refOrderId: null,
            createdBy: r.created_by ?? null,
            createdAt: new Date(r.created_at).toISOString(),
        }));
    }
    async addMovement(m) {
        const vid = await this.variantIdFor(m.productId);
        if (!vid)
            throw new Error("PRODUCT_NOT_FOUND");
        const rows = await this.q("INSERT INTO inventory_movements (business_id, variant_id, kind, qty_delta, reason, created_by) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, created_at", [BUSINESS_ID, vid, toDbKind(m.kind), m.qtyDelta, m.reason, m.createdBy]);
        return {
            ...m,
            id: rows[0].id,
            businessId: BUSINESS_ID,
            createdAt: new Date(rows[0].created_at).toISOString(),
        };
    }
    // -- staff / sessions / devices ---------------------------------------------------
    async listStaff() {
        const rows = await this.q("SELECT id FROM users WHERE business_id=$1 AND kind='staff' ORDER BY id", [BUSINESS_ID]);
        const out = [];
        for (const r of rows) {
            const s = await this.staffRow(r.id);
            if (s)
                out.push(s);
        }
        return out;
    }
    async getStaff(id) {
        return this.staffRow(id);
    }
    async inviteStaff(name, role) {
        const dbRole = role === "consultant" ? "consultant_admin" : role;
        const roleRows = await this.q("SELECT id FROM roles WHERE business_id=$1 AND name=$2", [BUSINESS_ID, dbRole]);
        const rows = await this.q("INSERT INTO users (business_id, role_id, kind, email, phone, is_active) VALUES ($1,$2,'staff',NULL,NULL,true) RETURNING id", [BUSINESS_ID, roleRows[0].id]);
        const id = rows[0].id;
        await this.setSetting(`staff.${id}.name`, name);
        return (await this.staffRow(id));
    }
    async setStaffActive(id, active) {
        await this.q("UPDATE users SET is_active=$1 WHERE business_id=$2 AND id=$3", [active, BUSINESS_ID, id]);
        return this.staffRow(id);
    }
    async consumeStaffClaimCode(id, code) {
        const rows = await this.q(`UPDATE users
          SET claim_code_hash=NULL, claim_code_used_at=now()
        WHERE business_id=$1 AND id=$2 AND kind='staff'
          AND password_hash IS NULL
          AND claim_code_hash=$3
          AND claim_code_expires_at > now()
          AND claim_code_used_at IS NULL
        RETURNING id`, [BUSINESS_ID, id, hashClaimCode(code)]);
        return rows.length === 1;
    }
    async claimStaff(id, pin) {
        await this.q("UPDATE users SET password_hash=$1 WHERE business_id=$2 AND id=$3", [hashPin(pin), BUSINESS_ID, id]);
        return this.staffRow(id);
    }
    async setLastLogin(id) {
        await this.q("UPDATE users SET last_login_at=now() WHERE business_id=$1 AND id=$2", [BUSINESS_ID, id]);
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
        const rows = await this.q("SELECT id, user_id, label, platform, app_version, last_activity_at, is_active FROM device_registrations WHERE business_id=$1 ORDER BY id DESC", [BUSINESS_ID]);
        return rows.map((r) => ({
            id: r.id,
            businessId: BUSINESS_ID,
            staffId: r.user_id ?? null,
            label: r.label ?? null,
            platform: r.platform ?? null,
            appVersion: r.app_version ?? null,
            lastActivityAt: r.last_activity_at ? new Date(r.last_activity_at).toISOString() : nowIso(),
            isActive: r.is_active,
        }));
    }
    async registerDevice(staffId, d) {
        const rows = await this.q("INSERT INTO device_registrations (business_id, user_id, label, platform, app_version, last_activity_at) VALUES ($1,$2,$3,$4,$5,now()) RETURNING id, last_activity_at", [BUSINESS_ID, staffId, d.label ?? null, d.platform ?? null, d.appVersion ?? null]);
        return {
            id: rows[0].id,
            businessId: BUSINESS_ID,
            staffId,
            label: d.label ?? null,
            platform: d.platform ?? null,
            appVersion: d.appVersion ?? null,
            lastActivityAt: new Date(rows[0].last_activity_at).toISOString(),
            isActive: true,
        };
    }
    // -- sales (orders + payments + receipts) --------------------------------------------
    async saleFromOrder(orderId) {
        const orders = await this.q("SELECT id, customer_id, subtotal_cents, discount_cents, tax_cents, total_cents, created_at FROM orders WHERE business_id=$1 AND id=$2", [BUSINESS_ID, orderId]);
        if (!orders.length)
            return null;
        const o = orders[0];
        const pays = await this.q("SELECT tender, status, amount_cents, check_number FROM payments WHERE business_id=$1 AND order_id=$2 ORDER BY id LIMIT 1", [BUSINESS_ID, orderId]);
        const p = pays[0];
        const items = await this.q("SELECT variant_id, product_name, size, qty, price_cents FROM order_items WHERE business_id=$1 AND order_id=$2 ORDER BY id", [BUSINESS_ID, orderId]);
        const receipts = await this.q("SELECT receipt_text FROM receipts WHERE business_id=$1 AND order_id=$2 ORDER BY id DESC LIMIT 1", [BUSINESS_ID, orderId]);
        let extra = {};
        try {
            extra = receipts.length ? JSON.parse(receipts[0].receipt_text) : {};
        }
        catch {
            extra = {};
        }
        const refunds = await this.q("SELECT COALESCE(SUM(amount_cents),0) AS total FROM refunds WHERE business_id=$1 AND payment_id IN (SELECT id FROM payments WHERE order_id=$2)", [BUSINESS_ID, orderId]);
        const refundedCents = Number(refunds[0].total);
        const itemList = await Promise.all(items.map(async (it) => {
            let productId = null;
            if (it.variant_id != null) {
                const v = await this.q("SELECT product_id FROM product_variants WHERE id=$1", [it.variant_id]);
                productId = v.length ? v[0].product_id : null;
            }
            return {
                productId,
                productName: it.product_name,
                size: it.size ?? null,
                qty: it.qty,
                priceCents: it.price_cents,
            };
        }));
        const status = p?.status ?? "recorded";
        return {
            id: o.id,
            businessId: BUSINESS_ID,
            receiptNumber: `LP-${String(o.id).padStart(4, "0")}`,
            clientRef: extra.clientRef ?? null,
            method: saleMethodFromDb(p?.tender ?? "cash", extra.method ?? null),
            paymentStatus: status,
            subtotalCents: o.subtotal_cents,
            discountCents: o.discount_cents,
            taxCents: o.tax_cents,
            totalCents: o.total_cents,
            tenderedCents: extra.tenderedCents ?? null,
            changeCents: extra.changeCents ?? null,
            checkNumber: p?.check_number ?? null,
            customerId: o.customer_id ?? null,
            customerName: null,
            signupId: null,
            items: itemList,
            status: status === "voided" ? "voided" : refundedCents >= o.total_cents && refundedCents > 0 ? "refunded" : "completed",
            refundedCents,
            createdBy: null,
            createdAt: new Date(o.created_at).toISOString(),
        };
    }
    async findSaleByClientRef(clientRef) {
        const rows = await this.q("SELECT order_id FROM receipts WHERE business_id=$1 AND receipt_text LIKE $2 ORDER BY id DESC LIMIT 1", [BUSINESS_ID, `%"clientRef":"${clientRef.replace(/"/g, "")}"%`]);
        if (!rows.length)
            return null;
        return this.saleFromOrder(rows[0].order_id);
    }
    async createSale(s) {
        const orderRows = await this.q(`INSERT INTO orders (business_id, customer_id, status, fulfillment, subtotal_cents, discount_cents, tax_cents, total_cents, idempotency_key)
       VALUES ($1,$2,'completed','pickup',$3,$4,$5,$6,$7) RETURNING id, created_at`, [BUSINESS_ID, s.customerId, s.subtotalCents, s.discountCents, s.taxCents, s.totalCents, s.clientRef ?? `sale-${Date.now()}-${Math.floor(Math.random() * 1e6)}`]);
        const orderId = orderRows[0].id;
        for (const it of s.items) {
            const vid = it.productId == null ? null : await this.variantIdFor(it.productId);
            await this.q("INSERT INTO order_items (business_id, order_id, variant_id, product_name, size, qty, price_cents, tax_rate) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)", [BUSINESS_ID, orderId, vid, it.productName, it.size, it.qty, it.priceCents, 0.0825]);
        }
        await this.q("INSERT INTO payments (business_id, order_id, tender, status, amount_cents, check_number, idempotency_key) VALUES ($1,$2,$3,$4,$5,$6,$7)", [BUSINESS_ID, orderId, toDbTender(s.method), s.paymentStatus, s.totalCents, s.checkNumber, s.clientRef ?? `pay-${orderId}`]);
        await this.q("INSERT INTO receipts (business_id, order_id, receipt_text) VALUES ($1,$2,$3)", [
            BUSINESS_ID,
            orderId,
            JSON.stringify({ tenderedCents: s.tenderedCents, changeCents: s.changeCents, clientRef: s.clientRef, method: s.method }),
        ]);
        return (await this.saleFromOrder(orderId));
    }
    async getSale(id) {
        return this.saleFromOrder(id);
    }
    async listSales() {
        const rows = await this.q("SELECT id FROM orders WHERE business_id=$1 AND status='completed' ORDER BY id DESC", [BUSINESS_ID]);
        const out = [];
        for (const r of rows) {
            const s = await this.saleFromOrder(r.id);
            if (s)
                out.push(s);
        }
        return out;
    }
    async updateSale(id, patch) {
        if (patch.paymentStatus) {
            await this.q("UPDATE payments SET status=$1 WHERE business_id=$2 AND order_id=$3", [patch.paymentStatus, BUSINESS_ID, id]);
        }
        if (patch.refundedCents != null) {
            const pays = await this.q("SELECT id FROM payments WHERE business_id=$1 AND order_id=$2 ORDER BY id LIMIT 1", [BUSINESS_ID, id]);
            if (pays.length) {
                const existing = await this.q("SELECT COALESCE(SUM(amount_cents),0) AS total FROM refunds WHERE business_id=$1 AND payment_id=$2", [BUSINESS_ID, pays[0].id]);
                const delta = patch.refundedCents - Number(existing[0].total);
                if (delta > 0) {
                    await this.q("INSERT INTO refunds (business_id, payment_id, amount_cents, reason) VALUES ($1,$2,$3,$4)", [BUSINESS_ID, pays[0].id, delta, "Refund"]);
                }
            }
        }
        return this.saleFromOrder(id);
    }
    // -- orders (reserve / pay-in-store) ---------------------------------------------------
    async orderFromRow(id) {
        const rows = await this.q("SELECT o.id, o.customer_id, c.name AS customer_name, c.phone AS customer_phone, o.status, o.fulfillment, o.subtotal_cents, o.discount_cents, o.tax_cents, o.total_cents, o.idempotency_key, o.created_at FROM orders o LEFT JOIN customers c ON c.business_id=o.business_id AND c.id=o.customer_id WHERE o.business_id=$1 AND o.id=$2", [BUSINESS_ID, id]);
        if (!rows.length)
            return null;
        const o = rows[0];
        const pays = await this.q("SELECT tender, status FROM payments WHERE business_id=$1 AND order_id=$2 ORDER BY id LIMIT 1", [BUSINESS_ID, id]);
        const items = await this.q("SELECT variant_id, product_name, size, qty, price_cents FROM order_items WHERE business_id=$1 AND order_id=$2 ORDER BY id", [BUSINESS_ID, id]);
        const receipts = await this.q("SELECT receipt_text FROM receipts WHERE business_id=$1 AND order_id=$2 ORDER BY id DESC LIMIT 1", [BUSINESS_ID, id]);
        let extra = {};
        try {
            extra = receipts.length ? JSON.parse(receipts[0].receipt_text) : {};
        }
        catch {
            extra = {};
        }
        const itemList = await Promise.all(items.map(async (it) => {
            let productId = null;
            if (it.variant_id != null) {
                const v = await this.q("SELECT product_id FROM product_variants WHERE id=$1", [it.variant_id]);
                productId = v.length ? v[0].product_id : null;
            }
            return {
                productId,
                productName: it.product_name,
                size: it.size ?? null,
                qty: it.qty,
                priceCents: it.price_cents,
            };
        }));
        return {
            id: o.id,
            businessId: BUSINESS_ID,
            clientRef: o.idempotency_key ?? null,
            customerId: o.customer_id ?? null,
            customerName: o.customer_name ?? null,
            customerPhone: o.customer_phone ?? null,
            status: o.status,
            fulfillment: o.fulfillment ?? "pickup",
            method: extra.method ? extra.method : pays.length ? saleMethodFromDb(pays[0].tender, null) : null,
            paymentStatus: pays.length ? pays[0].status : "pending",
            subtotalCents: o.subtotal_cents,
            discountCents: o.discount_cents,
            taxCents: o.tax_cents,
            totalCents: o.total_cents,
            items: itemList,
            createdAt: new Date(o.created_at).toISOString(),
        };
    }
    async findOrderByClientRef(clientRef) {
        const rows = await this.q("SELECT id FROM orders WHERE business_id=$1 AND idempotency_key=$2 LIMIT 1", [BUSINESS_ID, clientRef]);
        return rows.length ? this.orderFromRow(rows[0].id) : null;
    }
    async createOrder(o) {
        const clientRef = o.clientRef ?? `order-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
        const rows = await this.q(`INSERT INTO orders (business_id, customer_id, status, fulfillment, subtotal_cents, discount_cents, tax_cents, total_cents, idempotency_key)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (business_id,idempotency_key) DO NOTHING RETURNING id`, [BUSINESS_ID, o.customerId, o.status, o.fulfillment, o.subtotalCents, o.discountCents, o.taxCents, o.totalCents, clientRef]);
        if (!rows.length) {
            const existing = await this.findOrderByClientRef(clientRef);
            if (existing)
                return existing;
            throw new Error("ORDER_IDEMPOTENCY_CONFLICT");
        }
        const id = rows[0].id;
        for (const it of o.items) {
            const vid = it.productId == null ? null : await this.variantIdFor(it.productId);
            await this.q("INSERT INTO order_items (business_id, order_id, variant_id, product_name, size, qty, price_cents, tax_rate) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)", [BUSINESS_ID, id, vid, it.productName, it.size, it.qty, it.priceCents, 0.0825]);
        }
        await this.q("INSERT INTO payments (business_id, order_id, tender, status, amount_cents, idempotency_key) VALUES ($1,$2,'pay_in_store','pending',$3,$4)", [BUSINESS_ID, id, o.totalCents, `pay-${id}`]);
        await this.q("INSERT INTO receipts (business_id, order_id, receipt_text) VALUES ($1,$2,$3)", [BUSINESS_ID, id, JSON.stringify({ method: o.method })]);
        return (await this.orderFromRow(id));
    }
    async getOrder(id) {
        return this.orderFromRow(id);
    }
    async listOrders() {
        const rows = await this.q("SELECT id FROM orders WHERE business_id=$1 AND status <> 'completed' ORDER BY id DESC", [BUSINESS_ID]);
        const out = [];
        for (const r of rows) {
            const o = await this.orderFromRow(r.id);
            if (o)
                out.push(o);
        }
        return out;
    }
    async updateOrder(id, patch) {
        if (patch.status) {
            await this.q("UPDATE orders SET status=$1 WHERE business_id=$2 AND id=$3", [patch.status, BUSINESS_ID, id]);
        }
        if (patch.paymentStatus || patch.method) {
            const cur = await this.orderFromRow(id);
            await this.q("UPDATE payments SET status=$1, tender=$2 WHERE business_id=$3 AND order_id=$4", [
                patch.paymentStatus ?? cur?.paymentStatus ?? "pending",
                patch.method ? toDbTender(patch.method) : "pay_in_store",
                BUSINESS_ID,
                id,
            ]);
            if (patch.method) {
                await this.q("UPDATE receipts SET receipt_text=$1 WHERE business_id=$2 AND order_id=$3", [JSON.stringify({ method: patch.method }), BUSINESS_ID, id]);
            }
        }
        return this.orderFromRow(id);
    }
    // -- signups / customers ------------------------------------------------------------------
    async createSignup(s) {
        const rows = await this.q(`INSERT INTO signups (business_id, phone, email, reward_code, discount_pct, marketing_consent, consent_text, consent_version, consent_channel, consent_at, opt_out_method)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id, created_at`, [BUSINESS_ID, s.phone, s.email, s.rewardCode, s.discountPct, s.marketingConsent, s.consentText, s.consentVersion, s.consentChannel, s.consentAt, s.optOutMethod]);
        return { ...s, id: rows[0].id, businessId: BUSINESS_ID, createdAt: new Date(rows[0].created_at).toISOString() };
    }
    async listCustomers() {
        const rows = await this.q("SELECT id, name, phone, email, is_vip, created_at FROM customers WHERE business_id=$1 ORDER BY id", [BUSINESS_ID]);
        const out = [];
        for (const r of rows) {
            const pts = await this.q("SELECT points_cents FROM loyalty_accounts WHERE business_id=$1 AND customer_id=$2", [BUSINESS_ID, r.id]);
            out.push({
                id: r.id,
                businessId: BUSINESS_ID,
                name: r.name,
                phone: r.phone ?? null,
                email: r.email ?? null,
                isVip: r.is_vip,
                loyaltyPointsCents: pts.length ? pts[0].points_cents : 0,
                createdAt: new Date(r.created_at).toISOString(),
            });
        }
        return out;
    }
    async getCustomer(id) {
        const list = await this.listCustomers();
        return list.find((c) => c.id === id) ?? null;
    }
    async findCustomerByPhone(phone) {
        const norm = phone.replace(/\D/g, "");
        const list = await this.listCustomers();
        return list.find((c) => c.phone && c.phone.replace(/\D/g, "") === norm) ?? null;
    }
    async saveCustomer(input) {
        if (input.id != null) {
            const existing = await this.getCustomer(input.id);
            if (!existing)
                throw new Error("CUSTOMER_NOT_FOUND");
            await this.q("UPDATE customers SET name=$1, phone=$2, email=$3, is_vip=$4 WHERE business_id=$5 AND id=$6", [
                input.name ?? existing.name,
                input.phone ?? existing.phone,
                input.email ?? existing.email,
                input.isVip ?? existing.isVip,
                BUSINESS_ID,
                input.id,
            ]);
            if (input.loyaltyPointsCents !== undefined) {
                await this.q(`INSERT INTO loyalty_accounts (business_id, customer_id, points_cents) VALUES ($1,$2,$3)
           ON CONFLICT (business_id, customer_id) DO UPDATE SET points_cents=$3`, [BUSINESS_ID, input.id, input.loyaltyPointsCents]);
            }
            return (await this.getCustomer(input.id));
        }
        const rows = await this.q("INSERT INTO customers (business_id, name, phone, email, is_vip) VALUES ($1,$2,$3,$4,$5) RETURNING id", [
            BUSINESS_ID,
            input.name ?? "Customer",
            input.phone ?? null,
            input.email ?? null,
            input.isVip ?? false,
        ]);
        return (await this.getCustomer(rows[0].id));
    }
    // -- audit -------------------------------------------------------------------------------------
    async addAuditEvent(e) {
        const rows = await this.q("INSERT INTO audit_events (business_id, actor_user_id, action, detail) VALUES ($1,$2,$3,$4) RETURNING id, created_at", [BUSINESS_ID, e.actorStaffId, e.action, JSON.stringify(e.detail)]);
        return { ...e, id: rows[0].id, businessId: BUSINESS_ID, createdAt: new Date(rows[0].created_at).toISOString() };
    }
    async listAuditEvents(limit = 100) {
        const rows = await this.q("SELECT id, actor_user_id, action, detail, created_at FROM audit_events WHERE business_id=$1 ORDER BY id DESC LIMIT $2", [BUSINESS_ID, limit]);
        const out = [];
        for (const r of rows) {
            out.push({
                id: r.id,
                businessId: BUSINESS_ID,
                actorStaffId: r.actor_user_id ?? null,
                actorName: r.actor_user_id ? await this.staffName(r.actor_user_id) : null,
                action: r.action,
                detail: (r.detail ?? {}),
                createdAt: new Date(r.created_at).toISOString(),
            });
        }
        return out;
    }
    // -- tasks / looks / faire / holds / alerts -------------------------------------------------------
    async listTasks() {
        const rows = await this.q("SELECT id, title, done, created_at, updated_at FROM tasks WHERE business_id=$1 ORDER BY id", [BUSINESS_ID]);
        return rows.map((r) => ({
            id: r.id,
            businessId: BUSINESS_ID,
            title: r.title,
            done: r.done,
            createdAt: new Date(r.created_at).toISOString(),
            updatedAt: new Date(r.updated_at).toISOString(),
        }));
    }
    async createTask(title) {
        const rows = await this.q("INSERT INTO tasks (business_id, title) VALUES ($1,$2) RETURNING id, created_at, updated_at", [BUSINESS_ID, title]);
        return { id: rows[0].id, businessId: BUSINESS_ID, title, done: false, createdAt: new Date(rows[0].created_at).toISOString(), updatedAt: new Date(rows[0].updated_at).toISOString() };
    }
    async updateTask(id, patch) {
        const cur = (await this.listTasks()).find((t) => t.id === id);
        if (!cur)
            return null;
        await this.q("UPDATE tasks SET title=$1, done=$2, updated_at=now() WHERE business_id=$3 AND id=$4", [
            patch.title ?? cur.title,
            patch.done ?? cur.done,
            BUSINESS_ID,
            id,
        ]);
        return (await this.listTasks()).find((t) => t.id === id) ?? null;
    }
    async deleteTask(id) {
        const rows = await this.q("DELETE FROM tasks WHERE business_id=$1 AND id=$2 RETURNING id", [BUSINESS_ID, id]);
        return rows.length > 0;
    }
    async listLooks() {
        return LOOKS.map((l) => ({ ...l, productIds: [...l.productIds] }));
    }
    async listFaireOrders() {
        const rows = await this.q("SELECT id, vendor, status, created_at FROM faire_orders WHERE business_id=$1 ORDER BY id DESC", [BUSINESS_ID]);
        const out = [];
        for (const r of rows) {
            const items = await this.q("SELECT product_id, name, qty FROM faire_order_items WHERE business_id=$1 AND faire_order_id=$2 ORDER BY id", [BUSINESS_ID, r.id]);
            out.push({
                id: r.id,
                businessId: BUSINESS_ID,
                vendor: r.vendor,
                status: r.status,
                items: items.map((i) => ({ productId: i.product_id ?? null, name: i.name, qty: i.qty })),
                createdAt: new Date(r.created_at).toISOString(),
            });
        }
        return out;
    }
    async createFaireOrder(vendor, items) {
        const rows = await this.q("INSERT INTO faire_orders (business_id, vendor) VALUES ($1,$2) RETURNING id, created_at", [BUSINESS_ID, vendor]);
        const id = rows[0].id;
        for (const it of items) {
            await this.q("INSERT INTO faire_order_items (business_id, faire_order_id, product_id, name, qty) VALUES ($1,$2,$3,$4,$5)", [BUSINESS_ID, id, it.productId, it.name, it.qty]);
        }
        return (await this.listFaireOrders()).find((f) => f.id === id);
    }
    async receiveFaireOrder(id, actorStaffId) {
        const order = (await this.listFaireOrders()).find((f) => f.id === id);
        if (!order)
            return null;
        if (order.status === "received")
            return order;
        await this.q("UPDATE faire_orders SET status='received' WHERE business_id=$1 AND id=$2", [BUSINESS_ID, id]);
        for (const item of order.items) {
            if (item.productId != null) {
                await this.addMovement({
                    productId: item.productId,
                    kind: "receiving",
                    qtyDelta: item.qty,
                    reason: `Faire order #${id} received (${order.vendor})`,
                    refSaleId: null,
                    refOrderId: null,
                    createdBy: actorStaffId,
                });
            }
        }
        return (await this.listFaireOrders()).find((f) => f.id === id);
    }
    async listHolds() {
        const rows = await this.q("SELECT id, customer_name, product_id, qty, status, created_at FROM holds WHERE business_id=$1 ORDER BY id", [BUSINESS_ID]);
        return rows.map((r) => ({
            id: r.id,
            businessId: BUSINESS_ID,
            customerName: r.customer_name ?? null,
            productId: r.product_id ?? null,
            qty: r.qty,
            status: r.status,
            createdAt: new Date(r.created_at).toISOString(),
        }));
    }
    async createHold(h) {
        const rows = await this.q("INSERT INTO holds (business_id, customer_name, product_id, qty, status) VALUES ($1,$2,$3,$4,$5) RETURNING id, created_at", [
            BUSINESS_ID,
            h.customerName,
            h.productId,
            h.qty,
            h.status,
        ]);
        return { ...h, id: rows[0].id, businessId: BUSINESS_ID, createdAt: new Date(rows[0].created_at).toISOString() };
    }
    async setHoldStatus(id, status) {
        await this.q("UPDATE holds SET status=$1 WHERE business_id=$2 AND id=$3", [status, BUSINESS_ID, id]);
        return (await this.listHolds()).find((h) => h.id === id) ?? null;
    }
    async listAlerts() {
        const rows = await this.q("SELECT id, message, level, created_at FROM alerts WHERE business_id=$1 ORDER BY id", [BUSINESS_ID]);
        return rows.map((r) => ({
            id: r.id,
            businessId: BUSINESS_ID,
            message: r.message,
            level: r.level,
            createdAt: new Date(r.created_at).toISOString(),
        }));
    }
    async createAlert(message, level) {
        const rows = await this.q("INSERT INTO alerts (business_id, message, level) VALUES ($1,$2,$3) RETURNING id, created_at", [BUSINESS_ID, message, level]);
        return { id: rows[0].id, businessId: BUSINESS_ID, message, level, createdAt: new Date(rows[0].created_at).toISOString() };
    }
    // -- expenses ----------------------------------------------------------------------------------------
    async listExpenses() {
        const rows = await this.q("SELECT id, description, amount_cents, category, date, created_at FROM expenses WHERE business_id=$1 ORDER BY id DESC", [BUSINESS_ID]);
        return rows.map((r) => ({
            id: r.id,
            businessId: BUSINESS_ID,
            description: r.description,
            amountCents: r.amount_cents,
            category: r.category ?? null,
            date: new Date(r.date).toISOString().slice(0, 10),
            createdAt: new Date(r.created_at).toISOString(),
        }));
    }
    async addExpense(e) {
        const rows = await this.q("INSERT INTO expenses (business_id, description, amount_cents, category, date) VALUES ($1,$2,$3,$4,$5) RETURNING id, created_at", [
            BUSINESS_ID,
            e.description,
            e.amountCents,
            e.category,
            e.date,
        ]);
        return { ...e, id: rows[0].id, businessId: BUSINESS_ID, createdAt: new Date(rows[0].created_at).toISOString() };
    }
    async deleteExpense(id) {
        const rows = await this.q("DELETE FROM expenses WHERE business_id=$1 AND id=$2 RETURNING id", [BUSINESS_ID, id]);
        return rows.length > 0;
    }
}
function defaultSettings() {
    return {
        taxRatePct: 8.25,
        deliveryFeeCents: 895,
        freeDeliveryAtCents: 15000,
        loyaltyThresholdCents: 10000,
        loyaltyRewardCents: 500,
        loyaltyVipRewardCents: 1000,
    };
}
// ---------------------------------------------------------------------------
// Wiring: DATABASE_URL set → Postgres; otherwise the seed-backed memory store.
// Never provision a database here; never set an env value here.
// ---------------------------------------------------------------------------
export async function getStore() {
    const url = process.env.DATABASE_URL;
    if (!url) {
        const { MemoryStore } = await import("./store.js");
        return new MemoryStore();
    }
    // pg is imported lazily so the memory path never needs the dependency.
    const pg = (await import("pg"));
    const PoolCtor = pg.default?.Pool ?? pg.Pool;
    const pool = new PoolCtor({ connectionString: url });
    return new PostgresStore(pool);
}
