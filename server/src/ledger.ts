export type MovementKind = "opening"|"sale"|"return"|"adjustment"|"damage"|"correction"|"hold"|"hold_release";
export interface Movement { variantId: number; kind: MovementKind; qtyDelta: number; }
export function balance(movements: Movement[], variantId: number): number {
  return movements.filter(m => m.variantId === variantId).reduce((s, m) => s + m.qtyDelta, 0);
}
export function assertCanSell(current: number, qty: number) {
  if (!Number.isSafeInteger(qty) || qty <= 0) throw new Error("BAD_QTY");
  if (current < qty) throw new Error("OUT_OF_STOCK");
}
