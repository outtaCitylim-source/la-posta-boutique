import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

// Exercise the actual queue with an isolated in-memory SecureStore adapter.
const source = readFileSync(new URL('../src/offlineQueue.ts', import.meta.url), 'utf8')
  .replace("import * as SecureStore from 'expo-secure-store';", `
    let saved;
    const SecureStore = {
      getItemAsync: async () => saved,
      setItemAsync: async (_, value) => { saved = value; },
      deleteItemAsync: async () => { saved = undefined; },
    };
  `);
const queue = await import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(source)).toString('base64'));

test('offline retries preserve order and VIP conflicts never acknowledge a ticket', async () => {
  const first = await queue.queueSale({ method: 'cash' });
  const second = await queue.queueSale({ method: 'check' });
  for (const status of [0, 504, 409]) {
    const result = await queue.syncQueuedSales(async () => {
      throw Object.assign(new Error('Needs review'), { status });
    });
    assert.deepEqual(result, { sent: 0, remaining: 2, stoppedOnError: status === 409 });
  }
  assert.equal((await queue.getQueuedSales())[0].attempts, 1);
  const refs = [];
  await queue.syncQueuedSales(async body => refs.push(body.clientRef));
  assert.deepEqual(refs, [first.clientRef, second.clientRef]);
  assert.deepEqual(await queue.getQueuedSales(), []);
  await assert.rejects(queue.queueSale({ method: 'card_terminal' }), /OFFLINE_TENDER_NOT_SUPPORTED/);
});
