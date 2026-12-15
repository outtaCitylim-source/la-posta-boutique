// Register — the POS ticket builder (staff only).
// Cash = paid. Check = pending until it clears (check number required).
// Card terminal = recorded, NEVER paid (P0 truthfulness rule). Gift card
// and La Posta Payments follow the same recorded/pending honesty.
// Every sale carries an idempotency clientRef (duplicate-tap guard).
// Loyalty lookup by phone; receipts show LP-xxxx numbers.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api, ApiError, CreateSaleInput, LookupResult, PaymentMethod, Product, SaleItem, newClientRef } from '../api';
import { getQueuedSales, queueSale, recordQueuedSaleError, removeQueuedSale, QueuedSale } from '../offlineQueue';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { Empty, PrimaryButton, ScrollScreen, SecondaryButton } from '../components/ui';

const METHODS: { id: PaymentMethod; label: string; note: string }[] = [
  { id: 'cash', label: 'Cash', note: 'Paid on the spot.' },
  { id: 'check', label: 'Check', note: 'Pending until the check clears.' },
  { id: 'card_terminal', label: 'Card terminal', note: 'Recorded only — never marked paid.' },
  { id: 'gift_card', label: 'Gift card', note: 'Applied to the ticket.' },
  { id: 'la_posta_payments', label: 'La Posta Payments', note: 'Paid when the provider confirms.' },
];

interface TicketLine {
  product: Product;
  size: string;
  qty: number;
}

