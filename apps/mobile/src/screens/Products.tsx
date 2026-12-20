// Products — staff catalog management: price/stock edits, inventory
// adjustments (signed, reason required), product delete (owner/consultant).
// Prices are never invented — a blank price stays "PRICE IN STORE".
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
  api, API_BASE_URL, ApiError, clearPendingReceipt, getPendingReceipt,
  InventoryMovement, newClientRef, PendingReceipt, Product, savePendingReceipt,
} from '../api';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { Loading, PrimaryButton, ScrollScreen, SecondaryButton } from '../components/ui';

export default function Products() {
  const { products, refreshCatalog, staff } = useApp();
  const [editing, setEditing] = useState<Product | null>(null);
  const [price, setPrice] = useState('');
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [movementsFor, setMovementsFor] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState<PendingReceipt | null>(null);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [pendingError, setPendingError] = useState('');
  const receiving = useRef(false);

  const canDelete = staff?.role === 'owner' || staff?.role === 'consultant';

  const openEdit = (p: Product) => {
    setEditing(p);
    setPrice(p.priceCents !== null ? (p.priceCents / 100).toFixed(2) : '');
    setAdjustQty('');
    setAdjustReason('');
    setError('');
  };

  const savePrice = async () => {
    if (!editing) return;
    const cents = price.trim() === '' ? null : Math.round(Number(price) * 100);
    if (price.trim() !== '' && (Number.isNaN(cents) || (cents ?? 0) < 0)) {
      setError('Enter a valid price, or leave it blank for PRICE IN STORE.');
      return;
    }
    setBusy(true);
    try {
      await api.saveProduct({ id: editing.id, priceCents: cents });
      await refreshCatalog();
      setEditing(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  };

  const adjust = async (kind: 'damage' | 'correction' | 'recount') => {
    if (!editing) return;
    const delta = Number(adjustQty);
    if (!Number.isInteger(delta) || delta === 0) {
      setError('Enter a whole-number change (e.g. +3 or −2).');
      return;
    }
    if (!adjustReason.trim()) {
      setError('A reason is required for every stock change.');
      return;
    }
    setBusy(true);
    try {
      await api.adjustInventory(editing.id, delta, kind, adjustReason.trim());
      await refreshCatalog();
      setAdjustQty('');
      setAdjustReason('');
      setError('');
      Alert.alert('Stock updated', 'Movement written to the ledger.');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not adjust stock.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    let active = true;
    void getPendingReceipt().then((receipt) => {
      if (active) setPending(receipt);
    }).catch(() => {
      if (active) setPendingError('Could not read the pending receipt. Reconcile inventory before recording more stock.');
    }).finally(() => {
      if (active) setPendingLoading(false);
    });
    return () => { active = false; };
  }, []);

  const submitReceipt = async (receipt: PendingReceipt) => {
    if (receiving.current) return;
    if (!staff || receipt.staffId !== staff.staffId || receipt.apiBaseUrl !== API_BASE_URL) {
      setPendingError('Sign in with the original staff account and API to retry this receipt.');
      return;
    }
    receiving.current = true;
    setBusy(true);
    setPending(receipt);
    setPendingError('');
    try {
      await savePendingReceipt(receipt);
      const result = await api.receiveInventory(receipt);
      await clearPendingReceipt();
      setPending(null);
      setEditing(null);
      setAdjustQty('');
      setAdjustReason('');
      await refreshCatalog();
      Alert.alert(result.duplicate ? 'Receipt already recorded' : 'Stock received', `Current stock balance: ${result.balanceAfter}.`);
    } catch (e) {
      setPendingError(
        e instanceof ApiError && e.status === 409
          ? 'This receipt reference conflicts with another receipt. Reconcile the ledger before continuing.'
          : 'Receipt not confirmed. Retry this same receipt after checking your connection; do not enter it again.',
      );
    } finally {
      receiving.current = false;
      setBusy(false);
    }
  };

  const receive = () => {
    if (!editing || !staff || pending || pendingLoading || pendingError || receiving.current) return;
    const qty = Number(adjustQty);
    const reason = adjustReason.trim();
    if (!Number.isSafeInteger(qty) || qty < 1 || qty > 2147483647) {
      setError('Enter a positive whole number of units received.');
      return;
    }
    if (!reason || reason.length > 300) {
      setError('Enter a reason of up to 300 characters.');
      return;
    }
    setError('');
    void submitReceipt({ apiBaseUrl: API_BASE_URL, staffId: staff.staffId, productId: editing.id, qty, reason, clientRef: newClientRef() });
  };

  const remove = (p: Product) => {
    Alert.alert('Delete product?', `${p.name} will be removed from the catalog. Past sales keep their records.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await api.deleteProduct(p.id);
              await refreshCatalog();
            } catch (e) {
              Alert.alert('Could not delete', e instanceof ApiError ? e.message : 'Try again.');
            }
          })();
        },
      },
    ]);
  };

  const showMovements = useCallback(async (productId: number) => {
    try {
      setMovements(await api.getInventoryMovements(productId));
      setMovementsFor(productId);
    } catch (e) {
      Alert.alert('Could not load ledger', e instanceof ApiError ? e.message : 'Try again.');
    }
  }, []);

  useEffect(() => {
    if (editing) void showMovements(editing.id);
  }, [editing, showMovements]);

  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 12 }]}>Products</Text>
      <Text style={[type.small, { marginBottom: 12 }]}>
        {products.filter((p) => p.priceCents === null).length} of {products.length} items still need a price from Dana.
      </Text>

      {pendingLoading ? <Loading label="Checking pending stock receipts…" /> : null}
      {pending ? (
        <View style={s.card}>
          <Text style={type.h3}>Stock receipt awaiting confirmation</Text>
          <Text style={[type.bodySoft, { marginVertical: 8 }]}>
            Product #{pending.productId} · {pending.qty} units · {pending.reason}
          </Text>
          <Text style={type.small}>Retry this receipt before recording another stock change.</Text>
          <PrimaryButton label={busy ? 'Checking receipt…' : 'Retry receipt'} onPress={() => void submitReceipt(pending)} disabled={busy} />
        </View>
      ) : null}
      {pendingError ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{pendingError}</Text> : null}

      {editing ? (
        <View style={s.card}>
          <Text style={type.h2}>{editing.name}</Text>
          <Text style={[type.caption, { marginTop: 2 }]}>{editing.category} · {editing.stock} in stock</Text>

          <Text style={[type.h3, { marginTop: 14 }]}>Price (leave blank = PRICE IN STORE)</Text>
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={price}
            onChangeText={(v) => setPrice(v.replace(/[^0-9.]/g, ''))}
            placeholder="e.g. 98.90"
            placeholderTextColor={colors.muted}
            keyboardType="decimal-pad"
          />
          <PrimaryButton label={busy ? 'Saving…' : 'Save price'} onPress={() => void savePrice()} disabled={busy} />

          <Text style={[type.h3, { marginTop: 20 }]}>Receive or adjust stock</Text>
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={adjustQty}
            onChangeText={(v) => setAdjustQty(v.replace(/[^0-9-]/g, ''))}
            placeholder="e.g. 3 or -2"
            placeholderTextColor={colors.muted}
            keyboardType="numbers-and-punctuation"
            editable={!busy && !pending && !pendingLoading && !pendingError}
          />
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={adjustReason}
            onChangeText={setAdjustReason}
            placeholder="Reason (required)"
            placeholderTextColor={colors.muted}
            maxLength={300}
            editable={!busy && !pending && !pendingLoading && !pendingError}
          />
          <PrimaryButton label={busy ? 'Saving…' : 'Receive stock'} onPress={receive} disabled={busy || !!pending || pendingLoading || !!pendingError} />
          <View style={[s.row, { flexWrap: 'wrap', marginTop: 8 }]}>
            {(['damage', 'correction', 'recount'] as const).map((k) => (
              <TouchableOpacity key={k} disabled={busy || !!pending || pendingLoading || !!pendingError} onPress={() => void adjust(k)} style={[s.pill, { marginBottom: 4 }, (busy || !!pending || pendingLoading || !!pendingError) && s.disabledButton]}>
                <Text style={s.pillText}>{k}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {movementsFor === editing.id && movements.length > 0 && (
            <View style={{ marginTop: 12 }}>
              <Text style={type.h3}>Ledger</Text>
              {movements.slice(0, 5).map((m) => (
                <Text key={m.id} style={[type.small, { marginTop: 4 }]}>
                  {m.kind} {m.qtyDelta > 0 ? '+' : ''}{m.qtyDelta} · {m.reason}
                </Text>
              ))}
            </View>
          )}

          {error ? <Text style={{ color: colors.danger, fontWeight: '600', marginTop: 10 }}>{error}</Text> : null}
          <SecondaryButton label="Done editing" onPress={() => setEditing(null)} />
        </View>
      ) : null}

      {products.map((p) => (
        <View key={p.id} style={s.card}>
          <View style={s.rowBetween}>
            <Text style={type.h3}>{p.name}</Text>
            <Text style={p.priceCents !== null ? type.price : type.priceMissing}>
              {p.priceCents !== null ? money(p.priceCents) : 'PRICE IN STORE'}
            </Text>
          </View>
          <Text style={[type.bodySoft, { marginTop: 4 }]}>
            {p.category} · Sizes {p.sizes.join(', ')} · {p.stock} in stock
            {p.stock >= 1 && p.stock <= 3 ? ' · Only a few left!' : ''}
          </Text>
          <View style={[s.row, { marginTop: 10 }]}>
            <TouchableOpacity onPress={() => openEdit(p)} style={[s.pill, { marginBottom: 0 }]}>
              <Text style={s.pillText}>Edit price / stock</Text>
            </TouchableOpacity>
            {canDelete && (
              <TouchableOpacity onPress={() => remove(p)} style={[s.pill, { marginBottom: 0 }]}>
                <Text style={[s.pillText, { color: colors.danger }]}>Delete</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ))}
    </ScrollScreen>
  );
}
