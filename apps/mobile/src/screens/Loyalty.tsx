// Loyalty — rewards signup with TCPA consent (phone 5% / phone+email 10% /
// share 20%) and reward-code lookup by phone. Consent text, timestamp and
// channel are stored server-side; nothing here invents a reward.
import React, { useState } from 'react';
import { Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api, ApiError, LookupResult } from '../api';
import { useApp } from '../store';
import { fonts, colors, money, s, type } from '../theme';
import { PrimaryButton, ScrollScreen, ScreenHeader, SecondaryButton } from '../components/ui';

export default function Loyalty() {
  const { goBack, staff } = useApp();
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [lookup, setLookup] = useState<LookupResult | null>(null);

  const discountPct = email.trim() ? 10 : 5;

  const signup = async () => {
    if (!phone.trim()) {
      setError('Add your phone number to join.');
      return;
    }
    if (!consent) {
      setError('Please agree to texts about your rewards so we can send your code.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await api.createSignup({ phone: phone.trim(), email: email.trim() || null, marketingConsent: true });
      setResult(`You're in! Your ${res.discountPct}% reward code: ${res.rewardCode}. Show it at the register.`);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not sign up. Please ask in store.');
    } finally {
      setBusy(false);
    }
  };

  const check = async () => {
    if (!phone.trim()) return;
    try {
      const res = await api.lookupCustomer(phone.trim());
      setLookup(res);
      setError('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Lookup failed.');
    }
  };

  return (
    <ScrollScreen header={<ScreenHeader title="Rewards" />}>
      <View style={[s.card, { backgroundColor: colors.tealDark, padding: 0, overflow: 'hidden' }]}>
        <Image source={require('../../assets/western.jpg')} style={{ width: '100%', aspectRatio: 1.9 }} />
        <View style={{ padding: 20 }}>
          <Text style={[type.wordmark, { color: colors.white }]}>La Posta <Text style={{ fontFamily: fonts.display, fontSize: 32, color: colors.tealBright }}>VIP</Text></Text>
          <Text style={[type.body, { color: colors.white }]}>1 point per $1 on cash purchases after discounts, before tax.</Text>
          <View style={[s.rowBetween, { marginVertical: 18 }]}>
            {['1','2','3','4','−$5'].map((label, i) => <View key={label} style={{ width: '18%', maxWidth: 54, aspectRatio: 1, borderRadius: 60, borderWidth: 1, borderColor: colors.white, backgroundColor: i === 4 ? colors.blush : colors.tealDark, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={[type.h3, { color: i === 4 ? colors.hotPinkDark : colors.white }]}>{label}</Text>
            </View>)}
          </View>
          <Text style={[type.h3, { color: colors.white }]}>Up to $5 off every fifth cash purchase</Text>
        </View>
      </View>
      <View style={[s.card, { backgroundColor: colors.blush }]}>
        <Text style={type.h2}>✦  Five tags · 25 extra points</Text>
        <Text style={[type.body, { marginTop: 8 }]}>Post or share on any platform. Tag @laposta and mention you earn points. Show five different links at checkout for staff approval. One bonus per member.</Text>
      </View>
      <Text style={type.h2}>Join free at checkout</Text>
      <Text style={[type.body, { marginVertical: 10 }]}>Give the cashier your name and phone to start earning. Texts are optional.</Text>
      <Text style={[type.h3, { marginBottom: 8 }]}>Join the text list</Text>
      <TextInput
        style={[s.input, { marginBottom: 12 }]}
        placeholder="Phone"
        placeholderTextColor={colors.muted}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <TextInput
        style={[s.input, { marginBottom: 12 }]}
        placeholder="Email (optional — unlocks 10% instead of 5%)"
        placeholderTextColor={colors.muted}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TouchableOpacity onPress={() => setConsent((v) => !v)} style={[s.row, { marginBottom: 4 }]}>
        <View
          style={{
            width: 26,
            height: 26,
            borderRadius: 8,
            borderWidth: 2,
            borderColor: colors.hotPink,
            backgroundColor: consent ? colors.hotPink : colors.white,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 10,
          }}
        >
          {consent && <Text style={{ color: colors.white, fontWeight: '700' }}>✓</Text>}
        </View>
        <Text style={[type.body, { flex: 1 }]}>
          Yes — text me about my rewards and shop news. I can opt out any time by replying STOP.
        </Text>
      </TouchableOpacity>

      {error ? <Text style={{ color: colors.danger, fontWeight: '600', marginTop: 8 }}>{error}</Text> : null}
      {result ? <Text style={{ color: colors.teal, fontWeight: '700', marginTop: 8 }}>{result}</Text> : null}

      <PrimaryButton
        label={busy ? 'Joining…' : `Join — get ${discountPct}% off`}
        onPress={() => void signup()}
        disabled={busy}
      />

      {staff && <View style={[s.card, { marginTop: 20 }]}>
        <Text style={type.h2}>Check my rewards</Text>
        <SecondaryButton label="Look up by phone" onPress={() => void check()} />
        {lookup && (
          <View style={{ marginTop: 10 }}>
            {lookup.customer ? (
              <>
                <Text style={type.body}>
                  {lookup.customer.name ?? 'Customer'} — {(lookup.loyaltyProgressCents / 100).toFixed(2)} points
                </Text>
                <Text style={[type.body, { marginTop: 4 }]}>
                  {Math.max(0, lookup.visits)} / 5 purchases · {lookup.posts} / 5 posts · Reward {money(lookup.unusedRewardCents)}
                </Text>
              </>
            ) : (
              <Text style={type.bodySoft}>No rewards on file for that phone yet.</Text>
            )}
          </View>
        )}
      </View>}

      <SecondaryButton label="Back to the shop" onPress={goBack} />
    </ScrollScreen>
  );
}
