import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { enqueue, dedupeKey } from "../src/offline.ts";
import { can } from "../src/permissions.ts";
describe("offline queue contract (P0 design only)", () => {
  test("cash/check queue; card blocked offline; duplicates prevented", () => {
    let q = enqueue([], {clientId:"a1", tender:"cash", totalCents:10706});
    q = enqueue(q, {clientId:"a1", tender:"cash", totalCents:10706});
    assert.equal(q.length, 1);
    assert.throws(() => enqueue([], {clientId:"b1", tender:"card_stripe", totalCents:100}));
    assert.equal(dedupeKey(1, "a1"), "1:a1");
  });
  test("customer/staff permission models stay separate", () => {
    assert.equal(can("customer", "register_sale"), false);
    assert.equal(can("guest", "browse"), true);
    assert.equal(can("guest", "view_own_history"), false);
  });
});
