// Regression tests for the Dec 30, 2026 staging API failures, run against a
// real PostgreSQL database (the memory store cannot reproduce them):
//  1. Staff claim on Postgres, including the recovery re-claim when the
//     first claim's response was lost after the PIN write landed.
//  2. POST /products/:id/photo must return the photo it just saved —
//     PostgresStore.setProductPhoto used to return productRow(), which
//     always reports imageKey/imageUrl as null, so the staging photo
//     verifier failed with "Synthetic photo was not accepted by the API."
//  3. A transient failure during PostgresStore bootstrap (cold Neon
//     compute, connection reset) must not poison the store instance:
//     the next request retries initialization instead of failing forever.
//
// Set TEST_DATABASE_URL only to an empty, disposable PostgreSQL database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import pg from "pg";
import { PostgresStore } from "../_lib/db.ts";
import { handleRequest } from "../_lib/router.ts";

const TEST_URL = process.env.TEST_DATABASE_URL;

function randomPin(): string {
  return String(randomInt(1000, 10000));
}

test("postgres claim, claim recovery, and photo response", { skip: !TEST_URL }, async () => {
  // Own database, like the bootstrap-recovery test below: CI runs every
  // TEST_DATABASE_URL test file in parallel against one shared database,
  // and the inventory suite bootstraps and claims the same seeded staff —
  // sharing a database makes both suites flake (an owner claim from the
  // other file turns this file's first claim into a 409, and vice versa).
  const dbName = `laposta_fixes_${randomInt(100000, 999999)}`;
  const adminUrl = new URL(TEST_URL!);
  adminUrl.pathname = "/postgres";
  const admin = new pg.Pool({ connectionString: adminUrl.toString() });
  await admin.query(`CREATE DATABASE ${dbName}`);
  const testUrl = new URL(TEST_URL!);
  testUrl.pathname = `/${dbName}`;
  const pool = new pg.Pool({ connectionString: testUrl.toString() });
  try {
    const probe = await pool.query(
      "SELECT count(*)::int AS n FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind IN ('r','p','v','m','S','f')",
    );
    assert.equal(probe.rows[0].n, 0, "TEST_DATABASE_URL must point to an empty disposable database");

    const store = new PostgresStore({
      query: async (text, params) => pool.query(text, params),
      connect: async () => {
        const client = await pool.connect();
        return {
          query: async (text: string, params?: unknown[]) => client.query(text, params),
          release: () => client.release(),
        };
      },
      end: async () => pool.end(),
    });
    const call = (method: string, path: string, body?: unknown, token?: string) =>
      handleRequest(store, {
        method,
        path,
        query: {},
        headers: token ? { authorization: `Bearer ${token}` } : {},
        body,
      });

    // Bug 1: claim on Postgres succeeds and the PIN lands.
    const pin = randomPin();
    const claim = await call("POST", "/auth/staff/claim", { staffId: 1, pin });
    assert.equal(claim.status, 200, JSON.stringify(claim.body));
    const token = (claim.body as { token: string }).token;
    assert.equal(typeof token, "string");
    assert.notEqual((await store.getStaff(1))?.pinHash, null);

    // A retry of the same claim (first response lost) recovers a session
    // instead of dead-ending at 409; a wrong PIN still gets the 409.
    const reclaim = await call("POST", "/auth/staff/claim", { staffId: 1, pin });
    assert.equal(reclaim.status, 200, JSON.stringify(reclaim.body));
    let wrongPin = randomPin();
    while (wrongPin === pin) wrongPin = randomPin();
    const wrong = await call("POST", "/auth/staff/claim", { staffId: 1, pin: wrongPin });
    assert.equal(wrong.status, 409);

    // Bug 3: the photo endpoint's own response must carry the saved photo.
    const products = (await call("GET", "/products", undefined, token)).body as {
      products: { id: number; name: string }[];
    };
    const belt = products.products.find((p) => /turquoise belt/i.test(p.name));
    assert.ok(belt, "seeded Turquoise Belt present");
    const imageKey = "data:image/jpeg;base64,ZmFrZQ==";
    const saved = await call("POST", `/products/${belt.id}/photo`, { imageKey }, token);
    assert.equal(saved.status, 200, JSON.stringify(saved.body));
    const savedProduct = (saved.body as { product: { imageKey: string | null; imageUrl: string | null } }).product;
    assert.equal(savedProduct.imageKey, imageKey);
    assert.equal(savedProduct.imageUrl, imageKey);

    const listed = (await call("GET", "/products", undefined, token)).body as {
      products: { id: number; imageKey: string | null }[];
    };
    assert.equal(listed.products.find((p) => p.id === belt.id)?.imageKey, imageKey);

    const removed = await call("DELETE", `/products/${belt.id}/photo`, undefined, token);
    assert.equal(removed.status, 200);
    assert.equal((removed.body as { product: { imageKey: string | null } }).product.imageKey, null);
  } finally {
    await pool.end();
    await admin.query(`DROP DATABASE ${dbName}`);
    await admin.end();
  }
});

test("postgres store recovers when the first bootstrap attempt fails", { skip: !TEST_URL }, async () => {
  // Own database: this test needs a fresh schema bootstrap, independent of
  // the database the claim/photo test above seeded.
  const dbName = `laposta_flaky_${randomInt(100000, 999999)}`;
  const adminUrl = new URL(TEST_URL!);
  adminUrl.pathname = "/postgres";
  const admin = new pg.Pool({ connectionString: adminUrl.toString() });
  await admin.query(`CREATE DATABASE ${dbName}`);
  const testUrl = new URL(TEST_URL!);
  testUrl.pathname = `/${dbName}`;
  const pool = new pg.Pool({ connectionString: testUrl.toString() });
  try {
    let failuresLeft = 1;
    const flakyPool = {
      query: async (text: string, params?: unknown[]) => {
        if (failuresLeft > 0) {
          failuresLeft -= 1;
          throw new Error("simulated transient bootstrap failure (cold compute)");
        }
        return pool.query(text, params);
      },
      end: async () => pool.end(),
    };
    const store = new PostgresStore(flakyPool);
    // First attempt fails during init; the store must retry on demand
    // rather than serving the same rejection forever.
    await assert.rejects(store.listProducts(), /transient bootstrap failure/);
    const products = await store.listProducts();
    assert.equal(products.length, 11);
  } finally {
    await pool.end();
    await admin.query(`DROP DATABASE ${dbName}`);
    await admin.end();
  }
});
