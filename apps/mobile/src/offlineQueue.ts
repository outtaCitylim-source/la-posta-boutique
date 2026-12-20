// Device-local queue for cash/check sales when the network is unavailable.
// SecureStore keeps the queue across app restarts without treating it as a
// payment secret. Card and processor-backed tenders are never queued here.
import * as SecureStore from 'expo-secure-store';
import type { CreateSaleInput } from './api';

export interface QueuedSale {
  clientRef: string;
  body: CreateSaleInput;
  queuedAt: string;
  attempts: number;
  lastError?: string;
}

const QUEUE_KEY = 'laposta.offlineSales.v1';
const MAX_QUEUE_SIZE = 25;

// SecureStore has no compare-and-swap primitive. Serialize every queue
// read-modify-write so a sale being queued cannot be overwritten by sync
// cleanup or error bookkeeping that started from an older snapshot.
let queueMutationTail: Promise<void> = Promise.resolve();
let queueSyncTail: Promise<void> = Promise.resolve();

function serializeQueueMutation<T>(operation: () => Promise<T>): Promise<T> {
  const run = queueMutationTail.then(() => operation(), () => operation());
  queueMutationTail = run.then(() => undefined, () => undefined);
  return run;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isQueuedSale(value: unknown): value is QueuedSale {
  if (!isRecord(value)) return false;
  return (
    typeof value.clientRef === 'string' &&
    typeof value.body === 'object' &&
    value.body !== null &&
    typeof value.queuedAt === 'string' &&
    typeof value.attempts === 'number'
  );
}

export async function getQueuedSales(): Promise<QueuedSale[]> {
  const raw = await SecureStore.getItemAsync(QUEUE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isQueuedSale) : [];
  } catch {
    return [];
  }
}

async function writeQueue(queue: QueuedSale[]): Promise<void> {
  // Never evict an older sale silently. queueSale rejects before this point
  // when the bounded device queue is full.
  await SecureStore.setItemAsync(QUEUE_KEY, JSON.stringify(queue));
}

export async function queueSale(body: CreateSaleInput): Promise<QueuedSale> {
  if (body.method !== 'cash' && body.method !== 'check') {
    throw new Error('OFFLINE_TENDER_NOT_SUPPORTED');
  }
  return serializeQueueMutation(async () => {
    const queue = await getQueuedSales();
    const existing = queue.find((item) => item.clientRef === body.clientRef);
    if (existing) return existing;
    if (queue.length >= MAX_QUEUE_SIZE) {
      throw new Error('OFFLINE_QUEUE_FULL');
    }
    const clientRef =
      body.clientRef ?? `queued-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const entry: QueuedSale = {
      clientRef,
      // Keep the generated key in the retried payload as well as the queue
      // envelope. The API must see the same key on every retry.
      body: { ...body, clientRef },
      queuedAt: new Date().toISOString(),
      attempts: 0,
    };
    await writeQueue([...queue, entry]);
    return entry;
  });
}

export function removeQueuedSale(clientRef: string): Promise<void> {
  return serializeQueueMutation(async () => {
    const queue = await getQueuedSales();
    await writeQueue(queue.filter((item) => item.clientRef !== clientRef));
  });
}

export function recordQueuedSaleError(clientRef: string, message: string): Promise<void> {
  return serializeQueueMutation(async () => {
    const queue = await getQueuedSales();
    await writeQueue(
      queue.map((item) =>
        item.clientRef === clientRef
          ? { ...item, attempts: item.attempts + 1, lastError: message }
          : item,
      ),
    );
  });
}

function errorStatus(error: unknown): number | null {
  if (!isRecord(error)) return null;
  return typeof error.status === 'number' ? error.status : null;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Could not sync this sale.';
}

function serializeQueueSync<T>(operation: () => Promise<T>): Promise<T> {
  const run = queueSyncTail.then(() => operation(), () => operation());
  queueSyncTail = run.then(() => undefined, () => undefined);
  return run;
}

export interface QueueSyncResult {
  sent: number;
  remaining: number;
  stoppedOnError: boolean;
}

/**
 * Send waiting cash/check sales in order.
 *
 * A 409 means the server already accepted the idempotency key, so the local
 * copy is safe to remove. A status 0 means the device is still offline, so
 * leave this and later entries untouched for the next reconnect. Other errors
 * are recorded on the entry and stop the ordered queue for staff review.
 */
export function syncQueuedSales(
  createSale: (body: CreateSaleInput) => Promise<unknown>,
): Promise<QueueSyncResult> {
  return serializeQueueSync(async () => {
    const queue = await getQueuedSales();
    let sent = 0;
    let stoppedOnError = false;

    for (const queued of queue) {
      try {
        await createSale({ ...queued.body, clientRef: queued.clientRef });
        await removeQueuedSale(queued.clientRef);
        sent += 1;
      } catch (error) {
        const status = errorStatus(error);
        if (status === 409) {
          // The server already accepted this idempotency key. It is safe to
          // remove the local copy without creating a duplicate sale.
          await removeQueuedSale(queued.clientRef);
          sent += 1;
          continue;
        }
        if (status === 0) {
          // Still offline: preserve this and every later entry.
          break;
        }
        await recordQueuedSaleError(queued.clientRef, errorMessage(error));
        stoppedOnError = true;
        break;
      }
    }

    const remaining = (await getQueuedSales()).length;
    return { sent, remaining, stoppedOnError };
  });
}
