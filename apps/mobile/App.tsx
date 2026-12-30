// La Posta Boutique — P0 mobile entry.
// State-driven navigator (expo-router stays installed but is NOT used for
// navigation). Customer-first: the app opens DIRECTLY on Shop/Catalog with
// no chooser and no back-office tabs visible. A slim "I work here" link
// opens staff sign-in; signed-in staff get the full tab bar.
import React from 'react';
import { useFonts } from 'expo-font';
import { Platform, SafeAreaView, ScrollView, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { AppProvider, StaffTab, useApp } from './src/store';
import { APP_ENVIRONMENT, APP_ENVIRONMENT_LABEL } from './src/environment';
import { colors, layout, s, type } from './src/theme';
import Catalog from './src/screens/Catalog';
import ProductDetail from './src/screens/ProductDetail';
import Reserve from './src/screens/Reserve';
import Login from './src/screens/Login';
import Loyalty from './src/screens/Loyalty';
import Account from './src/screens/Account';
import Register from './src/screens/Register';
import Orders from './src/screens/Orders';
import People from './src/screens/People';
import Today from './src/screens/Today';
import Products from './src/screens/Products';
import Money from './src/screens/Money';
import Faire from './src/screens/Faire';
import Payments from './src/screens/Payments';
import Guide from './src/screens/Guide';
import { PrimaryButton, ScrollScreen, SecondaryButton } from './src/components/ui';

const TABS: { id: StaffTab; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'shop', label: 'Shop' },
  { id: 'register', label: 'Register' },
  { id: 'orders', label: 'Orders' },
  { id: 'products', label: 'Products' },
  { id: 'people', label: 'People' },
  { id: 'money', label: 'Money' },
  { id: 'faire', label: 'Faire' },
  { id: 'payments', label: 'Payments' },
  { id: 'guide', label: 'Guide' },
];

function EnvironmentBanner() {
  const { apiConnection } = useApp();
  const isProduction = APP_ENVIRONMENT === 'production';
  const apiLabel =
    apiConnection === 'checking'
      ? 'Checking API…'
      : apiConnection === 'live'
        ? 'API connected'
        : apiConnection === 'seed-fallback'
          ? 'Seed preview'
          : apiConnection === 'schema-missing'
            ? 'Database setup required'
            : 'API unavailable';
  return (
    <View
      accessibilityRole="text"
      style={{
        backgroundColor:
          isProduction || apiConnection === 'unavailable' || apiConnection === 'schema-missing'
            ? colors.danger
            : APP_ENVIRONMENT === 'staging'
              ? colors.staging
              : apiConnection === 'live'
                ? colors.ink
                : colors.warning,
        paddingVertical: 4,
        alignItems: 'center',
      }}
    >
      <Text style={{ color: colors.white, fontSize: 12, fontWeight: '800', letterSpacing: 1 }}>
        {APP_ENVIRONMENT_LABEL} · {isProduction ? 'Store build' : 'Development build'} · {apiLabel}
      </Text>
    </View>
  );
}

function OrderPlaced({ orderId }: { orderId: number }) {
  const { navigate, business } = useApp();
  return (
    <ScrollScreen>
      <View style={[s.card, { marginTop: 32, alignItems: 'center' }]}>
        <Text style={{ fontSize: 48 }}>✓</Text>
        <Text style={[type.h1, { marginTop: 12, textAlign: 'center' }]}>Reserved!</Text>
        <Text style={[type.bodySoft, { marginTop: 8, textAlign: 'center' }]}>
          Order #{orderId} is saved. No card was charged — pay when you pick up at
          {'\n'}
          {business.address} ({business.hours}).
        </Text>
        <Text style={[type.small, { marginTop: 8, textAlign: 'center' }]}>
          Bring this order number. Questions? Call {business.phone}.
        </Text>
      </View>
      <PrimaryButton label="Back to the shop" onPress={() => navigate({ name: 'catalog' })} />
      <SecondaryButton label="Join rewards" onPress={() => navigate({ name: 'loyalty' })} />
    </ScrollScreen>
  );
}

/** The customer stack — used by guests and by staff browsing the shop. */
function CustomerStack() {
  const { route } = useApp();
  switch (route.name) {
    case 'product':
      return <ProductDetail productId={route.productId} />;
    case 'reserve':
      return <Reserve productId={route.productId} size={route.size} />;
    case 'orderPlaced':
      return <OrderPlaced orderId={route.orderId} />;
    case 'loyalty':
      return <Loyalty />;
    case 'account':
      return <Account />;
    case 'login':
      return <Login />;
    case 'catalog':
    default:
      return <Catalog />;
  }
}

