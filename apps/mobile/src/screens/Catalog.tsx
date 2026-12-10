// Shop / Catalog — the app opens here, customer-first, styled to match Dillon's dark
// La Posta webapp screenshot: black ground, white script, pill
// quick links, hero card, "the racks", black rewards band, visit/FAQ.
// Data from the API; approved seed catalog is the labelled fallback only.
// Prices: null = "Price in store", never invented. Product photos render
// only when the API provides imageUrl; otherwise a labelled placeholder.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, Linking, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Product, SHOP_THE_LOOK } from '../api';
import { useApp } from '../store';
import { colors, money, radius, s, type } from '../theme';
import { Empty, Loading, SeedBanner } from '../components/ui';

const CATEGORIES = ['All', 'Jeans', 'Jackets', 'Boots', 'Tops', 'Sweaters', 'Accessories'];
const REWARDS_TIERS = [
  { label: 'Phone signup', pct: '5% off' },
  { label: 'Phone + email', pct: '10% off' },
  { label: 'Share + tell us', pct: '20% off first order' },
];
type Section = 'racks' | 'app' | 'look' | 'visit';

function Flourish() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 18 }}>
      <View style={{ height: 1, flex: 1, backgroundColor: colors.teal }} />
      <Text style={{ color: colors.hot, fontSize: 18, marginHorizontal: 12 }}>◆</Text>
      <Text style={{ color: colors.tealBright, fontSize: 13, marginHorizontal: 2 }}>◆</Text>
      <Text style={{ color: colors.hot, fontSize: 18, marginHorizontal: 12 }}>◆</Text>
      <View style={{ height: 1, flex: 1, backgroundColor: colors.teal }} />
    </View>
  );
}

