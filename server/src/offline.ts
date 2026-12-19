
// P0 offline design: cash/check may queue; card requires processor connection.
// Full sync/conflict resolution is post-P0 — this module only proves the
// unique-ID + dedupe contract in unit tests.
export interface QueuedSale { clientId: string; tender: "cash"|"check"|"card_stripe"; totalCents: number; }
export function enqueue(queue: QueuedSale[], sale: QueuedSale): QueuedSale[] {
  if (sale.tender === "card_stripe") throw new Error("CARD_REQUIRES_CONNECTION");
  if (queue.some(q => q.clientId === sale.clientId)) return queue; // duplicate sync prevented
  return [...queue, sale];
}
export function dedupeKey(businessId: number, clientId: string): string {
  return `${businessId}:${clientId}`;
}
