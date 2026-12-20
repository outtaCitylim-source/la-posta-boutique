import assert from "node:assert/strict";
import fs from "node:fs";

const route = fs.readFileSync("api/v1/payments/connections.ts", "utf8");
const db = fs.readFileSync("api/_lib/db.ts", "utf8");
const router = fs.readFileSync("api/_lib/router.ts", "utf8");

assert.match(route, /handleRequest/);
assert.match(route, /getStore/);
assert.match(route, /path: "\/payments\/connections"/);
assert.match(route, /req\.method !== "GET"/);
assert.match(route, /status\(503\)/);
assert.match(db, /INSERT INTO staff_sessions/);
assert.match(db, /SELECT user_id, expires_at FROM staff_sessions/);
assert.match(db, /DELETE FROM staff_sessions/);
assert.match(router, /segments\.join\("\/"\) === "payments\/connections"/);

console.log("dedicated payment route guard passed");
