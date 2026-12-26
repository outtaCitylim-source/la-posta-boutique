// Staff sign-in — PIN 4–8, staff place picker, first use claims the PIN
// via the API. No PIN is ever prefilled or stored in code; the token goes
// to expo-secure-store only. Invite-only: places are created by the owner.
import React, { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api, ApiError, StaffPlace } from '../api';
import { useApp } from '../store';
import { colors, s, type } from '../theme';
import { Loading, PrimaryButton, ScrollScreen, ScreenHeader, SecondaryButton } from '../components/ui';

export default function Login() {
  const { signIn, goBack, apiConfigured } = useApp();
  const [places, setPlaces] = useState<StaffPlace[] | null>(null);
  const [placesLoading, setPlacesLoading] = useState(true);
  const [staffIdText, setStaffIdText] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [pin, setPin] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [claimMode, setClaimMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const list = await api.getStaff();
        if (alive) setPlaces(list.filter((p) => p.active));
      } catch {
        // Staff list needs a session on some backends; fall back to manual ID.
        if (alive) setPlaces(null);
      } finally {
        if (alive) setPlacesLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const staffId = selectedId ?? (staffIdText.trim() ? Number(staffIdText.trim()) : null);
  const pinValid = /^\d{4,8}$/.test(pin);

  const submit = async () => {
    if (!staffId || !pinValid || (claimMode && !/^[A-Za-z0-9_-]{16,128}$/.test(inviteCode))) {
      setError(claimMode ? 'Pick your staff place, enter the invite code, and choose a 4–8 digit PIN.' : 'Pick your staff place and enter your 4–8 digit PIN.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = claimMode
        ? await api.claimStaff(staffId, pin, inviteCode)
        : await api.loginStaff(staffId, pin, 'La Posta app');
      await signIn({ staffId: res.staff.id, name: res.staff.name, role: res.staff.role, token: res.token });
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setError('That place is already claimed. Sign in with its PIN instead.');
        setClaimMode(false);
      } else if (e instanceof ApiError && e.status === 401) {
        setError('Wrong PIN or inactive place. Try again.');
      } else {
        setError(e instanceof ApiError ? e.message : 'Could not sign in. Check the connection and try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollScreen header={<ScreenHeader title="Staff sign-in" onBack={goBack} />}>
      {!apiConfigured && (
        <View style={[s.card, { borderColor: colors.warning }]}>
          <Text style={type.bodySoft}>
            The shop API is not configured on this build yet (EXPO_PUBLIC_API_BASE_URL).
            Staff sign-in needs the live API.
          </Text>
        </View>
      )}

      <Text style={[type.bodySoft, { marginBottom: 12 }]}>
        Staff only. Pick your place, then enter your PIN. First time on a new place?
        Claim it below — you set your own PIN, and it is never shown again.
      </Text>

      {placesLoading ? (
        <Loading label="Loading staff places…" />
      ) : places && places.length > 0 ? (
        <View style={{ marginBottom: 12 }}>
          <Text style={[type.h3, { marginBottom: 8 }]}>Your staff place</Text>
          {places.map((p) => (
            <TouchableOpacity
              key={p.id}
              onPress={() => setSelectedId(p.id)}
              style={[s.card, selectedId === p.id ? { borderColor: colors.hotPink, borderWidth: 2 } : null, { marginBottom: 8 }]}
            >
              <Text style={type.body}>
                {p.name} · {p.role}
                {p.hasPin ? '' : ' · not claimed yet'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <View style={{ marginBottom: 12 }}>
          <Text style={[type.h3, { marginBottom: 8 }]}>Staff place ID</Text>
          <TextInput
            style={s.input}
            placeholder="e.g. 1"
            placeholderTextColor={colors.muted}
            value={staffIdText}
            onChangeText={setStaffIdText}
            keyboardType="number-pad"
          />
          <Text style={[type.caption, { marginTop: 6 }]}>
            Your place ID comes from the owner — it is the number on your staff invite.
          </Text>
        </View>
      )}

      <Text style={[type.h3, { marginBottom: 8 }]}>PIN (4–8 digits)</Text>
      <TextInput
        style={s.input}
        placeholder="••••"
        placeholderTextColor={colors.muted}
        value={pin}
        onChangeText={(v) => setPin(v.replace(/[^0-9]/g, '').slice(0, 8))}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={8}
      />

      {claimMode && (
        <>
          <Text style={[type.h3, { marginTop: 14, marginBottom: 8 }]}>One-time invite code</Text>
          <TextInput
            style={s.input}
            placeholder="Enter the code from the owner"
            placeholderTextColor={colors.muted}
            value={inviteCode}
            onChangeText={setInviteCode}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
        </>
      )}

      <TouchableOpacity
        onPress={() => {
          setClaimMode((v) => !v);
          setError('');
        }}
        style={{ paddingVertical: 12 }}
      >
        <Text style={{ color: colors.hotPinkDark, fontWeight: '600' }}>
          {claimMode ? 'I already have a PIN — sign in instead' : 'First time? Claim this place with a new PIN'}
        </Text>
      </TouchableOpacity>
      {claimMode && (
        <Text style={[type.small, { marginBottom: 8 }]}>
          Claiming sets the PIN for this place. Pick 4–8 digits you will remember — the shop
          cannot show it to you again.
        </Text>
      )}

      {error ? <Text style={{ color: colors.danger, fontWeight: '600' }}>{error}</Text> : null}

      <PrimaryButton
        label={busy ? 'Please wait…' : claimMode ? 'Claim place & sign in' : 'Sign in'}
        onPress={() => void submit()}
        disabled={busy || !apiConfigured}
      />
      <SecondaryButton label="Back to the shop" onPress={goBack} />
    </ScrollScreen>
  );
}
