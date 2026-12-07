// Orders — reserve/pay-in-store orders, newest first (staff only).
// Staff can move status; cancelling restores stock. Marking paid records
// the pickup payment through the register flow.
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { api, ApiError, Order, OrderStatus } from '../api';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { Empty, Loading, ScrollScreen } from '../components/ui';

const NEXT: Record<OrderStatus, OrderStatus[]> = {
  new: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['picked_up', 'cancelled'],
  picked_up: [],
  shipped: [],
  cancelled: [],
};

export default function Orders() {
  const { staff } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await api.getOrders());
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const move = async (order: Order, status: OrderStatus) => {
    try {
      await api.setOrderStatus(order.id, status);
      await load();
    } catch (e) {
      Alert.alert('Could not update order', e instanceof ApiError ? e.message : 'Try again.');
    }
  };

  const markPaid = async (order: Order) => {
    try {
      await api.markOrderPaid(order.id);
      await load();
    } catch (e) {
      Alert.alert('Could not mark paid', e instanceof ApiError ? e.message : 'Try again.');
    }
  };

  const isOwner = staff?.role === 'owner' || staff?.role === 'consultant';

  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 12 }]}>Orders</Text>
      {loading ? (
        <Loading label="Loading orders…" />
      ) : error ? (
        <Text style={{ color: colors.danger, fontWeight: '600' }}>{error}</Text>
      ) : orders.length === 0 ? (
        <Empty label="No orders yet." />
      ) : (
        orders.map((o) => (
          <View key={o.id} style={s.card}>
            <View style={s.rowBetween}>
              <Text style={type.h3}>Order #{o.id}</Text>
              <Text style={{ fontWeight: '700', color: colors.hotPinkDark }}>{o.status.replace('_', ' ')}</Text>
            </View>
            <Text style={[type.bodySoft, { marginTop: 4 }]}>
              {o.customerName ?? 'Guest'}
              {o.customerPhone ? ` · ${o.customerPhone}` : ''}
            </Text>
            {o.items.map((it, i) => (
              <Text key={i} style={[type.body, { marginTop: 2 }]}>
                • {it.productName} {it.size ? `· ${it.size}` : ''} × {it.qty} — {money(it.priceCents * it.qty)}
              </Text>
            ))}
            <View style={[s.rowBetween, { marginTop: 6 }]}>
              <Text style={type.body}>Total (pay on pickup)</Text>
              <Text style={type.price}>{money(o.totalCents)}</Text>
            </View>
            <Text style={type.caption}>Payment: {o.paymentStatus}</Text>
            <View style={[s.row, { flexWrap: 'wrap', marginTop: 10 }]}>
              {NEXT[o.status].map((st) => (
                <TouchableOpacity
                  key={st}
                  onPress={() => void move(o, st)}
                  style={[s.pill, { marginBottom: 4 }]}
                >
                  <Text style={s.pillText}>
                    {st === 'cancelled' ? 'Cancel (restores stock)' : `Mark ${st.replace('_', ' ')}`}
                  </Text>
                </TouchableOpacity>
              ))}
              {o.status === 'ready' && isOwner && (
                <TouchableOpacity onPress={() => void markPaid(o)} style={[s.pill, { marginBottom: 4 }]}>
                  <Text style={s.pillText}>Mark paid at pickup</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))
      )}
      <TouchableOpacity onPress={() => void load()} style={{ alignSelf: 'center', paddingVertical: 8 }}>
        <Text style={{ color: colors.hotPinkDark, fontWeight: '600' }}>Refresh</Text>
      </TouchableOpacity>
    </ScrollScreen>
  );
}
