// Register — the POS ticket builder (staff only).
// Cash = paid. Check = pending until it clears (check number required).
// Card terminal = recorded, NEVER paid (P0 truthfulness rule). Gift card
// and La Posta Payments follow the same recorded/pending honesty.
// Every sale carries an idempotency clientRef (duplicate-tap guard).
// Loyalty lookup by phone; receipts show LP-xxxx numbers.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, Vibration, View } from 'react-native';
import { api, ApiError, CreateSaleInput, LookupResult, PaymentMethod, Product, SaleItem, newClientRef } from '../api';
import { getQueuedSales, queueSale, QueuedSale, syncQueuedSales as syncQueuedSalesWithApi } from '../offlineQueue';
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

function formatPhoneNumber(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 10);
  if (digits.length < 4) return digits;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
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
  const [searchQuery, setSearchQuery] = useState('');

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
    try {
      const result = await syncQueuedSalesWithApi((body) => api.createSale(body));
      const remaining = await getQueuedSales();
      setQueuedSales(remaining);
      if (result.sent > 0 && result.remaining === 0) {
        Alert.alert('Waiting sales sent', `${result.sent} cash/check sale${result.sent === 1 ? '' : 's'} saved.`);
      } else if (result.stoppedOnError) {
        setError('A waiting sale needs review before the next one can sync.');
      }
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refreshQueuedSales();
  }, [refreshQueuedSales]);

  const priced = products.filter((p) => p.priceCents !== null && p.stock > 0);
  const filteredPriced = useMemo(() => {
    if (!searchQuery.trim()) return priced;
    const q = searchQuery.toLowerCase().trim();
    return priced.filter(
      (p) => p.name.toLowerCase().includes(q) || (p.category && p.category.toLowerCase().includes(q))
    );
  }, [priced, searchQuery]);

  const subtotal = ticket.reduce((sum: number, l: TicketLine) => sum + (l.product.priceCents ?? 0) * l.qty, 0);
  const discount = Math.round((subtotal * Math.min(100, Math.max(0, Number(discountPct) || 0))) / 100);
  const rewardCents = useReward && lookup ? Math.min(lookup.unusedRewardCents, subtotal - discount) : 0;
  const tax = Math.round((subtotal - discount - rewardCents) * (settings.taxRatePct / 100));
  const total = subtotal - discount - rewardCents + tax;
  const tenderedCents = tendered ? Math.round(Number(tendered) * 100) : null;
  const change = method === 'cash' && tenderedCents !== null ? tenderedCents - total : null;

  const addLine = (product: Product) => {
    try { Vibration.vibrate(10); } catch {}
    const size = sizePick[product.id] ?? product.sizes[0];
    if (!size) return;
    setTicket((t: TicketLine[]) => {
      const i = t.findIndex((l) => l.product.id === product.id && l.size === size);
      if (i >= 0) {
        const next = [...t];
        next[i] = { ...next[i], qty: next[i].qty + 1 };
        return next;
      }
      return [...t, { product, size, qty: 1 }];
    });
  };

  const handlePhoneChange = (val: string) => {
    setPhone(formatPhoneNumber(val));
  };

  const doLookup = async () => {
    const raw = phone.replace(/\D/g, '');
    if (!raw) return;
    try {
      try { Vibration.vibrate(10); } catch {}
      const res = await api.lookupCustomer(raw);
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
    const items: SaleItem[] = ticket.map((l: TicketLine) => ({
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
      try { Vibration.vibrate(20); } catch {}
      const sale = await api.createSale(saleBody);
      pendingSale.current = null;
      setLastReceipt(
        `Receipt ${sale.receiptNumber} — ${money(sale.totalCents)} · ${sale.paymentStatus.toUpperCase()}${
          sale.changeCents ? ` · change ${money(sale.changeCents)}` : ''
        }`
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
          setError(
            queueError instanceof Error && queueError.message === 'OFFLINE_QUEUE_FULL'
              ? 'This device has 25 waiting sales. Reconnect before ringing another offline sale.'
              : 'No connection and this sale could not be stored securely. Keep the ticket open and reconnect before retrying.'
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
      <View style={[s.rowBetween, { marginBottom: 12, alignItems: 'center' }]}>
        <View>
          <Text style={type.h1}>Register</Text>
          <Text style={[type.small, { marginTop: 2 }]}>Signed in as {staff?.name} · tax {settings.taxRatePct}%</Text>
        </View>
        <View style={[s.pill, { backgroundColor: colors.blush, borderColor: colors.teal, borderWidth: 1 }]}>
          <Text style={[type.small, { color: colors.teal, fontWeight: '700' }]}>● Online</Text>
        </View>
      </View>

      {lastReceipt && (
        <View style={[s.card, { borderColor: colors.teal, marginBottom: 16 }]}>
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
        <View style={s.rowBetween}>
          <Text style={type.h2}>Ticket</Text>
          {ticket.length > 0 && (
            <TouchableOpacity onPress={() => setTicket([])}>
              <Text style={{ color: colors.danger, fontWeight: '600' }}>Clear all</Text>
            </TouchableOpacity>
          )}
        </View>
        {ticket.length === 0 ? (
          <Empty label="No items yet — tap an item below to add it." />
        ) : (
          ticket.map((l: TicketLine, i: number) => (
            <View
              key={`${l.product.id}-${l.size}`}
              style={[
                s.rowBetween,
                { paddingVertical: 8, borderBottomWidth: 1, borderColor: colors.border },
              ]}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={[type.body, { fontWeight: '600' }]}>{l.product.name}</Text>
                <Text style={type.small}>Size {l.size}</Text>
              </View>

              <View style={[s.row, { alignItems: 'center' }]}>
                <TouchableOpacity
                  onPress={() => {
                    try { Vibration.vibrate(10); } catch {}
                    setTicket((t: TicketLine[]) =>
                      t.map((line: TicketLine, j: number) => (j === i ? { ...line, qty: Math.max(1, line.qty - 1) } : line))
                    );
                  }}
                  style={[s.pill, { paddingHorizontal: 10, paddingVertical: 4, minHeight: 32 }]}
                >
                  <Text style={[type.body, { fontWeight: '700' }]}>−</Text>
                </TouchableOpacity>

                <Text style={[type.body, { paddingHorizontal: 8, fontWeight: '700' }]}>{l.qty}</Text>

                <TouchableOpacity
                  onPress={() => {
                    try { Vibration.vibrate(10); } catch {}
                    setTicket((t: TicketLine[]) =>
                      t.map((line: TicketLine, j: number) => (j === i ? { ...line, qty: line.qty + 1 } : line))
                    );
                  }}
                  style={[s.pill, { paddingHorizontal: 10, paddingVertical: 4, minHeight: 32 }]}
                >
                  <Text style={[type.body, { fontWeight: '700' }]}>+</Text>
                </TouchableOpacity>

                <Text style={[type.body, { width: 70, textAlign: 'right', fontWeight: '700' }]}>
                  {money((l.product.priceCents ?? 0) * l.qty)}
                </Text>

                <TouchableOpacity
                  onPress={() => {
                    try { Vibration.vibrate(10); } catch {}
                    setTicket((t: TicketLine[]) => t.filter((_, j: number) => j !== i));
                  }}
                  style={{ marginLeft: 8, padding: 4 }}
                >
                  <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 13 }}>✕</Text>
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
            <Text style={[type.body, { fontWeight: '700', color: colors.teal }]}>{money(change)}</Text>
          </View>
        )}
      </View>

      {/* Discount + loyalty */}
      <View style={s.card}>
        <Text style={type.h3}>Discount %</Text>
        <TextInput
          style={[s.input, { marginTop: 8 }]}
          value={discountPct}
          onChangeText={(v: string) => setDiscountPct(v.replace(/[^0-9.]/g, ''))}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.muted}
        />
        <Text style={[type.h3, { marginTop: 16 }]}>Loyalty lookup by phone</Text>
        <View style={[s.row, { marginTop: 8 }]}>
          <TextInput
            style={[s.input, { flex: 1, marginRight: 8 }]}
            value={phone}
            onChangeText={handlePhoneChange}
            placeholder="(806) 495-2648"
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
          <View style={{ marginTop: 12, padding: 10, backgroundColor: colors.blush, borderRadius: 8 }}>
            <Text style={[type.body, { fontWeight: '700' }]}>
              {lookup.customer ? lookup.customer.name ?? 'Customer on file' : 'No customer found for this phone.'}
            </Text>
            {lookup.customer && (
              <View style={{ marginTop: 6 }}>
                <Text style={type.small}>
                  Total loyalty points: {money(lookup.customer.loyaltyCents ?? 0)}
                </Text>
                {(() => {
                  const currentCents = (lookup.customer.loyaltyCents ?? 0) % 1000;
                  const pct = Math.min(100, Math.round((currentCents / 1000) * 100));
                  return (
                    <View style={{ marginTop: 6 }}>
                      <View style={s.rowBetween}>
                        <Text style={type.small}>Progress to next $10 reward</Text>
                        <Text style={type.small}>{money(currentCents)} / $10.00</Text>
                      </View>
                      <View
                        style={{
                          height: 6,
                          backgroundColor: colors.border,
                          borderRadius: 3,
                          marginTop: 4,
                          overflow: 'hidden',
                        }}
                      >
                        <View style={{ height: '100%', width: `${pct}%`, backgroundColor: colors.hotPink }} />
                      </View>
                    </View>
                  );
                })()}
              </View>
            )}

            {lookup.unusedRewardCents > 0 && (
              <TouchableOpacity
                onPress={() => {
                  try { Vibration.vibrate(10); } catch {}
                  setUseReward((v: boolean) => !v);
                }}
                style={{
                  marginTop: 10,
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  backgroundColor: colors.white,
                  borderRadius: 6,
                  borderColor: colors.hotPink,
                  borderWidth: 1,
                }}
              >
                <Text style={{ color: colors.hotPinkDark, fontWeight: '700', textAlign: 'center' }}>
                  {useReward ? '✓ Using Loyalty Reward ' : 'Apply Loyalty Reward '}({money(lookup.unusedRewardCents)})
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
            onPress={() => {
              try { Vibration.vibrate(10); } catch {}
              setMethod(m.id);
            }}
            style={[
              s.card,
              method === m.id ? { borderColor: colors.hotPink, borderWidth: 2 } : null,
              { marginBottom: 8 },
            ]}
          >
            <Text style={type.body}>
              {m.label} — <Text style={{ color: colors.inkSoft }}>{m.note}</Text>
            </Text>
          </TouchableOpacity>
        ))}
        {method === 'cash' && (
          <View style={{ marginTop: 8 }}>
            <TextInput
              style={s.input}
              value={tendered}
              onChangeText={(v: string) => setTendered(v.replace(/[^0-9.]/g, ''))}
              placeholder="Cash tendered (optional)"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
            />
            {total > 0 && (
              <View style={[s.row, { flexWrap: 'wrap', marginTop: 8 }]}>
                <TouchableOpacity
                  onPress={() => {
                    try { Vibration.vibrate(10); } catch {}
                    setTendered((total / 100).toFixed(2));
                  }}
                  style={[s.pill, { backgroundColor: colors.blush, borderColor: colors.hotPink, marginRight: 6, marginBottom: 6 }]}
                >
                  <Text style={[s.pillText, { color: colors.hotPinkDark, fontWeight: '700' }]}>
                    Exact (${(total / 100).toFixed(2)})
                  </Text>
                </TouchableOpacity>
                {[20, 50, 100].map((amt: number) => {
                  if (amt * 100 >= total) {
                    return (
                      <TouchableOpacity
                        key={amt}
                        onPress={() => {
                          try { Vibration.vibrate(10); } catch {}
                          setTendered(amt.toString());
                        }}
                        style={[s.pill, { backgroundColor: colors.white, marginRight: 6, marginBottom: 6 }]}
                      >
                        <Text style={s.pillText}>${amt}</Text>
                      </TouchableOpacity>
                    );
                  }
                  return null;
                })}
              </View>
            )}
          </View>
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

      {/* Add items with Live Search */}
      <View style={[s.rowBetween, { marginTop: 24, marginBottom: 8 }]}>
        <Text style={type.h2}>Add items</Text>
        <Text style={type.small}>{filteredPriced.length} of {priced.length} available</Text>
      </View>

      <TextInput
        style={[s.input, { marginBottom: 12 }]}
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="🔍 Search products by name or category…"
        placeholderTextColor={colors.muted}
      />

      {filteredPriced.length === 0 ? (
        <Empty label={priced.length === 0 ? "No priced items in stock yet." : "No products match your search."} />
      ) : (
        filteredPriced.map((p: Product) => (
          <View key={p.id} style={s.card}>
            <View style={s.rowBetween}>
              <Text style={type.body}>
                {p.name} — {money(p.priceCents)} · {p.stock} in stock
              </Text>
            </View>
            <View style={[s.row, { flexWrap: 'wrap', marginTop: 8 }]}>
              {p.sizes.map((sz: string) => (
                <TouchableOpacity
                  key={sz}
                  onPress={() => {
                    try { Vibration.vibrate(10); } catch {}
                    setSizePick((m: Record<number, string>) => ({ ...m, [p.id]: sz }));
                  }}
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
