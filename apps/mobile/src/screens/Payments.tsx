// Payments — card provider connection states (staff only).
// Stripe / Square / Clover stay "not connected" until Dana connects them
// on the provider's own site. The app never stores card data, and a
// manually recorded card tender is never shown as paid.
import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { api, ApiError, PaymentConnection } from '../api';
import { colors, s, type } from '../theme';
import { Empty, Loading, ScrollScreen } from '../components/ui';

const PROVIDER_LABEL: Record<string, string> = {
  stripe: 'Stripe',
  square: 'Square',
  clover: 'Clover',
};

export default function Payments() {
  const [connections, setConnections] = useState<PaymentConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setConnections(await api.getPaymentsConnections());
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load payment connections.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 4 }]}>Payments</Text>
      <Text style={[type.small, { marginBottom: 12 }]}>
        Card payments connect on each provider's own site — Dana's step, never in this app.
        Until then, card sales are recorded on the terminal, never marked paid.
      </Text>
      {loading ? (
        <Loading label="Loading connections…" />
      ) : error ? (
        <Text style={{ color: colors.danger, fontWeight: '600' }}>{error}</Text>
      ) : connections.length === 0 ? (
        <Empty label="No payment providers configured yet." />
      ) : (
        connections.map((c) => (
          <View key={c.provider} style={s.card}>
            <View style={s.rowBetween}>
              <Text style={type.h3}>{PROVIDER_LABEL[c.provider] ?? c.provider}</Text>
              <Text
                style={{
                  fontWeight: '700',
                  color: c.status === 'connected' ? colors.teal : colors.hotPinkDark,
                }}
              >
                {c.status === 'connected' ? 'Connected' : 'Not connected'}
              </Text>
            </View>
            {c.status !== 'connected' && (
              <Text style={[type.small, { marginTop: 6 }]}>
                Dana connects this on the provider's site. Cash, check, and card-terminal
                (recorded) sales still work in the Register.
              </Text>
            )}
          </View>
        ))
      )}
      <TouchableOpacity onPress={() => void load()} style={{ alignSelf: 'center', paddingVertical: 8 }}>
        <Text style={{ color: colors.hotPinkDark, fontWeight: '600' }}>Refresh</Text>
      </TouchableOpacity>
    </ScrollScreen>
  );
}
