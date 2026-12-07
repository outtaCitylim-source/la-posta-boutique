// Closeout — daily closeout by payment method, with tax set-aside,
// refunds, and voided count (staff only). Read from the API; the drawer
// count is entered by staff and reconciled against the API totals.
// Rendered inside the Money tab (no own scroll view).
import React, { useCallback, useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { api, ApiError, Closeout as CloseoutData } from '../api';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { Loading, SecondaryButton } from '../components/ui';

export default function Closeout() {
  const [data, setData] = useState<CloseoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cashCounted, setCashCounted] = useState('');
  const { settings } = useApp();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api.getCloseoutToday());
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load the closeout.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const cashExpected = data?.byMethod.cash ?? 0;
  const counted = cashCounted ? Math.round(Number(cashCounted) * 100) : null;
  const diff = counted !== null ? counted - cashExpected : null;

  return (
    <View>
      <Text style={[type.h1, { marginBottom: 12 }]}>Daily closeout</Text>
      {loading ? (
        <Loading label="Loading today's closeout…" />
      ) : error ? (
        <Text style={{ color: colors.danger, fontWeight: '600' }}>{error}</Text>
      ) : data ? (
        <View>
          <View style={s.card}>
            <Text style={type.h2}>{data.date}</Text>
            <Text style={[type.small, { marginTop: 4 }]}>{data.saleCount} sales today</Text>
            <View style={s.divider} />
            {Object.entries(data.byMethod).map(([method, cents]) => (
              <View key={method} style={s.rowBetween}>
                <Text style={type.body}>{method.replace(/_/g, ' ')}</Text>
                <Text style={type.body}>{money(cents)}</Text>
              </View>
            ))}
            <View style={s.divider} />
            <View style={s.rowBetween}>
              <Text style={type.body}>Refunds</Text>
              <Text style={type.body}>−{money(data.refundsCents)}</Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={type.body}>Tax collected (set aside)</Text>
              <Text style={type.body}>{money(data.taxCents)}</Text>
            </View>
            <View style={[s.rowBetween, { marginTop: 6 }]}>
              <Text style={type.h3}>Net</Text>
              <Text style={type.price}>{money(data.netCents)}</Text>
            </View>
            <Text style={[type.caption, { marginTop: 6 }]}>
              Voided sales today: {data.voidedCount} (excluded from totals)
            </Text>
          </View>

          <View style={s.card}>
            <Text style={type.h2}>Count the drawer</Text>
            <Text style={[type.small, { marginTop: 4 }]}>
              Cash expected in the drawer: {money(cashExpected)} (tax rate {settings.taxRatePct}% — tax is set aside, not profit).
            </Text>
            <TextInput
              style={[s.input, { marginTop: 10 }]}
              value={cashCounted}
              onChangeText={(v) => setCashCounted(v.replace(/[^0-9.]/g, ''))}
              placeholder="Cash counted, e.g. 214.50"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
            />
            {diff !== null && (
              <Text
                style={{
                  marginTop: 10,
                  fontWeight: '700',
                  color: diff === 0 ? colors.teal : colors.danger,
                  fontSize: 16,
                }}
              >
                {diff === 0 ? 'Drawer balances ✓' : diff > 0 ? `Over by ${money(diff)}` : `Short by ${money(-diff)}`}
              </Text>
            )}
          </View>
          <SecondaryButton label="Refresh closeout" onPress={() => void load()} />
        </View>
      ) : null}
    </View>
  );
}
