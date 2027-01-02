// Set TEST_DATABASE_URL only to an empty, disposable PostgreSQL database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomInt } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { StaffPlace } from "../_lib/store.ts";

test("inventory migration and concurrent receiving on PostgreSQL", { skip: !process.env.TEST_DATABASE_URL }, async () => {
  // Keep the optional integration dependency behind the skip guard. A clean checkout
  // without root node_modules should report this test as skipped, not failed
  // while loading pg/PostgresStore before the guard can run.
  const { default: pg } = await import("pg");
  const { PostgresStore } = await import("../_lib/db.ts");
  const { handleRequest } = await import("../_lib/router.ts");
  const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL });
  const migrate = () => promisify(execFile)(process.execPath, ["scripts/migrate.mjs"], {
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
  });
  try {
    const probe = await pool.query(
      "SELECT count(*)::int AS n FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p','v','m','S','f')",
    );
    assert.equal(probe.rows[0].n, 0, "TEST_DATABASE_URL must point to an empty disposable database");
    await migrate();
    const store = new PostgresStore({
      query: async (text, params) => pool.query(text, params),
      connect: async () => {
        const client = await pool.connect();
        return { query: async (text, params) => client.query(text, params), release: () => client.release() };
      },
      end: async () => pool.end(),
    });
    await store.listProducts();
    await pool.query(`
      ALTER TABLE inventory_movements DROP CONSTRAINT inventory_movements_kind_check;
      ALTER TABLE inventory_movements ADD CONSTRAINT legacy_kind_check
        CHECK (kind IN ('opening','sale','return','adjustment','damage','correction','hold','hold_release'));
      ALTER TABLE inventory_movements DROP COLUMN idempotency_key;
      INSERT INTO inventory_movements (business_id, variant_id, kind, qty_delta, reason)
        SELECT 1, id, 'adjustment', 2, 'historical' FROM product_variants WHERE product_id=8;
    `);
    const migration = readFileSync(new URL("../../db/migrations/001_inventory_receiving.sql", import.meta.url), "utf8");
    await pool.query(`
      ALTER TABLE inventory_movements DROP CONSTRAINT legacy_kind_check;
      ALTER TABLE inventory_movements ADD CONSTRAINT unexpected_kind_check
        CHECK (kind IN ('opening','sale','return','adjustment','damage','correction','hold','hold_release') AND length(kind) > 0);
    `);
    const client = await pool.connect();
    try {
      await assert.rejects(client.query(migration), /Unexpected inventory movement kind check/);
      await client.query("ROLLBACK");
    } finally {
      client.release();
    }
    await pool.query(`
      ALTER TABLE inventory_movements DROP CONSTRAINT unexpected_kind_check;
      ALTER TABLE inventory_movements ADD CONSTRAINT legacy_kind_check
        CHECK (kind IN ('opening','sale','return','adjustment','damage','correction','hold','hold_release'));
    `);
    await migrate();
    await migrate();
    assert.equal((await pool.query("SELECT kind FROM inventory_movements WHERE reason='historical'")).rows[0].kind, "adjustment");
    assert.equal(await store.stockOf(8), 11);

    const staff: StaffPlace = {
      id: 2, businessId: 1, name: "Test staff", role: "staff", isActive: true,
      pinHash: null, lastLoginAt: null, createdAt: new Date().toISOString(),
    };
    const input = { productId: 8, qty: 3, reason: "Test shipment", clientRef: "test-receive", staff };
    const results = await Promise.all(Array.from({ length: 8 }, () => store.receiveInventory(input)));
    assert.equal(results.filter((r) => !r.conflict && !r.duplicate).length, 1);
    assert.equal(results.filter((r) => !r.conflict && r.duplicate).length, 7);
    assert.equal((await store.receiveInventory({ ...input, qty: 4 })).conflict, true);
    assert.equal(await store.stockOf(8), 14);
    assert.equal((await store.listMovements(8)).filter((m) => m.kind === "receiving").length, 1);
    assert.equal((await pool.query("SELECT count(*)::int AS n FROM audit_events WHERE action='inventory.receive'")).rows[0].n, 1);

    await pool.query("ALTER TABLE audit_events ADD CONSTRAINT test_audit_failure CHECK (action <> 'inventory.receive') NOT VALID");
    await assert.rejects(store.receiveInventory({ ...input, clientRef: "failed-audit" }));
    assert.equal((await pool.query("SELECT count(*)::int AS n FROM inventory_movements WHERE idempotency_key='failed-audit'")).rows[0].n, 0);
    await pool.query("ALTER TABLE audit_events DROP CONSTRAINT test_audit_failure");
    assert.equal((await store.receiveInventory({ ...input, clientRef: "failed-audit" })).conflict, false);
    assert.equal(await store.stockOf(8), 17);

    const call = (method: string, path: string, body?: unknown, token?: string) =>
      handleRequest(store, { method, path, body, query: {}, headers: token ? { authorization: `Bearer ${token}` } : {} });
    const owner = (await store.listStaff()).find((s) => s.role === "owner");
    assert.ok(owner);
    const claimOwner = () => call("POST", "/auth/staff/claim", { staffId: owner.id, pin: String(randomInt(1000, 10000)) });
    await pool.query("ALTER TABLE audit_events ADD CONSTRAINT reject_claim CHECK (action <> 'staff.claim') NOT VALID");
    assert.equal((await claimOwner()).status, 500);
    assert.ok((await store.getStaff(owner.id))?.pinHash === null);
    await pool.query("ALTER TABLE audit_events DROP CONSTRAINT reject_claim");
    const claims = await Promise.all([claimOwner(), claimOwner()]);
    assert.deepEqual(claims.map(c => c.status).sort(), [200, 409]);
    assert.equal((await pool.query("SELECT count(*)::int AS n FROM audit_events WHERE action='staff.claim'")).rows[0].n, 1);
    const claim = await call("POST", "/auth/staff/claim", { staffId: 2, pin: String(randomInt(1000, 10000)) });
    assert.equal(claim.status, 200);
    const session = claim.body as { token: string; staff: { id: number } };
    assert.equal(session.staff.id, 2);
    const products = await call("GET", "/products", undefined, session.token);
    const belt = (products.body as { products: { id: number }[] }).products.find((p) => p.id === 8);
    assert.ok(belt, "Postgres product IDs must be JSON numbers accepted by the receiving route");
    const syntheticPhoto = "https://example.invalid/la-posta-postgres-photo-test.jpg";
    const photo = await call("POST", "/products/" + belt.id + "/photo", {
      imageKey: syntheticPhoto,
    }, session.token);
    assert.equal(photo.status, 200);
    assert.equal((photo.body as { product: { imageKey: string } }).product.imageKey, syntheticPhoto);
    const reloadedPhoto = await call("GET", "/products", undefined, session.token);
    const reloadedBelt = (reloadedPhoto.body as { products: { id: number; imageKey: string | null }[] }).products
      .find((p) => p.id === belt.id);
    assert.equal(reloadedBelt?.imageKey, syntheticPhoto);
    const removedPhoto = await call("DELETE", "/products/" + belt.id + "/photo", undefined, session.token);
    assert.equal(removedPhoto.status, 200);
    assert.equal((removedPhoto.body as { product: { imageKey: string | null } }).product.imageKey, null);
    const receipt = await call("POST", "/inventory/receive", {
      productId: belt.id, qty: 1, clientRef: "route-receipt",
    }, session.token);
    assert.equal(receipt.status, 201);
    const movement = (receipt.body as { movement: { id: number; productId: number; createdBy: number } }).movement;
    assert.equal(typeof movement.id, "number");
    assert.equal(movement.productId, 8);
    assert.equal(movement.createdBy, 2);

    const customerId = Number((await store.saveCustomer({ name: "VIP test" })).id);
    const purchase = { customerId, method: "cash", clientRef: "vip-test", tenderedCents: 11000,
      items: [{ productId: belt.id, productName: "Turquoise Belt", size: "M", qty: 1, priceCents: 9890 }] };
    const sale = await call("POST", "/sales", purchase, session.token);
    assert.equal(sale.status, 201);
    assert.equal((await call("POST", "/sales", purchase, session.token)).status, 200);
    assert.equal((await store.getCustomer(customerId))?.loyaltyPointsCents, 9890);
    assert.equal((await store.vipProgress(customerId)).visits, 1);
    for (let i = 1; i <= 5; i++) {
      const res = await call("POST", "/customers/" + customerId + "/vip-post", {
        postUrl: "https://example.invalid/post/" + i, reviewed: true,
      }, session.token);
      assert.equal(res.status, 201);
    }
    assert.equal((await store.getCustomer(customerId))?.loyaltyPointsCents, 12390);
    const saleId = (sale.body as { sale: { id: number } }).sale.id;
    const manager = (claims.find(c => c.status === 200)!.body as { token: string }).token;
    assert.equal((await call("POST", "/sales/" + saleId + "/void", { reason: "test" }, manager)).status, 200);
    assert.equal((await store.getCustomer(customerId))?.loyaltyPointsCents, 2500);
    assert.equal((await store.vipProgress(customerId)).visits, 0);
  } finally {
    await pool.end();
  }
});
