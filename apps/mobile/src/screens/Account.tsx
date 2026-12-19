// Account — customer account & staff profile. Customers see the shop's
// contact details and their rewards entry point; staff see their session
// and can sign out (token is cleared from SecureStore).
import React from 'react';
import { Text, View } from 'react-native';
import { useApp } from '../store';
import { s, type } from '../theme';
import { PrimaryButton, ScrollScreen, SecondaryButton } from '../components/ui';

export default function Account() {
  const { staff, signOut, navigate, business, goBack } = useApp();

  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 12 }]}>Account</Text>

      <View style={s.card}>
        <Text style={type.h2}>{business.name}</Text>
        <Text style={[type.bodySoft, { marginTop: 6 }]}>{business.address}</Text>
        <Text style={[type.bodySoft, { marginTop: 2 }]}>{business.phone}</Text>
        <Text style={[type.bodySoft, { marginTop: 2 }]}>{business.email}</Text>
        <Text style={[type.bodySoft, { marginTop: 2 }]}>Hours: {business.hours}</Text>
      </View>

      {staff ? (
        <View style={s.card}>
          <Text style={type.h2}>Signed in</Text>
          <Text style={[type.body, { marginTop: 6 }]}>
            {staff.name} · {staff.role}
          </Text>
          <Text style={[type.small, { marginTop: 4 }]}>
            Your sign-in stays on this device for 30 days unless you sign out.
          </Text>
          <PrimaryButton label="Sign out" onPress={() => void signOut()} />
        </View>
      ) : (
        <View style={s.card}>
          <Text style={type.h2}>Your account</Text>
          <Text style={[type.bodySoft, { marginTop: 6 }]}>
            No account needed to browse or reserve. Join rewards to earn $5 per $100 spent.
          </Text>
          <SecondaryButton label="Join rewards" onPress={() => navigate({ name: 'loyalty' })} />
          <SecondaryButton label="I work here — Staff sign-in" onPress={() => navigate({ name: 'login' })} />
        </View>
      )}

      <SecondaryButton label="Back to the shop" onPress={goBack} />
    </ScrollScreen>
  );
}
