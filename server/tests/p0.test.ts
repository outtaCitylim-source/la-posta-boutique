import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { taxCents, saleTotal, changeDue } from "../src/money.ts";
import { balance, assertCanSell } from "../src/ledger.ts";
import { can, paymentLabel } from "../src/permissions.ts";

describe("money/tax (verified belt math)", () => {
  test("belt $98.90 at 8.25% tax = $8.16, total $107.06", () => {
    assert.equal(taxCents(9890, 8.25), 816);
    assert.equal(saleTotal(9890, 0, 8.25).totalCents, 10706);
  });
  test("belt + $10 quick sale, 10% reward logic base", () => {
    const s = saleTotal(10890, 1089, 8.25);
    assert.equal(s.taxableCents, 9801);
    assert.equal(s.totalCents, 9801 + taxCents(9801, 8.25));
  });
  test("change due rejects short tender", () => {
    assert.equal(changeDue(20000, 10706), 9294);
    assert.throws(() => changeDue(10000, 10706));
  });
});
describe("ledger", () => {
  test("rejects invalid sale quantities", () => {
    for (const qty of [0, -1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      assert.throws(() => assertCanSell(10, qty), /BAD_QTY/);
    }
    assert.doesNotThrow(() => assertCanSell(10, 10));
  });
  test("balance derives from movements; oversell blocked", () => {
    const ms = [{variantId:8,kind:"opening" as const,qtyDelta:9},{variantId:8,kind:"sale" as const,qtyDelta:-1}];
    assert.equal(balance(ms, 8), 8);
    assert.throws(() => assertCanSell(0, 1));
  });
});
describe("permissions + payment labels", () => {
  test("customer cannot void/refund; staff cannot manage staff", () => {
    assert.equal(can("customer", "void_sale"), false);
    assert.equal(can("staff", "register_sale"), true);
    assert.equal(can("staff", "manage_staff"), false);
    assert.equal(can("owner", "manage_staff"), true);
  });
  test("recorded is never Paid", () => {
    assert.notEqual(paymentLabel("recorded"), "Paid");
    assert.equal(paymentLabel("succeeded"), "Paid");
  });
});