export default function Register() {
  const { staffProducts: products, settings, staff } = useApp();
  const [ticket, setTicket] = useState<TicketLine[]>([]);
  const [sizePick, setSizePick] = useState<Record<number, string>>({});
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [discountPct, setDiscountPct] = useState('0');
  const [tendered, setTendered] = useState('');
  const [checkNumber, setCheckNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [lookup, setLookup] = useState<LookupResult | null>(null);
  const [useReward, setUseReward] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<string | null>(null);
  const [error, setError] = useState('');
  const pendingSale = useRef<{ fingerprint: string; clientRef: string } | null>(null);
  const [queuedSales, setQueuedSales] = useState<QueuedSale[]>([]);
  const [syncing, setSyncing] = useState(false);

  const refreshQueuedSales = useCallback(async () => {
    setQueuedSales(await getQueuedSales());
  }, []);

  const syncQueuedSales = useCallback(async () => {
    const queue = await getQueuedSales();
    if (queue.length === 0) {
      setQueuedSales([]);
      return;
    }
    setSyncing(true);
    let sent = 0;
    let stoppedOnConflict = false;
    try {
      for (const queued of queue) {
        try {
          await api.createSale({ ...queued.body, clientRef: queued.clientRef });
          await removeQueuedSale(queued.clientRef);
          sent += 1;
        } catch (e) {
          if (e instanceof ApiError && e.status === 409) {
            // The server already accepted this idempotency key. It is safe to
            // remove the local copy without creating a duplicate sale.
            await removeQueuedSale(queued.clientRef);
            sent += 1;
            continue;
          }
          if (e instanceof ApiError && e.status === 0) break;
          await recordQueuedSaleError(
            queued.clientRef,
            e instanceof Error ? e.message : 'Could not sync this sale.',
          );
          stoppedOnConflict = true;
          break;
        }
      }
      const remaining = await getQueuedSales();
      setQueuedSales(remaining);
      if (sent > 0 && remaining.length === 0) {
        Alert.alert('Waiting sales sent', `${sent} cash/check sale${sent === 1 ? '' : 's'} saved.`);
      } else if (stoppedOnConflict) {
        setError('A waiting sale needs review before the next one can sync.');
      }
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refreshQueuedSales();
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') void syncQueuedSales();
    });
    return () => subscription.remove();
  }, [refreshQueuedSales, syncQueuedSales]);

  const priced = products.filter((p) => p.priceCents !== null && p.stock > 0);
  const subtotal = ticket.reduce((sum, l) => sum + (l.product.priceCents ?? 0) * l.qty, 0);
  const discount = Math.round((subtotal * Math.min(100, Math.max(0, Number(discountPct) || 0))) / 100);
  const rewardCents = useReward && lookup ? Math.min(lookup.unusedRewardCents, subtotal - discount) : 0;
  const tax = Math.round((subtotal - discount - rewardCents) * (settings.taxRatePct / 100));
  const total = subtotal - discount - rewardCents + tax;
  const tenderedCents = tendered ? Math.round(Number(tendered) * 100) : null;
  const change = method === 'cash' && tenderedCents !== null ? tenderedCents - total : null;

  const addLine = (product: Product) => {
    const size = sizePick[product.id] ?? product.sizes[0];
    if (!size) return;
    setTicket((t) => {
      const i = t.findIndex((l) => l.product.id === product.id && l.size === size);
      if (i >= 0) {
        const next = [...t];
        next[i] = { ...next[i], qty: next[i].qty + 1 };
        return next;
      }
      return [...t, { product, size, qty: 1 }];
    });
  };

  const doLookup = async () => {
    if (!phone.trim()) return;
    try {
      const res = await api.lookupCustomer(phone.trim());
      setLookup(res);
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Lookup failed.');
    }
  };

  const ringSale = async () => {
    if (ticket.length === 0) {
      setError('Add at least one item to the ticket.');
      return;
    }
    if (method === 'check' && !checkNumber.trim()) {
      setError('Check sales need a check number.');
      return;
    }
    if (method === 'cash' && tenderedCents !== null && tenderedCents < total) {
      setError('Cash tendered is less than the total.');
      return;
    }
    const items: SaleItem[] = ticket.map((l) => ({
      productId: l.product.id,
      productName: l.product.name,
      size: l.size,
      qty: l.qty,
      priceCents: l.product.priceCents ?? 0,
    }));
    const fingerprint = JSON.stringify({
      method,
      items,
      discountPct: Number(discountPct) || 0,
      checkNumber: method === 'check' ? checkNumber.trim() : null,
      tenderedCents: method === 'cash' ? tenderedCents : null,
      customerId: lookup?.customer?.id ?? null,
      useReward,
    });
    const pending = pendingSale.current;
    const clientRef = pending?.fingerprint === fingerprint ? pending.clientRef : newClientRef();
    pendingSale.current = { fingerprint, clientRef };

    const saleBody: CreateSaleInput = {
      method,
      items,
      discountPct: Number(discountPct) || 0,
      checkNumber: method === 'check' ? checkNumber.trim() : null,
      tenderedCents: method === 'cash' ? tenderedCents : null,
      customerId: lookup?.customer?.id ?? null,
      customerName: lookup?.customer?.name ?? null,
      useLoyaltyReward: useReward,
      clientRef,
    };

    setBusy(true);
    setError('');
    try {
      const sale = await api.createSale(saleBody);
      pendingSale.current = null;
      setLastReceipt(
        `Receipt ${sale.receiptNumber} — ${money(sale.totalCents)} · ${sale.paymentStatus.toUpperCase()}${
          sale.changeCents ? ` · change ${money(sale.changeCents)}` : ''
        }`,
      );
      setTicket([]);
      setTendered('');
      setCheckNumber('');
      setDiscountPct('0');
      setUseReward(false);
      Alert.alert('Sale complete', `Receipt ${sale.receiptNumber}`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 0 && (method === 'cash' || method === 'check')) {
        try {
          await queueSale(saleBody);
          await refreshQueuedSales();
          pendingSale.current = null;
          setLastReceipt(`Waiting to send — ${money(total)} · ${method.toUpperCase()}`);
          setTicket([]);
          setTendered('');
          setCheckNumber('');
          setDiscountPct('0');
          setUseReward(false);
          setError('No connection. This cash/check sale is stored securely on this device and will sync when the app reconnects.');
        } catch (queueError) {
          // Keep the ticket and idempotency key when local storage refuses the
          // sale, so reconnecting cannot accidentally create a second ticket.
          setError(
            queueError instanceof Error && queueError.message === 'OFFLINE_QUEUE_FULL'
              ? 'This device has 25 waiting sales. Reconnect before ringing another offline sale.'
              : 'No connection and this sale could not be stored securely. Keep the ticket open and reconnect before retrying.',
          );
        }
      } else if (e instanceof ApiError && e.status === 0) {
        setError('This payment method needs a connection. No payment was recorded.');
      } else {
        setError(e instanceof ApiError ? e.message : 'Could not ring the sale.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 4 }]}>Register</Text>
      <Text style={[type.small, { marginBottom: 12 }]}>Signed in as {staff?.name} · tax {settings.taxRatePct}%</Text>

      {lastReceipt && (
        <View style={[s.card, { borderColor: colors.teal }]}>
          <Text style={{ color: colors.teal, fontWeight: '700' }}>{lastReceipt}</Text>
        </View>
      )}

      {queuedSales.length > 0 && (
        <View style={[s.card, { borderColor: colors.warning }]}>
          <Text style={type.h3}>Waiting to send: {queuedSales.length}</Text>
          <Text style={[type.small, { marginTop: 4 }]}>
            Cash/check sales are stored securely on this device until the staging API reconnects.
          </Text>
          <SecondaryButton
            label={syncing ? 'Syncing…' : 'Sync waiting sales'}
            onPress={() => void syncQueuedSales()}
            disabled={syncing}
          />
        </View>
      )}

      {/* Ticket */}
      <View style={s.card}>
        <Text style={type.h2}>Ticket</Text>
        {ticket.length === 0 ? (
          <Empty label="No items yet — tap an item below to add it." />
        ) : (
          ticket.map((l, i) => (
            <View key={`${l.product.id}-${l.size}`} style={[s.rowBetween, { paddingVertical: 6 }]}>
              <Text style={type.body}>
                {l.product.name} · {l.size} × {l.qty}
              </Text>
              <View style={s.row}>
                <Text style={type.body}>{money((l.product.priceCents ?? 0) * l.qty)}</Text>
                <TouchableOpacity
                  onPress={() => setTicket((t) => t.filter((_, j) => j !== i))}
                  style={{ marginLeft: 12, padding: 4 }}
                >
                  <Text style={{ color: colors.danger, fontWeight: '700' }}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
        <View style={s.divider} />
        <View style={s.rowBetween}>
          <Text style={type.body}>Subtotal</Text>
          <Text style={type.body}>{money(subtotal)}</Text>
        </View>
        <View style={s.rowBetween}>
          <Text style={type.body}>Discount</Text>
          <Text style={type.body}>−{money(discount)}</Text>
        </View>
        {rewardCents > 0 && (
          <View style={s.rowBetween}>
            <Text style={type.body}>Loyalty reward</Text>
            <Text style={type.body}>−{money(rewardCents)}</Text>
          </View>
        )}
        <View style={s.rowBetween}>
          <Text style={type.body}>Tax ({settings.taxRatePct}%)</Text>
          <Text style={type.body}>{money(tax)}</Text>
        </View>
        <View style={[s.rowBetween, { marginTop: 6 }]}>
          <Text style={type.h3}>Total</Text>
          <Text style={type.price}>{money(total)}</Text>
        </View>
        {change !== null && (
          <View style={s.rowBetween}>
            <Text style={type.body}>Change due</Text>
            <Text style={[type.body, { fontWeight: '700' }]}>{money(change)}</Text>
          </View>
        )}
      </View>

      {/* Discount + loyalty */}
      <View style={s.card}>
        <Text style={type.h3}>Discount %</Text>
        <TextInput
          style={[s.input, { marginTop: 8 }]}
          value={discountPct}
          onChangeText={(v) => setDiscountPct(v.replace(/[^0-9.]/g, ''))}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.muted}
        />
        <Text style={[type.h3, { marginTop: 16 }]}>Loyalty lookup by phone</Text>
        <View style={[s.row, { marginTop: 8 }]}>
          <TextInput
            style={[s.input, { flex: 1, marginRight: 8 }]}
            value={phone}
            onChangeText={setPhone}
            placeholder="Customer phone"
            placeholderTextColor={colors.muted}
            keyboardType="phone-pad"
          />
          <TouchableOpacity
            onPress={() => void doLookup()}
            style={[s.secondaryButton, { marginTop: 0, minHeight: 52, paddingHorizontal: 16 }]}
          >
            <Text style={s.secondaryButtonText}>Look up</Text>
          </TouchableOpacity>
        </View>
        {lookup && (
          <View style={{ marginTop: 10 }}>
            <Text style={type.body}>
              {lookup.customer
                ? `${lookup.customer.name ?? 'Customer'} — ${money(lookup.customer.loyaltyCents ?? 0)} toward rewards`
                : 'No customer on file for that phone.'}
            </Text>
            {lookup.unusedRewardCents > 0 && (
              <TouchableOpacity onPress={() => setUseReward((v) => !v)} style={{ paddingVertical: 8 }}>
                <Text style={{ color: colors.hotPinkDark, fontWeight: '700' }}>
                  {useReward ? '✓ Using reward ' : 'Use reward '}({money(lookup.unusedRewardCents)})
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {/* Payment method */}
      <View style={s.card}>
        <Text style={type.h2}>Payment</Text>
        {METHODS.map((m) => (
          <TouchableOpacity
            key={m.id}
            onPress={() => setMethod(m.id)}
            style={[s.card, method === m.id ? { borderColor: colors.hotPink, borderWidth: 2 } : null, { marginBottom: 8 }]}
          >
            <Text style={type.body}>
              {m.label} — <Text style={{ color: colors.inkSoft }}>{m.note}</Text>
            </Text>
          </TouchableOpacity>
        ))}
        {method === 'cash' && (
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={tendered}
            onChangeText={(v) => setTendered(v.replace(/[^0-9.]/g, ''))}
            placeholder="Cash tendered (optional)"
            placeholderTextColor={colors.muted}
            keyboardType="decimal-pad"
          />
        )}
        {method === 'check' && (
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={checkNumber}
            onChangeText={setCheckNumber}
            placeholder="Check number (required)"
            placeholderTextColor={colors.muted}
          />
        )}
      </View>

      {error ? <Text style={{ color: colors.danger, fontWeight: '600', marginBottom: 8 }}>{error}</Text> : null}
      <PrimaryButton
        label={busy ? 'Ringing…' : `Ring sale — ${money(total)}`}
        onPress={() => void ringSale()}
        disabled={busy || ticket.length === 0}
      />
      <SecondaryButton label="Clear ticket" onPress={() => setTicket([])} />

      {/* Add items */}
      <Text style={[type.h2, { marginTop: 20, marginBottom: 10 }]}>Add items</Text>
      {priced.length === 0 ? (
        <Empty label="No priced items in stock yet — Dana sets prices first." />
      ) : (
        priced.map((p) => (
          <View key={p.id} style={s.card}>
            <View style={s.rowBetween}>
              <Text style={type.body}>
                {p.name} — {money(p.priceCents)} · {p.stock} in stock
              </Text>
            </View>
            <View style={[s.row, { flexWrap: 'wrap', marginTop: 8 }]}>
              {p.sizes.map((sz) => (
                <TouchableOpacity
                  key={sz}
                  onPress={() => setSizePick((m) => ({ ...m, [p.id]: sz }))}
                  style={[s.pill, (sizePick[p.id] ?? p.sizes[0]) === sz ? s.pillActive : null]}
                >
                  <Text style={[s.pillText, (sizePick[p.id] ?? p.sizes[0]) === sz ? s.pillTextActive : null]}>{sz}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                onPress={() => addLine(p)}
                style={[s.secondaryButton, { marginTop: 0, minHeight: 40, paddingHorizontal: 16, marginLeft: 4 }]}
              >
                <Text style={s.secondaryButtonText}>+ Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollScreen>
  );
}
