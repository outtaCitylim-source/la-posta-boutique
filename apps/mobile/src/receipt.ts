export interface PendingReceipt {
  apiBaseUrl: string;
  staffId: number;
  productId: number;
  qty: number;
  reason: string;
  clientRef: string;
}

export function normalizeStaffId(value: unknown): number | null {
  const id = typeof value === 'string' && /^[0-9]+$/.test(value) ? Number(value) : value;
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0 ? id : null;
}

function parseReceipt(raw: string): PendingReceipt {
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object') throw new Error('Invalid pending receipt.');
  const fields = value as Record<string, unknown>;
  const staffId = normalizeStaffId(fields.staffId);
  if (typeof fields.apiBaseUrl !== 'string' || staffId === null ||
      typeof fields.productId !== 'number' || !Number.isSafeInteger(fields.productId) || fields.productId < 1 ||
      typeof fields.qty !== 'number' || !Number.isSafeInteger(fields.qty) || fields.qty < 1 || fields.qty > 2147483647 ||
      typeof fields.reason !== 'string' || !fields.reason.trim() ||
      typeof fields.clientRef !== 'string' || !fields.clientRef.trim()) {
    throw new Error('Invalid pending receipt.');
  }
  return { apiBaseUrl: fields.apiBaseUrl, staffId, productId: fields.productId, qty: fields.qty, reason: fields.reason, clientRef: fields.clientRef };
}

export function validateReceiptResponse<T>(value: T, receipt: PendingReceipt): T {
  if (!value || typeof value !== 'object') throw new Error('Invalid receipt confirmation.');
  const response = value as Record<string, unknown>;
  const movement = response.movement;
  if (!movement || typeof movement !== 'object') throw new Error('Invalid receipt confirmation.');
  const item = movement as Record<string, unknown>;
  if (!Number.isSafeInteger(item.id) || Number(item.id) < 1 ||
      item.productId !== receipt.productId || item.kind !== 'receiving' ||
      item.qtyDelta !== receipt.qty || item.reason !== receipt.reason ||
      !Number.isSafeInteger(response.balanceAfter) || typeof response.duplicate !== 'boolean') {
    throw new Error('Invalid receipt confirmation.');
  }
  return value;
}

type ReceiptStorage = {
  read(): Promise<string | null>;
  write(value: string): Promise<void>;
  remove(): Promise<void>;
};

export function createReceiptCoordinator(storage: ReceiptStorage) {
  let busy = false;
  let initialWrite: Promise<void> | null = null;
  const read = async () => {
    if (initialWrite) await initialWrite;
    const raw = await storage.read();
    return raw === null ? null : parseReceipt(raw);
  };
  const same = (a: PendingReceipt, b: PendingReceipt) =>
    a.apiBaseUrl === b.apiBaseUrl && a.staffId === b.staffId && a.productId === b.productId &&
    a.qty === b.qty && a.reason === b.reason && a.clientRef === b.clientRef;

  return {
    read,
    async submit<T>(receipt: PendingReceipt, send: (receipt: PendingReceipt) => Promise<T>): Promise<T> {
      if (busy) throw new Error('Another receipt is being processed.');
      busy = true;
      try {
        const existing = await read();
        if (existing && !same(existing, receipt)) throw new Error('A different receipt is awaiting confirmation.');
        if (!existing) {
          initialWrite = storage.write(JSON.stringify(receipt));
          try { await initialWrite; } finally { initialWrite = null; }
        }
        const result = validateReceiptResponse(await send(receipt), receipt);
        const saved = await read();
        if (!saved || !same(saved, receipt)) throw new Error('Pending receipt changed before confirmation.');
        await storage.remove();
        return result;
      } finally {
        busy = false;
      }
    },
    async discard(expected: PendingReceipt | null): Promise<void> {
      if (busy) throw new Error('A receipt is still being processed.');
      busy = true;
      try {
        const raw = await storage.read();
        if (raw === null) {
          if (expected !== null) throw new Error('The pending receipt is no longer available.');
          return;
        }
        let current: PendingReceipt;
        try {
          current = parseReceipt(raw);
        } catch {
          if (expected !== null) throw new Error('The pending receipt has changed.');
          await storage.remove();
          return;
        }
        if (!expected || !same(current, expected)) throw new Error('The pending receipt has changed.');
        await storage.remove();
      } finally {
        busy = false;
      }
    },
  };
}
