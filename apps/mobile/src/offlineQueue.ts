// Device-local queue for cash/check sales when the network is unavailable.
// SecureStore keeps the queue across app restarts without treating it as a
// payment secret. Card and processor-backed tenders are never queued here.
import * as SecureStore from 'expo-secure-store';
import { CreateSaleInput } from './api';

export interface QueuedSale {
  clientRef: string;
  body: CreateSaleInput;
  queuedAt: string;
  attempts: number;
  lastError?: string;
}

const QUEUE_KEY = 'laposta.offlineSales.v1';
const MAX_QUEUE_SIZE = 25;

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
}

export async function removeQueuedSale(clientRef: string): Promise<void> {
  const queue = await getQueuedSales();
  await writeQueue(queue.filter((item) => item.clientRef !== clientRef));
}

export async function recordQueuedSaleError(clientRef: string, message: string): Promise<void> {
  const queue = await getQueuedSales();
  await writeQueue(
    queue.map((item) =>
      item.clientRef === clientRef
        ? { ...item, attempts: item.attempts + 1, lastError: message }
        : item,
    ),
  );
}
