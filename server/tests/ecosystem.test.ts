
import { describe, test, expect } from "bun:test";
import { enqueue, dedupeKey } from "../src/offline";
import { can } from "../src/permissions";
describe("offline queue contract (P0 design only)", () => {
  test("cash/check queue; card blocked offline; duplicates prevented", () => {
    let q = enqueue([], {clientId:"a1", tender:"cash", totalCents:10706});
    q = enqueue(q, {clientId:"a1", tender:"cash", totalCents:10706});
    expect(q.length).toBe(1);
    expect(() => enqueue([], {clientId:"b1", tender:"card_stripe", totalCents:100})).toThrow();
    expect(dedupeKey(1, "a1")).toBe("1:a1");
  });
  test("customer/staff permission models stay separate", () => {
    expect(can("customer", "register_sale")).toBe(false);
    expect(can("guest", "browse")).toBe(true);
    expect(can("guest", "view_own_history")).toBe(false);
  });
});