export default function Catalog() {
  const { products, productsLoading, usingSeedFallback, navigate, business, settings, staff, refreshCatalog } = useApp();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [looksOpen, setLooksOpen] = useState(true);
  const [faqOpen, setFaqOpen] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const sectionY = useRef<Partial<Record<Section, number>>>({});
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(24)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();
  }, [fade, rise]);
  const scrollTo = (section: Section) => {
    const y = sectionY.current[section];
    if (y !== undefined) scrollRef.current?.scrollTo({ y: Math.max(0, y - 8), animated: true });
  };
  const markSection = (section: Section) => (e: { nativeEvent: { layout: { y: number } } }) => {
    sectionY.current[section] = e.nativeEvent.layout.y;
  };
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.sizes.some((size) => size.toLowerCase() === q);
    });
  }, [products, category, query]);
  const answers = settings.launchAnswers;
  const faqItems: { q: string; a: string | null }[] = [
    { q: 'Holiday hours', a: answers?.holidayHours ?? null },
    { q: 'Shipping', a: answers?.shippingPolicy ?? null },
    { q: 'Returns', a: answers?.returnPolicy ?? null },
    { q: 'Holds', a: answers?.holdPolicy ?? null },
  ];
  const callStore = () => { void Linking.openURL(`tel:${business.phone.replace(/[^0-9+]/g, '')}`); };
  const quickLinks: { label: string; primary?: boolean; onPress: () => void }[] = [
    { label: 'Shop the Racks', primary: true, onPress: () => scrollTo('racks') },
    { label: 'Get the App', onPress: () => scrollTo('app') },
    { label: 'Shop the Look', onPress: () => { setLooksOpen(true); scrollTo('look'); } },
    { label: 'Visit Us', onPress: () => scrollTo('visit') },
    { label: 'Call the Store', onPress: callStore },
  ];

  return (
    <ScrollView ref={scrollRef} style={[s.scroll, { backgroundColor: colors.dark }]} contentContainerStyle={{ paddingBottom: 32, backgroundColor: colors.dark }}>
      <View style={{ backgroundColor: '#000000', paddingHorizontal: 20, paddingVertical: 18 }}>
        <Text style={{ color: colors.white, fontSize: 14, fontWeight: '800', letterSpacing: 2, textAlign: 'center', lineHeight: 21 }}>
          NOW AS AN INSTALLABLE WEB APP FOR IPHONE &amp; ANDROID — <Text style={{ color: colors.tealBright }}>LA POSTA BOUTIQUE</Text> · POST, TEXAS
        </Text>
      </View>
      <Animated.View style={{ paddingHorizontal: 16, opacity: fade, transform: [{ translateY: rise }] }}>
        <View style={{ alignItems: 'center', paddingTop: 26, paddingBottom: 4 }}>
          <Text style={type.wordmark}>La Posta<Text style={{ color: colors.hot }}>.</Text></Text>
          <Text style={{ fontSize: 14, letterSpacing: 5, color: colors.pinkSoft, fontWeight: '800', marginTop: 2, textAlign: 'center' }}>BOUTIQUE · POST, TEXAS</Text>
          <Text style={{ fontSize: 17, color: colors.greyText, marginTop: 12, textAlign: 'center', lineHeight: 24 }}>
            {business.address} · Open {business.hours}{'\n'}
            <Text style={{ color: colors.tealBright, fontWeight: '800' }}>{business.phone}</Text>
          </Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 14, marginBottom: 6 }}>
          {quickLinks.map((link) => (
            <TouchableOpacity key={link.label} onPress={link.onPress} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 20, borderRadius: radius.pill, marginHorizontal: 4, marginBottom: 10, shadowColor: link.primary ? colors.hot : colors.white, shadowOpacity: link.primary ? 0.65 : 0.18, shadowRadius: link.primary ? 16 : 6, shadowOffset: { width: 0, height: 0 }, elevation: link.primary ? 8 : 2, backgroundColor: link.primary ? colors.hot : '#000000', borderWidth: 2, borderColor: link.primary ? colors.hot : colors.white }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: colors.white }}>{link.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <SeedBanner />
        <View style={{ backgroundColor: colors.ink, borderRadius: 24, borderWidth: 3, borderColor: colors.tealBright, padding: 10, marginTop: 10, marginBottom: 24, shadowColor: colors.tealBright, shadowOpacity: 0.55, shadowRadius: 22, shadowOffset: { width: 0, height: 0 }, elevation: 12 }}>
          <Image source={require('../../assets/shop-table-hero.jpg')} accessibilityLabel="Inside La Posta Boutique: a mannequin in a printed kimono and turquoise jewelry, with tooled-leather handbags and lace-up boots" style={{ width: '100%', height: 280, borderRadius: 18 }} resizeMode="cover" />
          <Text style={{ color: colors.white, fontSize: 18, lineHeight: 26, textAlign: 'center', paddingHorizontal: 12, paddingVertical: 16 }}>This week&apos;s table at the shop — kimonos, boots, bags &amp; turquoise. Come see it in person!</Text>
        </View>
        <Text style={[type.sectionScript, { textAlign: 'center', marginBottom: 6 }]}>welcome in, y&apos;all</Text>
        <Text style={{ color: colors.white, fontSize: 38, lineHeight: 42, fontWeight: '900', textAlign: 'center', letterSpacing: 0.5, marginBottom: 28, textShadowColor: 'rgba(255,46,126,0.45)', textShadowRadius: 18, textShadowOffset: { width: 0, height: 0 } }}>BOOTS, DENIM &amp; TURQUOISE — STRAIGHT FROM POST, TEXAS</Text>
        <Flourish />
        <View onLayout={markSection('racks')}>
          <Text style={type.sectionScript}>the racks</Text>
          <Text style={[type.display, { color: colors.white }]}>EVERYTHING IN THE SHOP</Text>
          <Text style={{ color: colors.greyText, fontSize: 16, marginTop: 8, lineHeight: 23 }}>Real pieces, real stock — straight from the store&apos;s own list. Most pieces are priced in the store; call Dana and she&apos;ll give you the price and hold your size.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 16 }}>
            {CATEGORIES.map((c) => {
              const active = category === c;
              return (
                <TouchableOpacity key={c} onPress={() => setCategory(c)} accessibilityRole="button" accessibilityState={{ selected: active }} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 18, borderRadius: radius.pill, marginRight: 8, marginBottom: 10, backgroundColor: active ? colors.hot : '#000000', borderWidth: 2, borderColor: active ? colors.hot : colors.white }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', letterSpacing: 1, color: colors.white }}>{c.toUpperCase()}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={[type.h3, { marginTop: 6, marginBottom: 8, color: colors.white }]}>Looking for something?</Text>
          <TextInput value={query} onChangeText={setQuery} placeholder="Try “boots”, “jacket”, “belt”…" placeholderTextColor={colors.muted} autoCapitalize="none" autoCorrect={false} returnKeyType="search" accessibilityLabel="Search the racks" style={{ minHeight: 52, borderWidth: 1.5, borderColor: colors.tealBright, borderRadius: radius.pill, backgroundColor: colors.darkCard, paddingHorizontal: 20, fontSize: 16, color: colors.white, marginBottom: 16 }} />
          {productsLoading ? <Loading label="Loading the shop…" /> : filtered.length === 0 ? <Empty label="Nothing matches that yet. Try another word, or call the store." /> : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {filtered.map((product) => <ProductCard key={String(product.id)} product={product} />)}
            </View>
          )}
          <TouchableOpacity onPress={() => void refreshCatalog()} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 }}>
            <Text style={{ color: colors.tealBright, fontWeight: '700', fontSize: 15 }}>{usingSeedFallback ? 'Retry live catalog' : 'Refresh catalog'}</Text>
          </TouchableOpacity>
        </View>
        <View onLayout={markSection('app')} style={[s.card, { marginTop: 16, backgroundColor: colors.darkCard, borderColor: colors.teal }]}>
          <Text style={type.sectionScript}>keep us close</Text>
          <Text style={[type.display, { color: colors.white }]}>GET THE APP</Text>
          <Text style={{ color: colors.greyText, fontSize: 16, marginTop: 8, lineHeight: 23 }}>You&apos;re in the La Posta app now. Keep it on your home screen so the racks, rewards, and hold list are one tap away.</Text>
        </View>
        <View onLayout={markSection('look')} style={[s.card, { backgroundColor: colors.darkCard, borderColor: colors.teal }]}>
          <Text style={type.sectionScript}>put together</Text>
          <Text style={[type.display, { color: colors.white }]}>SHOP THE LOOK</Text>
          <Text style={{ color: colors.greyText, fontSize: 14, marginTop: 6 }}>Outfits put together from the shop floor. Photos coming soon from Dana.</Text>
          <TouchableOpacity onPress={() => setLooksOpen((v) => !v)} style={[s.secondaryButton, { marginTop: 12 }]} accessibilityRole="button"><Text style={s.secondaryButtonText}>{looksOpen ? 'Hide looks' : 'See 4 looks'}</Text></TouchableOpacity>
          {looksOpen && SHOP_THE_LOOK.map((look) => (
            <View key={look.name} style={{ marginTop: 14 }}>
              <Text style={[type.h3, { color: colors.white }]}>{look.name}</Text>
              {look.productNames.map((name) => {
                const p = products.find((x) => x.name === name);
                return (
                  <TouchableOpacity key={name} disabled={!p} onPress={() => p && navigate({ name: 'product', productId: p.id })} style={{ minHeight: 44, justifyContent: 'center' }}>
                    <Text style={{ fontSize: 16, color: p ? colors.pinkSoft : colors.greyText }}>• {name}{p ? (p.priceCents !== null ? ` — ${money(p.priceCents)}` : ' — Price in store') : ' — not in catalog'}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </Animated.View>
      <View style={{ backgroundColor: '#000000', paddingHorizontal: 20, paddingVertical: 30, marginTop: 8, borderTopWidth: 2, borderBottomWidth: 2, borderColor: colors.hot, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,46,126,0.16)', top: -110, right: -70 }} />
        <View style={{ position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(67,224,203,0.14)', bottom: -100, left: -60 }} />
        <Text style={[type.sectionScript, { color: colors.tealBright }]}>rewards</Text>
        <Text style={[type.display, { color: colors.white }]}>LA POSTA REWARDS</Text>
        <Text style={{ color: colors.blush, fontSize: 16, lineHeight: 23, marginTop: 8 }}>Earn $5 for every $100 you spend ($10 per $100 for VIP). Sign up in store or below.</Text>
        {REWARDS_TIERS.map((t) => (
          <View key={t.label} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(253,238,242,0.25)' }}>
            <Text style={{ color: colors.white, fontSize: 16, flex: 1 }}>{t.label}</Text>
            <Text style={{ color: colors.tealBright, fontSize: 16, fontWeight: '800' }}>{t.pct}</Text>
          </View>
        ))}
        <TouchableOpacity onPress={() => navigate({ name: 'loyalty' })} style={[s.primaryButton, { marginTop: 18, backgroundColor: colors.hot }]} accessibilityRole="button"><Text style={s.primaryButtonText}>Join rewards</Text></TouchableOpacity>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <View onLayout={markSection('visit')} style={[s.card, { marginTop: 20, backgroundColor: colors.darkCard, borderColor: colors.teal }]}>
          <Text style={type.sectionScript}>come see us</Text>
          <Text style={[type.display, { color: colors.white }]}>VISIT US</Text>
          <Text style={{ color: colors.greyText, fontSize: 16, marginTop: 8, lineHeight: 23 }}>{business.address}{'\n'}Open {business.hours}{'\n'}<Text style={{ color: colors.tealBright, fontWeight: '800' }}>{business.phone}</Text></Text>
          <TouchableOpacity onPress={callStore} style={[s.secondaryButton, { marginTop: 12 }]}><Text style={s.secondaryButtonText}>Call the Store</Text></TouchableOpacity>
          <Text style={[type.h2, { marginTop: 20, color: colors.white }]}>Good to know</Text>
          <TouchableOpacity onPress={() => setFaqOpen((v) => !v)} style={[s.secondaryButton, { marginTop: 10 }]} accessibilityRole="button"><Text style={s.secondaryButtonText}>{faqOpen ? 'Hide questions' : 'Questions & answers'}</Text></TouchableOpacity>
          {faqOpen && (
            <View style={{ marginTop: 8 }}>
              {faqItems.map((f) => (
                <View key={f.q} style={{ paddingVertical: 6 }}>
                  <Text style={[type.h3, { color: colors.white }]}>{f.q}</Text>
                  <Text style={{ color: colors.greyText, fontSize: 16 }}>{f.a ?? `Ask in store — call us at ${business.phone}.`}</Text>
                </View>
              ))}
              <Text style={{ color: colors.greyText, fontSize: 13, marginTop: 8, lineHeight: 19 }}>Facebook: LapostaBoutique · Instagram: @boutiquelaposta · TikTok: @LaPostaBoutique</Text>
            </View>
          )}
        </View>
        <View style={{ alignItems: 'center', paddingVertical: 18 }}>
          <Text style={[type.wordmark, { fontSize: 34 }]}>La Posta<Text style={{ color: colors.hot }}>.</Text></Text>
          <Text style={{ color: colors.greyText, fontSize: 13, marginTop: 4, textAlign: 'center', lineHeight: 19 }}>{business.address} · {business.hours}{'\n'}{business.phone}</Text>
          {staff ? <Text style={{ fontSize: 14, color: colors.tealBright, fontWeight: '700', marginTop: 10 }}>Signed in as {staff.name} ({staff.role})</Text> : null}
        </View>
      </View>
    </ScrollView>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { navigate } = useApp();
  const lowStock = product.stock >= 1 && product.stock <= 3;
  return (
    <TouchableOpacity onPress={() => navigate({ name: 'product', productId: product.id })} accessibilityRole="button" accessibilityLabel={`${product.name}, ${product.priceCents !== null ? money(product.priceCents) : 'price in store'}`} style={{ width: '48.5%', backgroundColor: colors.blush, borderRadius: radius.card, borderWidth: 1.5, borderColor: colors.pinkSoft, marginBottom: 14, overflow: 'hidden', shadowColor: colors.hot, shadowOpacity: 0.28, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 5 }}>
      {product.imageUrl ? (
        <Image source={{ uri: product.imageUrl }} accessibilityLabel={`${product.name} photo`} style={{ width: '100%', height: 150 }} resizeMode="cover" />
      ) : (
        <View style={{ height: 150, backgroundColor: colors.blush, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}>
          <Text style={[type.sectionScript, { fontSize: 26, textAlign: 'center' }]}>La Posta</Text>
          <Text style={[type.caption, { marginTop: 6 }]}>Photo coming soon</Text>
        </View>
      )}
      <View style={{ padding: 12, backgroundColor: colors.blush }}>
        <Text style={{ fontFamily: type.scriptName.fontFamily, fontSize: 24, lineHeight: 28, color: colors.ink }} numberOfLines={2}>{product.name}</Text>
        <View style={{ alignSelf: 'flex-start', backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, marginTop: 4 }}><Text style={{ color: colors.tealBright, fontSize: 11, fontWeight: '800', letterSpacing: 1 }}>{product.category.toUpperCase()}</Text></View>
        <Text style={{ fontSize: 13, color: colors.inkSoft, marginTop: 4 }}>Sizes: {product.sizes.join(', ')}</Text>
        {product.priceCents !== null ? <Text style={[type.price, { marginTop: 6 }]}>{money(product.priceCents)}</Text> : <Text style={[type.priceMissing, { marginTop: 6 }]}>Price in store</Text>}
        {lowStock && <Text style={[s.badgeLow, { marginTop: 4 }]}>Only {product.stock} left!</Text>}
        {product.stock === 0 && <Text style={{ color: colors.danger, fontSize: 13, fontWeight: '700', marginTop: 4 }}>Sold out</Text>}
      </View>
    </TouchableOpacity>
  );
}
