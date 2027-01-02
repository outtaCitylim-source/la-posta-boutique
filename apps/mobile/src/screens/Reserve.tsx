// Reserve — reserve/pay-in-store. No card needed; the order is saved and
// paid on pickup. Only priced, available items can be reserved.
import React, { useRef, useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { api, ApiError, newClientRef } from '../api';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { PrimaryButton, ScrollScreen, ScreenHeader, SecondaryButton } from '../components/ui';

export default function Reserve({ productId, size }: { productId: number; size: string }) {
  const { products, navigate, goBack, business, settings, apiConfigured } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pendingOrder = useRef<{ fingerprint: string; clientRef: string } | null>(null);

  const product = products.find((p) => p.id === productId);
  if (!product || product.hidden || product.stock <= 0 || product.priceCents === null) {
    return (
      <ScrollScreen header={<ScreenHeader title="Reserve" />}>
        <Text style={s.emptyText}>This item is unavailable for reservation. Please ask in store.</Text>
        <SecondaryButton label="Back to the shop" onPress={goBack} />
      </ScrollScreen>
    );
  }

  const taxRate = settings.taxRatePct / 100;
  const subtotal = product.priceCents;
  const tax = product.priceCents !== null ? Math.round(subtotal * taxRate) : 0;
  const total = subtotal + tax;

  const place = async () => {
    if (!name.trim() || !phone.trim()) {
      setError('Please add your name and phone so the shop can reach you.');
      return;
    }
    if (!apiConfigured) {
      setError('Reservations need the shop API — it is not configured yet. Call the shop and we will hold it for you.');
      return;
    }
    const items = [{ productId: product.id, productName: product.name, size, qty: 1, priceCents: subtotal }];
    const fingerprint = JSON.stringify({ customerName: name.trim(), customerPhone: phone.trim(), items });
    const pending = pendingOrder.current;
    const clientRef = pending?.fingerprint === fingerprint ? pending.clientRef : newClientRef();
    pendingOrder.current = { fingerprint, clientRef };

    setBusy(true);
    setError('');
    try {
      const order = await api.createOrder({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        items,
        clientRef,
      });
      pendingOrder.current = null;
      navigate({ name: 'orderPlaced', orderId: order.id });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save the reservation. Please call the shop.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollScreen header={<ScreenHeader title="Reserve" />}>
      <View style={s.card}>
        <Text style={type.h2}>{product.name}</Text>
        <Text style={[type.bodySoft, { marginTop: 4 }]}>Size {size} · Qty 1</Text>
        <View style={s.divider} />
        {product.priceCents !== null ? (
          <>
            <View style={s.rowBetween}>
              <Text style={type.body}>Item</Text>
              <Text style={type.body}>{money(subtotal)}</Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={type.body}>Tax ({settings.taxRatePct}%)</Text>
              <Text style={type.body}>{money(tax)}</Text>
            </View>
            <View style={[s.rowBetween, { marginTop: 6 }]}>
              <Text style={type.h3}>Pay on pickup</Text>
              <Text style={type.price}>{money(total)}</Text>
            </View>
          </>
        ) : (
          <Text style={type.priceMissing}>PRICE IN STORE — Dana will confirm the price when you pick up.</Text>
        )}
      </View>

      <Text style={[type.h3, { marginBottom: 8 }]}>Your details</Text>
      <TextInput
        style={[s.input, { marginBottom: 12 }]}
        placeholder="Your name"
        placeholderTextColor={colors.muted}
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
      />
      <TextInput
        style={[s.input, { marginBottom: 12 }]}
        placeholder="Phone (so we can text you)"
        placeholderTextColor={colors.muted}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      <Text style={[type.small, { marginTop: 4 }]}>
        No card needed. We hold your item at {business.address} ({business.hours}). Pay when you pick up —
        cash, check, or card at the register.
      </Text>

      {error ? <Text style={{ color: colors.danger, fontWeight: '600', marginTop: 10 }}>{error}</Text> : null}

      <PrimaryButton label={busy ? 'Saving…' : 'Reserve — pay in store'} onPress={() => void place()} disabled={busy} />
      <SecondaryButton
        label="Call the shop instead"
        onPress={() => Alert.alert('Call La Posta', business.phone)}
      />
    </ScrollScreen>
  );
}
