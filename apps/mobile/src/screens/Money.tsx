// Money — Books breakdown (operational reporting only, P0), recent sales
// with receipts, and refunds/voids (owner/consultant only). No full
// accounting — Books exports stay operational reporting.
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text, TextInput, View } from 'react-native';
import { api, ApiError, BooksSummary, Sale } from '../api';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { Empty, Loading, ScrollScreen, SecondaryButton } from '../components/ui';
import Closeout from './Closeout';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
function monthStartIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

export default function Money() {
  const { staff } = useApp();
  const [start, setStart] = useState(monthStartIso());
  const [end, setEnd] = useState(todayIso());
  const [summary, setSummary] = useState<BooksSummary | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refundFor, setRefundFor] = useState<number | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [showCloseout, setShowCloseout] = useState(false);

  const canRefundVoid = staff?.role === 'owner' || staff?.role === 'consultant';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [books, ss] = await Promise.all([api.getBooks(start, end), api.getSales()]);
      setSummary(books.summary);
      setSales(ss);
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load money.');
    } finally {
      setLoading(false);
    }
  }, [start, end]);

  useEffect(() => {
    void load();
  }, [load]);

  const doRefund = async (sale: Sale) => {
    const cents = Math.round(Number(refundAmount) * 100);
    if (!cents || cents < 1 || cents > sale.totalCents) {
      Alert.alert('Refund amount', `Enter an amount from $0.01 to ${money(sale.totalCents)}.`);
      return;
    }
    try {
      await api.refundSale(sale.id, cents);
      setRefundFor(null);
      setRefundAmount('');
      await load();
      Alert.alert('Refunded', `${money(cents)} refunded on ${sale.receiptNumber}.`);
    } catch (e) {
      Alert.alert('Could not refund', e instanceof ApiError ? e.message : 'Try again.');
    }
  };

  const doVoid = (sale: Sale) => {
    Alert.alert('Void sale?', `${sale.receiptNumber} will be voided and its stock restored.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Void',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await api.voidSale(sale.id, 'Voided at register');
              await load();
            } catch (e) {
              Alert.alert('Could not void', e instanceof ApiError ? e.message : 'Try again.');
            }
          })();
        },
      },
    ]);
  };

  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 12 }]}>Money</Text>

      {/* Daily closeout lives here (Money tab) — by-method totals + drawer count. */}
      {showCloseout ? (
        <View>
          <Closeout />
          <SecondaryButton label="Back to Money" onPress={() => setShowCloseout(false)} />
        </View>
      ) : (
        <SecondaryButton label="Daily closeout" onPress={() => setShowCloseout(true)} />
      )}

      <View style={[s.card, { marginTop: 12 }]}>
        <Text style={type.h2}>Books (operational reporting)</Text>
        <View style={[s.row, { marginTop: 10 }]}>
          <TextInput
            style={[s.input, { flex: 1, marginRight: 8 }]}
            value={start}
            onChangeText={setStart}
            placeholder="Start YYYY-MM-DD"
            placeholderTextColor={colors.muted}
          />
          <TextInput
            style={[s.input, { flex: 1 }]}
            value={end}
            onChangeText={setEnd}
            placeholder="End YYYY-MM-DD"
            placeholderTextColor={colors.muted}
          />
        </View>
        {loading ? (
          <Loading label="Loading books…" />
        ) : summary ? (
          <View style={{ marginTop: 10 }}>
            <View style={s.rowBetween}>
              <Text style={type.body}>Sales</Text>
              <Text style={type.body}>{money(summary.salesCents)}</Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={type.body}>Expenses</Text>
              <Text style={type.body}>−{money(summary.expensesCents)}</Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={type.body}>Refunds</Text>
              <Text style={type.body}>−{money(summary.refundsCents)}</Text>
            </View>
            <View style={s.rowBetween}>
              <Text style={type.body}>Tax collected</Text>
              <Text style={type.body}>{money(summary.taxCents)}</Text>
            </View>
            <Text style={[type.caption, { marginTop: 8 }]}>
              Full CSVs (sales / expenses / summary) come from the API Books export. This is
              operational reporting, not full accounting.
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={[type.h2, { marginBottom: 10 }]}>Recent sales</Text>
      {error ? <Text style={{ color: colors.danger, fontWeight: '600' }}>{error}</Text> : null}
      {sales.length === 0 && !loading ? (
        <Empty label="No sales yet." />
      ) : (
        sales.slice(0, 20).map((sale) => (
          <View key={sale.id} style={s.card}>
            <View style={s.rowBetween}>
              <Text style={type.h3}>{sale.receiptNumber}</Text>
              <Text style={type.price}>{money(sale.totalCents)}</Text>
            </View>
            <Text style={[type.bodySoft, { marginTop: 2 }]}>
              {sale.method.replace(/_/g, ' ')} · {sale.paymentStatus} · {sale.status}
            </Text>
            {sale.items.map((it, i) => (
              <Text key={i} style={[type.small, { marginTop: 2 }]}>
                • {it.productName} {it.size ? `· ${it.size}` : ''} × {it.qty}
              </Text>
            ))}
            {canRefundVoid && sale.paymentStatus !== 'voided' && sale.paymentStatus !== 'refunded' && (
              <View style={[s.row, { marginTop: 10 }]}>
                {refundFor === sale.id ? (
                  <View style={[s.row, { flex: 1 }]}>
                    <TextInput
                      style={[s.input, { flex: 1, marginRight: 8 }]}
                      value={refundAmount}
                      onChangeText={(v) => setRefundAmount(v.replace(/[^0-9.]/g, ''))}
                      placeholder="Refund $"
                      placeholderTextColor={colors.muted}
                      keyboardType="decimal-pad"
                    />
                    <SecondaryButton label="Confirm" onPress={() => void doRefund(sale)} />
                  </View>
                ) : (
                  <>
                    <SecondaryButton label="Refund" onPress={() => setRefundFor(sale.id)} />
                    <SecondaryButton label="Void" onPress={() => doVoid(sale)} />
                  </>
                )}
              </View>
            )}
          </View>
        ))
      )}
      <SecondaryButton label="Refresh" onPress={() => void load()} />
    </ScrollScreen>
  );
}