function StaffTabScreen({ tab }: { tab: StaffTab }) {
  switch (tab) {
    case 'today':
      return <Today />;
    case 'shop':
      return <Catalog />;
    case 'register':
      return <Register />;
    case 'orders':
      return <Orders />;
    case 'products':
      return <Products />;
    case 'people':
      return <People />;
    case 'money':
      return <Money />;
    case 'faire':
      return <Faire />;
    case 'payments':
      return <Payments />;
    case 'guide':
      return <Guide />;
    default:
      return <Today />;
    }
  }

function StaffShell() {
  const { staffTab, setStaffTab, route, staff, signOut } = useApp();
  const { width } = useWindowDimensions();
  // Dana works primarily on Apple hardware: give iPad portrait the full business rail.
  // Android keeps the wider breakpoint so phones do not become a cramped rail in landscape.
  const wide = Platform.OS === 'ios' ? width >= 768 : width >= 900;
  const inCustomerStack = route.name !== 'catalog';

  const rail = wide ? (
    <View
      style={{
        width: layout.businessRailWidth,
        borderRightWidth: 1,
        borderRightColor: colors.border,
        backgroundColor: colors.dark,
        paddingHorizontal: 12,
        paddingTop: 14,
        paddingBottom: 12,
      }}
    >
      <View style={{ paddingHorizontal: 8 }}>
        <Text style={type.wordmark}>La Posta</Text>
        <Text style={{ fontSize: 11, letterSpacing: 2, color: colors.pinkSoft, fontWeight: '800' }}>
          BUSINESS DESK
        </Text>
      </View>
      <ScrollView
        style={{ flex: 1, marginTop: 14 }}
        contentContainerStyle={{ paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        {TABS.map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => setStaffTab(t.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: staffTab === t.id }}
            style={{
              minHeight: 48,
              justifyContent: 'center',
              paddingHorizontal: 14,
              borderRadius: 12,
              marginBottom: 6,
              backgroundColor: staffTab === t.id ? colors.hotPink : colors.blush,
            }}
          >
            <Text
              style={{
                fontSize: 15,
                fontWeight: '700',
                color: staffTab === t.id ? colors.white : colors.hotPinkDark,
              }}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <TouchableOpacity
        onPress={() => void signOut()}
        accessibilityRole="button"
        style={{ paddingHorizontal: 8, paddingVertical: 10 }}
      >
        <Text style={{ fontSize: 13, color: colors.muted, textAlign: 'center' }}>
          Signed in as {staff?.name}
        </Text>
        <Text style={{ fontSize: 13, color: colors.pinkSoft, fontWeight: '700', textAlign: 'center', marginTop: 3 }}>
          Sign out
        </Text>
      </TouchableOpacity>
    </View>
  ) : null;

  return (
    <View style={s.screen}>
      <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}>
        {rail}
        <View style={{ flex: 1 }}>
          {inCustomerStack ? <CustomerStack /> : <StaffTabScreen tab={staffTab} />}
        </View>
      </View>
      {!wide && !inCustomerStack && (
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 8 }}
            style={{
              borderTopWidth: 1,
              borderTopColor: colors.border,
              backgroundColor: colors.dark,
              paddingTop: 8,
              paddingBottom: 10,
            }}
          >
            {TABS.map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => setStaffTab(t.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: staffTab === t.id }}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 999,
                  marginRight: 6,
                  backgroundColor: staffTab === t.id ? colors.hotPink : colors.blush,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '700',
                    color: staffTab === t.id ? colors.white : colors.hotPinkDark,
                  }}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity
            onPress={() => void signOut()}
            accessibilityRole="button"
            style={{ alignSelf: 'center', paddingBottom: 10 }}
          >
            <Text style={{ fontSize: 13, color: colors.muted }}>
              Signed in as {staff?.name} · Sign out
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
function Root() {
  const { staff } = useApp();
  return (
    <SafeAreaView style={s.screen}>
      <EnvironmentBanner />
      <View style={{ flex: 1 }}>
        {staff ? <StaffShell /> : <CustomerStack />}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  const [loaded, error] = useFonts({
    Anton: require('@expo-google-fonts/anton/400Regular/Anton_400Regular.ttf'),
    Archivo: require('@expo-google-fonts/archivo/400Regular/Archivo_400Regular.ttf'),
    ArchivoBold: require('@expo-google-fonts/archivo/700Bold/Archivo_700Bold.ttf'),
    GreatVibes: require('@expo-google-fonts/great-vibes/400Regular/GreatVibes_400Regular.ttf'),
    PinyonScript: require('@expo-google-fonts/pinyon-script/400Regular/PinyonScript_400Regular.ttf'),
  });
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: colors.background }} />;

  return (
    <AppProvider>
      <Root />
    </AppProvider>
  );
}