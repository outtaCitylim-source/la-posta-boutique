// Faire — wholesale orders (P0 read view; receiving writes stock through
// the inventory ledger). No Faire credentials are stored in the app.
import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { api, ApiError, FaireOrder } from '../api';
import { colors, money, s, type } from '../theme';
import { Empty, Loading, ScrollScreen } from '../components/ui';

export default function Faire() {
  const [orders, setOrders] = useState<FaireOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setOrders(await api.getFaireOrders());
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load Faire orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 4 }]}>Faire</Text>
      <Text style={[type.small, { marginBottom: 12 }]}>
        Wholesale orders. Receiving stock writes to the inventory ledger under Products.
      </Text>
      {loading ? (
        <Loading label="Loading Faire orders…" />
      ) : error ? (
        <Text style={{ color: colors.danger, fontWeight: '600' }}>{error}</Text>
      ) : orders.length === 0 ? (
        <Empty label="No Faire orders yet." />
      ) : (
        orders.map((o) => (
          <View key={o.id} style={s.card}>
            <View style={s.rowBetween}>
              <Text style={type.h3}>{o.brand}</Text>
              <Text style={{ fontWeight: '700', color: colors.hotPinkDark }}>{o.status}</Text>
            </View>
            <Text style={[type.bodySoft, { marginTop: 4 }]}>
              Order #{o.id}
              {o.totalCents !== null && o.totalCents !== undefined ? ` · ${money(o.totalCents)}` : ''}
            </Text>
            <Text style={type.caption}>{o.createdAt}</Text>
          </View>
        ))
      )}
      <TouchableOpacity onPress={() => void load()} style={{ alignSelf: 'center', paddingVertical: 8 }}>
        <Text style={{ color: colors.hotPinkDark, fontWeight: '600' }}>Refresh</Text>
      </TouchableOpacity>
    </ScrollScreen>
  );
}
