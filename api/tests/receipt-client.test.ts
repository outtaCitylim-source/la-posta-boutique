import { test } from "node:test";
import assert from "node:assert/strict";
import { createReceiptCoordinator, normalizeStaffId } from "../../apps/mobile/src/receipt.ts";

const receipt = { apiBaseUrl: "https://example.test", staffId: 2, productId: 8, qty: 3, reason: "Shipment", clientRef: "receipt-a" };
const confirmation = { movement: { id: 1, productId: 8, kind: "receiving", qtyDelta: 3, reason: "Shipment" }, balanceAfter: 12, duplicate: false };

function setup(initial: string | null = null) {
  let raw = initial;
  const coordinator = createReceiptCoordinator({
    read: async () => raw,
    write: async (value) => { raw = value; },
    remove: async () => { raw = null; },
  });
  return { coordinator, raw: () => raw, replace: (value: string) => { raw = value; } };
}

test("legacy string staff IDs remain retryable and normalize safely", async () => {
  const { coordinator } = setup(JSON.stringify({ ...receipt, staffId: "2" }));
  assert.deepEqual(await coordinator.read(), receipt);
  assert.equal(normalizeStaffId("9007199254740993"), null);
  assert.equal(normalizeStaffId("2.0"), null);
  await coordinator.submit(receipt, async () => confirmation);
  assert.equal(await coordinator.read(), null);
});

test("overlapping screen submissions cannot replace or clear a pending receipt", async () => {
  const { coordinator } = setup();
  let finish!: (value: typeof confirmation) => void;
  let sent!: () => void;
  const sending = new Promise<void>((resolve) => { sent = resolve; });
  const first = coordinator.submit(receipt, () => {
    sent();
    return new Promise<typeof confirmation>((resolve) => { finish = resolve; });
  });
  await sending;
  await assert.rejects(coordinator.submit({ ...receipt, clientRef: "receipt-b" }, async () => confirmation), /being processed/);
  await assert.rejects(coordinator.discard(receipt), /being processed/);
  assert.deepEqual(await coordinator.read(), receipt);
  finish(confirmation);
  await first;
  const other = { ...receipt, clientRef: "receipt-b" };
  await assert.rejects(coordinator.submit(other, async () => { throw new Error("offline"); }), /offline/);
  await assert.rejects(coordinator.discard(receipt), /changed/);
  assert.deepEqual(await coordinator.read(), other);
});

test("malformed confirmations preserve receipt for retry", async () => {
  for (const response of [null, {}, "<html>", { ...confirmation, balanceAfter: null }, { ...confirmation, movement: { ...confirmation.movement, productId: 9 } }]) {
    const { coordinator } = setup();
    await assert.rejects(coordinator.submit(receipt, async () => response), /Invalid receipt confirmation/);
    assert.deepEqual(await coordinator.read(), receipt);
  }
});

test("a late confirmation cannot clear a different stored receipt", async () => {
  const { coordinator, replace } = setup();
  const other = { ...receipt, clientRef: "receipt-b" };
  await assert.rejects(coordinator.submit(receipt, async () => {
    replace(JSON.stringify(other));
    return confirmation;
  }), /changed before confirmation/);
  assert.deepEqual(await coordinator.read(), other);
});

test("reconciliation clears only the explicitly selected or unreadable receipt", async () => {
  const { coordinator, raw } = setup("not json");
  await assert.rejects(coordinator.read());
  await assert.rejects(coordinator.discard(receipt), /changed/);
  await coordinator.discard(null);
  assert.equal(raw(), null);
  await coordinator.discard(null);
  const second = setup(JSON.stringify(receipt));
  await assert.rejects(second.coordinator.discard(null), /changed/);
  await second.coordinator.discard(receipt);
  assert.equal(second.raw(), null);
});
