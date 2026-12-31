// People — customers, signups, staff places, and Launch Answers (staff).
// Launch Answers editing is owner-gated; blank answers mean Dana has not
// written them yet — never prefilled with invented wording.
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api, ApiError, Customer, LaunchAnswers, Role, StaffPlace } from '../api';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { Empty, Loading, PrimaryButton, ScrollScreen, SecondaryButton } from '../components/ui';

type Tab = 'customers' | 'staff' | 'answers';

const ANSWER_FIELDS: { key: keyof LaunchAnswers; label: string; hint: string }[] = [
  { key: 'holidayHours', label: 'Holiday hours', hint: 'e.g. Christmas Eve 10–2, closed Christmas Day' },
  { key: 'shippingPolicy', label: 'Shipping', hint: 'How shipping works, if offered' },
  { key: 'returnPolicy', label: 'Returns', hint: 'Return / exchange terms' },
  { key: 'holdPolicy', label: 'Holds', hint: 'How long an item is held' },
  { key: 'privacyUrl', label: 'Privacy URL', hint: 'https://…' },
  { key: 'supportUrl', label: 'Support URL', hint: 'https://…' },
  { key: 'loyaltyWording', label: 'Loyalty wording', hint: 'What customers see about rewards' },
  { key: 'liveSlot', label: 'Live slot', hint: 'When the shop goes live' },
];

export default function People() {
  const { staff, settings } = useApp();
  const [tab, setTab] = useState<Tab>('customers');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [staffPlaces, setStaffPlaces] = useState<StaffPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState<LaunchAnswers>(settings.launchAnswers ?? {});
  const [saving, setSaving] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('staff');

  const isOwner = staff?.role === 'owner';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cs, sp] = await Promise.all([api.getCustomers(), api.getStaff()]);
      setCustomers(cs);
      setStaffPlaces(sp);
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load people.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const saveAnswers = async () => {
    if (!isOwner) return;
    setSaving(true);
    try {
      await api.putLaunchAnswers(answers);
      Alert.alert('Saved', 'Launch Answers saved.');
    } catch (e) {
      Alert.alert('Could not save', e instanceof ApiError ? e.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  };

  const invite = async () => {
    if (!inviteName.trim()) return;
    try {
      await api.inviteStaff(inviteName.trim(), inviteRole);
      setInviteName('');
      await load();
      Alert.alert('Invited', `${inviteName.trim()} can now claim their place with a PIN.`);
    } catch (e) {
      Alert.alert('Could not invite', e instanceof ApiError ? e.message : 'Try again.');
    }
  };

  const toggleActive = async (p: StaffPlace) => {
    try {
      await api.setStaffActive(p.id, !p.active);
      await load();
    } catch (e) {
      Alert.alert('Could not update', e instanceof ApiError ? e.message : 'Try again.');
    }
  };

  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 12 }]}>People</Text>

      <View style={[s.row, { marginBottom: 12 }]}>
        {(['customers', 'staff', 'answers'] as Tab[]).map((t) => (
          <TouchableOpacity key={t} onPress={() => setTab(t)} style={[s.pill, tab === t ? s.pillActive : null]}>
            <Text style={[s.pillText, tab === t ? s.pillTextActive : null]}>
              {t === 'customers' ? 'Customers' : t === 'staff' ? 'Staff' : 'Launch Answers'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <Loading label="Loading people…" />
      ) : error ? (
        <Text style={{ color: colors.danger, fontWeight: '600' }}>{error}</Text>
      ) : tab === 'customers' ? (
        customers.length === 0 ? (
          <Empty label="No customers on file yet." />
        ) : (
          customers.map((c) => (
            <View key={c.id} style={s.card}>
              <View style={s.rowBetween}>
                <Text style={type.h3}>{c.name ?? 'Customer'}</Text>
                {c.vip ? <Text style={{ color: colors.hotPinkDark, fontWeight: '700' }}>VIP</Text> : null}
              </View>
              <Text style={type.bodySoft}>
                {c.phone ?? 'No phone on file'}
                {c.email ? ` · ${c.email}` : ''}
              </Text>
              <Text style={[type.small, { marginTop: 4 }]}>
                La Posta VIP · {((c.loyaltyCents ?? 0) / 100).toFixed(2)} points
                {(c.rewardAvailableCents ?? 0) > 0 ? ` · reward available ${money(c.rewardAvailableCents)}` : ''}
              </Text>
              <Text style={type.caption}>
                Register text opt-in: {c.marketingConsent ? 'yes' : 'no'}
              </Text>
            </View>
          ))
        )
      ) : tab === 'staff' ? (
        <View>
          {staffPlaces.map((p) => (
            <View key={p.id} style={s.card}>
              <View style={s.rowBetween}>
                <Text style={type.h3}>
                  {p.name} · {p.role}
                </Text>
                <Text style={{ color: p.active ? colors.teal : colors.danger, fontWeight: '700' }}>
                  {p.active ? 'Active' : 'Inactive'}
                </Text>
              </View>
              <Text style={type.caption}>
                {p.hasPin ? 'PIN claimed' : 'Not claimed yet'}
                {p.lastLoginAt ? ` · last sign-in ${p.lastLoginAt}` : ''}
              </Text>
              {isOwner && (
                <TouchableOpacity onPress={() => void toggleActive(p)} style={{ paddingVertical: 6 }}>
                  <Text style={{ color: colors.hotPinkDark, fontWeight: '600' }}>
                    {p.active ? 'Deactivate' : 'Activate'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          {isOwner && (
            <View style={s.card}>
              <Text style={type.h2}>Invite staff</Text>
              <TextInput
                style={[s.input, { marginTop: 10 }]}
                placeholder="Name"
                placeholderTextColor={colors.muted}
                value={inviteName}
                onChangeText={setInviteName}
              />
              <View style={[s.row, { marginTop: 10 }]}>
                {(['owner', 'staff', 'consultant'] as Role[]).map((r) => (
                  <TouchableOpacity key={r} onPress={() => setInviteRole(r)} style={[s.pill, inviteRole === r ? s.pillActive : null]}>
                    <Text style={[s.pillText, inviteRole === r ? s.pillTextActive : null]}>{r}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <SecondaryButton label="Send invite" onPress={() => void invite()} />
              <Text style={[type.caption, { marginTop: 8 }]}>
                Invite-only: the new place claims a PIN on first sign-in. No PIN is ever emailed or shown.
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View>
          <Text style={[type.bodySoft, { marginBottom: 12 }]}>
            Dana's words for the shop — holiday hours, shipping, returns, holds, links.
            Blank means Dana has not written it yet. {isOwner ? '' : 'Only the owner can edit these.'}
          </Text>
          {ANSWER_FIELDS.map((f) => (
            <View key={f.key} style={{ marginBottom: 12 }}>
              <Text style={[type.h3, { marginBottom: 6 }]}>{f.label}</Text>
              <TextInput
                style={[s.input, { minHeight: 52 }]}
                placeholder={isOwner ? f.hint : 'Not written yet'}
                placeholderTextColor={colors.muted}
                value={answers[f.key] ?? ''}
                onChangeText={(v) => setAnswers((a) => ({ ...a, [f.key]: v }))}
                editable={isOwner}
                multiline={f.key !== 'privacyUrl' && f.key !== 'supportUrl'}
              />
            </View>
          ))}
          {isOwner && (
            <PrimaryButton label={saving ? 'Saving…' : 'Save Launch Answers'} onPress={() => void saveAnswers()} disabled={saving} />
          )}
        </View>
      )}
    </ScrollScreen>
  );
}
