// Register — the POS ticket builder (staff only).
// Cash = paid. Check = pending until it clears (check number required).
// Card terminal = recorded, NEVER paid (P0 truthfulness rule). Gift card
// and La Posta Payments follow the same recorded/pending honesty.
// Every sale carries an idempotency clientRef (duplicate-tap guard).
// La Posta VIP · 1 point per $1; receipts show LP-xxxx numbers.
import RegisterPad from './RegisterPad';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState, Text, TextInput, TouchableOpacity, Vibration, View } from 'react-native';
import { api, ApiError, CreateSaleInput, LookupResult, PaymentMethod, Product, SaleItem, newClientRef } from '../api';
import { getQueuedSales, queueSale, QueuedSale, syncQueuedSales as syncQueuedSalesWithApi } from '../offlineQueue';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { Empty, PrimaryButton, ScrollScreen, SecondaryButton } from '../components/ui';

function formatPhoneNumber(value: string) {
  const digits = value.replace(/\D/g, '');
  const national = digits.startsWith('1') ? digits.slice(1) : digits;
  if (national.length > 10) return value;
  const prefix = digits.startsWith('1') ? '1 ' : '';
  if (!national) return digits;
  if (national.length < 4) return prefix + national;
  return prefix + '(' + national.slice(0, 3) + ') ' + national.slice(3, 6)
    + (national.length > 6 ? '-' + national.slice(6) : '');
}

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
  const { staffProducts: products, settings, staff, refreshStaffCatalog } = useApp();
  const [ticket, setTicket] = useState<TicketLine[]>([]);
  const [picking, setPicking] = useState<Product | null>(null);
  const [sizePick, setSizePick] = useState<Record<number, string>>({});
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [discountPct, setDiscountPct] = useState('0');
  const [tendered, setTendered] = useState('');
  const [checkNumber, setCheckNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [postLink, setPostLink] = useState('');
  const [texts, setTexts] = useState(false);
  const [looking, setLooking] = useState(false);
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

  useEffect(() => {
    if (!queuedSales.length || syncing || busy || queuedSales[0].lastError) return;
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') {
        void syncQueuedSales().catch(() => setError('Check waiting sales and retry sync.'));
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [queuedSales, syncing, busy, syncQueuedSales]);

  const [searchQuery, setSearchQuery] = useState("");
  const query = searchQuery.trim().toLowerCase();
  const priced = products.filter((p) => !p.hidden && p.priceCents !== null && p.stock > 0 &&
    (!query || p.name.toLowerCase().includes(query) || p.category?.toLowerCase().includes(query)));
  const subtotal = ticket.reduce((sum, l) => sum + (l.product.priceCents ?? 0) * l.qty, 0);
  const manualDiscount = Math.round((subtotal * Math.min(100, Math.max(0, Number(discountPct) || 0))) / 100);
  const fifthDiscountCents = method === 'cash' && (lookup?.visits ?? 0) >= 4 ? Math.min(500, subtotal - manualDiscount) : 0;
  const discount = manualDiscount + fifthDiscountCents;
  const eligible = method === 'cash' && !!lookup?.customer && lookup.unusedRewardCents > 0 && subtotal - discount >= lookup.unusedRewardCents;
  const rewardCents = useReward && eligible && lookup ? lookup.unusedRewardCents : 0;
  const tax = Math.round((subtotal - discount - rewardCents) * (settings.taxRatePct / 100));
  const total = subtotal - discount - rewardCents + tax;
  const tenderedCents = tendered ? Math.round(Number(tendered) * 100) : null;
  const change = method === 'cash' && tenderedCents !== null ? tenderedCents - total : null;

  const addLine = (product: Product, chosen?: string) => {
    const size = chosen ?? sizePick[product.id] ?? product.sizes[0];
    if (!size) { setError('Choose a size first.'); return; }
    if (ticket.filter(l => l.product.id === product.id).reduce((n,l) => n + l.qty, 0) >= product.stock) {
      setError('All available units are already on this ticket.'); return;
    }
    setError('');
    Vibration.vibrate(10);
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

  function clearMember() {
    setLookup(null); setPostLink(''); setPhone(''); setName(''); setTexts(false); setUseReward(false);
  }
  const doLookup = async (join = false) => {
    if (looking || busy) return;
    const digits = phone.replace(/\D/g, '');
    if (!/^1?\d{10}$/.test(digits)) { setError('Enter a 10-digit phone number.'); return; }
    setLooking(true);
    setUseReward(false);
    try {
      if (join) {
        const saved = await api.saveCustomer({ name: name.trim(), phone: digits });
        if (texts) {
          try { await api.setTextConsent(saved.id, true); }
          catch { setLookup(await api.lookupCustomer(digits)); setError('Member saved. Text signup could not be confirmed.'); return; }
        }
        setTexts(false); setName('');
      }
      const res = await api.lookupCustomer(digits);
      setLookup(res);
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Lookup failed.');
    } finally { setLooking(false); }
  };

  const ringSale = async () => {
    if (busy || looking) return;
    if (!Number.isFinite(Number(discountPct)) || Number(discountPct) > 100) {
      setError('Enter a discount from 0 to 100.'); return;
    }
    if (method === 'cash' && (!/^\d+(\.\d{1,2})?$/.test(tendered) || !Number.isSafeInteger(tenderedCents))) {
      setError('Enter cash received or tap Exact cash.'); return;
    }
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
      fifthDiscountCents, useReward,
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
      fifthDiscountCents,
      useLoyaltyReward: rewardCents > 0,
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
      setTicket([]); clearMember();
      setTendered('');
      setCheckNumber('');
      setDiscountPct('0');
      setUseReward(false);
      void refreshStaffCatalog();
      Alert.alert('Sale complete', `Receipt ${sale.receiptNumber}`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 0 && (method === 'cash' || method === 'check')) {
        try {
          await queueSale(saleBody);
          await refreshQueuedSales();
          pendingSale.current = null;
          setLastReceipt(`Waiting to send — ${money(total)} · ${method.toUpperCase()}`);
          setTicket([]); clearMember();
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

      <RegisterPad products={products} admin={staff?.role === 'owner' || staff?.role === 'consultant'}
        add={p => {
          if (busy) return;
          if (p.sizes.length <= 1) addLine(p);
          else setPicking(p);
        }} />
      {picking && <View style={s.card}>
        <Text style={type.h3}>{picking.name} · Choose size</Text>
        <View style={[s.row, { flexWrap: 'wrap' }]}>
          {picking.sizes.map(size => <SecondaryButton key={size} label={size} onPress={() => { addLine(picking, size); setPicking(null); }} />)}
        </View>
        <SecondaryButton label="Cancel" onPress={() => setPicking(null)} />
      </View>}
      {lastReceipt && (
        <View style={[s.card, { borderColor: colors.teal }]}>
          <Text style={{ color: colors.teal, fontWeight: '700' }}>{lastReceipt}</Text>
        </View>
      )}

      {queuedSales.length > 0 && (
        <View style={[s.card, { borderColor: colors.warning }]}>
          <Text style={type.h3}>Waiting to send: {queuedSales.length}</Text>
          <Text style={[type.small, { marginTop: 4 }]}>
            {queuedSales[0].lastError
              ? 'First ticket needs review. ' + queuedSales[0].lastError
              : 'Saved on this device. The open register retries every 30 seconds.'}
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
          <Text style={type.body}>−{money(manualDiscount)}</Text>
        </View>
        {fifthDiscountCents > 0 && <View style={s.rowBetween}>
          <Text style={[type.body, { color: colors.tealDark }]}>✦ Fifth purchase</Text>
          <Text style={type.price}>−{money(fifthDiscountCents)}</Text>
        </View>}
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
        <Text style={[type.h3, { marginTop: 16 }]}>La Posta VIP · 1 point per $1</Text>
        <View style={[s.row, { marginTop: 8 }]}>
          <TextInput
            style={[s.input, { flex: 1, marginRight: 8 }]}
            value={phone}
            editable={!looking && !busy}
            onChangeText={v => { clearMember(); setPhone(formatPhoneNumber(v)); }}
            placeholder="Customer phone"
            placeholderTextColor={colors.muted}
            keyboardType="phone-pad"
          />
          <TouchableOpacity
            disabled={looking || busy} onPress={() => void doLookup()}
            style={[s.secondaryButton, { marginTop: 0, minHeight: 52, paddingHorizontal: 16 }]}
          >
            <Text style={s.secondaryButtonText}>Look up</Text>
          </TouchableOpacity>
        </View>
        {lookup && (
          <View style={{ marginTop: 10 }}>
            <Text style={type.body}>
              {lookup.customer
                ? `${lookup.customer.name ?? 'Customer'} · ${(lookup.loyaltyProgressCents / 100).toFixed(2)} points`
                : 'No customer on file for that phone.'}
            </Text>
            {!lookup.customer && <>
              <TextInput style={s.input} placeholder="Customer name" value={name} onChangeText={setName} editable={!looking} />
              <TouchableOpacity accessibilityRole="checkbox" accessibilityState={{ checked: texts }} disabled={looking}
                style={{ paddingVertical: 14 }} onPress={() => setTexts(!texts)}>
                <Text style={type.body}>{texts ? '☑' : '☐'} Optional · I agree to receive marketing texts about rewards, sales and arrivals. Message and data rates may apply. Reply STOP to opt out.</Text>
              </TouchableOpacity>
              <PrimaryButton label="Join La Posta VIP" disabled={!name.trim() || looking || busy} onPress={() => void doLookup(true)} />
            </>}
            {lookup.customer && <Text style={type.small}>This sale earns {method === 'cash' ? ((subtotal - discount - rewardCents) / 100).toFixed(2) : '0'} points. Tax excluded.</Text>}
            {lookup.customer && <View style={{ backgroundColor: colors.tealSoft, padding: 14, borderRadius: 16, marginTop: 12 }}>
              <Text style={[type.h3, { color: colors.tealDark }]}>{lookup.visits >= 4 ? '✦ $5 off the next cash purchase' : (5 - lookup.visits) + ' cash purchases to $5 off'}</Text>
              <View style={[s.row, { gap: 6, marginVertical: 12 }]}>
                {[1,2,3,4,5].map(n => <View key={n} style={{ flex: 1, height: 8, borderRadius: 6, backgroundColor: n <= lookup.visits ? colors.teal : colors.white }} />)}
              </View>
              <Text style={type.h3}>{lookup.posts === 5 ? '✓ 25 bonus points earned' : lookup.posts + ' / 5 approved posts'}</Text>
              {lookup.posts < 5 && <>
                <Text style={[type.small, { marginVertical: 8 }]}>Check the post with the customer. Confirm the @laposta tag and points disclosure before approving.</Text>
                <TextInput style={s.input} value={postLink} onChangeText={setPostLink} autoCapitalize="none" autoCorrect={false} editable={!looking}
                  keyboardType="url" placeholder="Direct post link" accessibilityLabel="Direct post link" />
                <SecondaryButton label="Approve reviewed post" disabled={!postLink.trim() || busy || looking} onPress={async () => {
                  if (!lookup.customer) return;
                  setLooking(true);
                  try {
                    await api.reviewPost(lookup.customer.id, postLink.trim());
                    setPostLink('');
                    setLookup(await api.lookupCustomer(phone.trim()));
                    setError('');
                  } catch (e) { setError(e instanceof ApiError ? e.message : 'Refresh the customer to check the post count.'); }
                  finally { setLooking(false); }
                }} />
              </>}
            </View>}
            {lookup.customer?.marketingConsent && <SecondaryButton label="Opt out of VIP texts" disabled={looking || busy}
              onPress={async () => {
                setLooking(true);
                try {
                  await api.setTextConsent(lookup.customer!.id, false);
                  setLookup(await api.lookupCustomer(phone.trim()));
                } catch { setError('Could not confirm opt-out. Please retry.'); }
                finally { setLooking(false); }
              }} />}
            <SecondaryButton label="Remove customer" disabled={looking || busy} onPress={clearMember} />
            {eligible && (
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
            disabled={busy || (m.id !== 'cash' && m.id !== 'check')}
            onPress={() => { setMethod(m.id); setUseReward(false); }}
            style={[s.card, method === m.id ? { borderColor: colors.hotPink, borderWidth: 2 } : null, { marginBottom: 8 }]}
          >
            <Text style={type.body}>
              {m.label} — <Text style={{ color: colors.inkSoft }}>{m.id === 'cash' || m.id === 'check' ? m.note : 'Not connected'}</Text>
            </Text>
          </TouchableOpacity>
        ))}
        {method === 'cash' && (
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={tendered}
            onChangeText={(v) => setTendered(v.replace(/[^0-9.]/g, ''))}
            placeholder="Cash received"
            placeholderTextColor={colors.muted}
            keyboardType="decimal-pad"
          />
        )}
        {method === 'cash' && <View style={[s.row, { flexWrap: 'wrap' }]}>
          <SecondaryButton label="Exact cash" onPress={() => setTendered((total / 100).toFixed(2))} />
          {[5, 10, 20, 50, 100].map(bill => <SecondaryButton key={bill} label={'+$' + bill}
            onPress={() => setTendered(v => ((Number(v) || 0) + bill).toFixed(2))} />)}
        </View>}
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
        disabled={busy || looking || ticket.length === 0}
      />
      <SecondaryButton label="Clear ticket" disabled={busy || looking} onPress={() => { setTicket([]); clearMember(); setCheckNumber(''); setTendered(''); setDiscountPct('0'); setPicking(null); }} />

      {/* Add items */}
      <Text style={[type.h2, { marginTop: 20, marginBottom: 10 }]}>Add items</Text>
      <TextInput style={s.input} accessibilityLabel="Search products" placeholder="Search by name or category"
        value={searchQuery} onChangeText={setSearchQuery} />
      {query && priced.length === 0 ? <Empty label="No matching items in stock." /> : priced.length === 0 ? (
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
