import { describe, test, expect } from "bun:test";
import { taxCents, saleTotal, changeDue } from "../src/money";
import { balance, assertCanSell } from "../src/ledger";
import { can, paymentLabel } from "../src/permissions";

describe("money/tax (verified belt math)", () => {
  test("belt $98.90 at 8.25% tax = $8.16, total $107.06", () => {
    expect(taxCents(9890, 8.25)).toBe(816);
    expect(saleTotal(9890, 0, 8.25).totalCents).toBe(10706);
  });
  test("belt + $10 quick sale, 10% reward logic base", () => {
    const s = saleTotal(10890, 1089, 8.25);
    expect(s.taxableCents).toBe(9801);
    expect(s.totalCents).toBe(9801 + taxCents(9801, 8.25));
  });
  test("change due rejects short tender", () => {
    expect(changeDue(20000, 10706)).toBe(9294);
    expect(() => changeDue(10000, 10706)).toThrow();
  });
});
describe("ledger", () => {
  test("balance derives from movements; oversell blocked", () => {
    const ms = [{variantId:8,kind:"opening" as const,qtyDelta:9},{variantId:8,kind:"sale" as const,qtyDelta:-1}];
    expect(balance(ms, 8)).toBe(8);
    expect(() => assertCanSell(0, 1)).toThrow();
  });
});
describe("permissions + payment labels", () => {
  test("customer cannot void/refund; staff cannot manage staff", () => {
    expect(can("customer", "void_sale")).toBe(false);
    expect(can("staff", "register_sale")).toBe(true);
    expect(can("staff", "manage_staff")).toBe(false);
    expect(can("owner", "manage_staff")).toBe(true);
  });
  test("recorded is never Paid", () => {
    expect(paymentLabel("recorded")).not.toBe("Paid");
    expect(paymentLabel("succeeded")).toBe("Paid");
  });
});
