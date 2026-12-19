// Today — staff home: dashboard summary + launch-readiness blockers with
// tap-through targets. Data from the API only.
import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { api, ApiError, Dashboard, LaunchReadiness } from '../api';
import { useApp, StaffTab } from '../store';
import { colors, money, s, type } from '../theme';
import { Empty, Loading, ScrollScreen, SecondaryButton } from '../components/ui';

const TAB_FOR_BLOCKER: Record<string, StaffTab> = {
  products: 'products',
  people: 'people',
  payments: 'payments',
  money: 'money',
};

export default function Today() {
  const { staff, setStaffTab, navigate } = useApp();
  const [dash, setDash] = useState<Dashboard | null>(null);
  const [readiness, setReadiness] = useState<LaunchReadiness | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [d, r] = await Promise.all([api.getDashboard(), api.getLaunchReadiness()]);
      setDash(d);
      setReadiness(r);
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load today.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 4 }]}>Today</Text>
      <Text style={[type.small, { marginBottom: 12 }]}>
        Good to see you, {staff?.name}. Here is where the shop stands.
      </Text>

      {loading ? (
        <Loading label="Loading today…" />
      ) : error ? (
        <Text style={{ color: colors.danger, fontWeight: '600' }}>{error}</Text>
      ) : (
        <View>
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            <StatCard label="Today's sales" value={dash ? money(dash.todaySalesCents) : '—'} />
            <StatCard label="Sales today" value={dash ? String(dash.todaySaleCount) : '—'} />
            <StatCard label="Open orders" value={dash ? String(dash.openOrders) : '—'} />
            <StatCard label="Low stock" value={dash ? String(dash.lowStockCount) : '—'} />
            <StatCard label="Unpriced items" value={dash ? String(dash.unpricedCount) : '—'} />
          </View>

          <View style={s.card}>
            <Text style={type.h2}>Launch readiness</Text>
            {readiness && readiness.blockers.length === 0 ? (
              <Text style={[type.body, { color: colors.teal, fontWeight: '700', marginTop: 8 }]}>
                All launch blockers cleared ✓
              </Text>
            ) : (
              readiness?.blockers.map((b) => (
                <TouchableOpacity
                  key={b.label}
                  onPress={() => {
                    const tab = TAB_FOR_BLOCKER[b.target];
                    if (tab) setStaffTab(tab);
                  }}
                  style={{ paddingVertical: 8 }}
                >
                  <Text style={{ fontSize: 16, color: colors.hotPinkDark, fontWeight: '600' }}>
                    • {b.label} — tap to fix ›
                  </Text>
                </TouchableOpacity>
              ))
            )}
            {readiness && readiness.ready.length > 0 && (
              <View style={{ marginTop: 8 }}>
                <Text style={type.h3}>Ready</Text>
                {readiness.ready.map((r) => (
                  <Text key={r} style={[type.bodySoft, { marginTop: 2 }]}>✓ {r}</Text>
                ))}
              </View>
            )}
            <Text style={[type.caption, { marginTop: 8 }]}>
              Inventory ledger: {readiness?.ledgerBalanced ? 'balanced ✓' : 'needs review'}
            </Text>
          </View>

          <SecondaryButton label="Open the register" onPress={() => setStaffTab('register')} />
          <SecondaryButton label="See orders" onPress={() => setStaffTab('orders')} />
          <SecondaryButton label="Browse the shop as a customer" onPress={() => navigate({ name: 'catalog' })} />
        </View>
      )}
      {!loading && (
        <TouchableOpacity onPress={() => void load()} style={{ alignSelf: 'center', paddingVertical: 8 }}>
          <Text style={{ color: colors.hotPinkDark, fontWeight: '600' }}>Refresh</Text>
        </TouchableOpacity>
      )}
      {dash === null && !loading && !error && <Empty label="No dashboard data yet." />}
    </ScrollScreen>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        minWidth: '45%',
        backgroundColor: colors.card,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 14,
        margin: 4,
      }}
    >
      <Text style={[type.caption, { marginBottom: 4 }]}>{label}</Text>
      <Text style={{ fontSize: 20, fontWeight: '700', color: colors.ink }}>{value}</Text>
    </View>
  );
}
