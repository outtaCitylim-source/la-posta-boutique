// Shop / Catalog — the app opens here, customer-first, styled to match the
// La Posta staging webapp: black announcement bar, script wordmark, pill
// quick links, hero card, "the racks", black rewards band, visit/FAQ.
// Data from the API; approved seed catalog is the labelled fallback only.
// Prices: null = "Price in store", never invented. Product photos render
// only when the API provides imageUrl; otherwise a labelled placeholder.
import React, { useMemo, useRef, useState } from 'react';
import { Image, Linking, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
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

export default function Catalog() {
  const { products, productsLoading, usingSeedFallback, navigate, business, settings, staff, refreshCatalog } = useApp();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [looksOpen, setLooksOpen] = useState(true);
  const [faqOpen, setFaqOpen] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const sectionY = useRef<Partial<Record<Section, number>>>({});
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
    <ScrollView ref={scrollRef} style={s.scroll} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ backgroundColor: colors.ink, paddingHorizontal: 20, paddingVertical: 14 }}>
        <Text style={{ color: colors.white, fontSize: 14, fontWeight: '800', letterSpacing: 2, textAlign: 'center', lineHeight: 21 }}>
          NOW AS AN APP FOR IPHONE &amp; ANDROID — <Text style={{ color: colors.tealBright }}>LA POSTA BOUTIQUE</Text> · POST, TEXAS
        </Text>
      </View>
      <View style={{ paddingHorizontal: 16 }}>
        <View style={{ alignItems: 'center', paddingTop: 22, paddingBottom: 4 }}>
          <Text style={type.wordmark}>La Posta<Text style={{ color: colors.hot }}>.</Text></Text>
          <Text style={{ fontSize: 14, letterSpacing: 4, color: colors.hotPinkDark, fontWeight: '800', marginTop: 2, textAlign: 'center' }}>BOUTIQUE · POST, TEXAS</Text>
          <Text style={[type.small, { marginTop: 10, textAlign: 'center', fontStyle: 'italic' }]}>“In order to be irreplaceable one must be different.” — Coco Chanel</Text>
          <Text style={{ fontSize: 16, color: colors.inkSoft, marginTop: 10, textAlign: 'center', lineHeight: 23 }}>
            {business.address} · Open {business.hours}{'\n'}
            <Text style={{ color: colors.tealDark, fontWeight: '800' }}>{business.phone}</Text>
          </Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 14, marginBottom: 6 }}>
          {quickLinks.map((link) => (
            <TouchableOpacity key={link.label} onPress={link.onPress} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 20, borderRadius: radius.pill, marginHorizontal: 4, marginBottom: 10, backgroundColor: link.primary ? colors.hot : colors.white, borderWidth: 2, borderColor: link.primary ? colors.hot : colors.ink }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: link.primary ? colors.white : colors.ink }}>{link.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <SeedBanner />
        <View style={{ backgroundColor: colors.ink, borderRadius: 24, borderWidth: 3, borderColor: colors.teal, padding: 10, marginTop: 8, marginBottom: 24 }}>
          <Image source={require('../../assets/icon.png')} accessibilityLabel="La Posta turquoise belt buckle sign" style={{ width: '100%', height: 280, borderRadius: 18 }} resizeMode="cover" />
          <Text style={{ color: colors.white, fontSize: 18, lineHeight: 26, textAlign: 'center', paddingHorizontal: 12, paddingVertical: 16 }}>This week&apos;s table at the shop — come see it in person!</Text>
        </View>
        <View onLayout={markSection('racks')}>
          <Text style={type.sectionScript}>the racks</Text>
          <Text style={type.display}>EVERYTHING IN THE SHOP</Text>
          <Text style={[type.bodySoft, { marginTop: 8, lineHeight: 23 }]}>Real pieces, real stock — straight from the store&apos;s own list. Most pieces are priced in the store; call Dana and she&apos;ll give you the price and hold your size.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 16 }}>
            {CATEGORIES.map((c) => {
              const active = category === c;
              return (
                <TouchableOpacity key={c} onPress={() => setCategory(c)} accessibilityRole="button" accessibilityState={{ selected: active }} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 18, borderRadius: radius.pill, marginRight: 8, marginBottom: 10, backgroundColor: active ? colors.hot : colors.white, borderWidth: 2, borderColor: active ? colors.hot : colors.ink }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', letterSpacing: 1, color: active ? colors.white : colors.ink }}>{c.toUpperCase()}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={[type.h3, { marginTop: 6, marginBottom: 8 }]}>Looking for something?</Text>
          <TextInput value={query} onChangeText={setQuery} placeholder="Try “boots”, “jacket”, “belt”…" placeholderTextColor={colors.muted} autoCapitalize="none" autoCorrect={false} returnKeyType="search" accessibilityLabel="Search the racks" style={{ minHeight: 52, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.pill, backgroundColor: colors.white, paddingHorizontal: 20, fontSize: 16, color: colors.ink, marginBottom: 16 }} />
          {productsLoading ? <Loading label="Loading the shop…" /> : filtered.length === 0 ? <Empty label="Nothing matches that yet. Try another word, or call the store." /> : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {filtered.map((product) => <ProductCard key={String(product.id)} product={product} />)}
            </View>
          )}
          <TouchableOpacity onPress={() => void refreshCatalog()} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 }}>
            <Text style={{ color: colors.hotPinkDark, fontWeight: '700', fontSize: 15 }}>{usingSeedFallback ? 'Retry live catalog' : 'Refresh catalog'}</Text>
          </TouchableOpacity>
        </View>
        <View onLayout={markSection('app')} style={[s.card, { marginTop: 16 }]}>
          <Text style={type.sectionScript}>keep us close</Text>
          <Text style={type.display}>GET THE APP</Text>
          <Text style={[type.bodySoft, { marginTop: 8, lineHeight: 23 }]}>You&apos;re in the La Posta app now. Keep it on your home screen so the racks, rewards, and hold list are one tap away.</Text>
        </View>
        <View onLayout={markSection('look')} style={s.card}>
          <Text style={type.sectionScript}>put together</Text>
          <Text style={type.display}>SHOP THE LOOK</Text>
          <Text style={[type.small, { marginTop: 6 }]}>Outfits put together from the shop floor. Photos coming soon from Dana.</Text>
          <TouchableOpacity onPress={() => setLooksOpen((v) => !v)} style={[s.secondaryButton, { marginTop: 12 }]} accessibilityRole="button"><Text style={s.secondaryButtonText}>{looksOpen ? 'Hide looks' : 'See 4 looks'}</Text></TouchableOpacity>
          {looksOpen && SHOP_THE_LOOK.map((look) => (
            <View key={look.name} style={{ marginTop: 14 }}>
              <Text style={type.h3}>{look.name}</Text>
              {look.productNames.map((name) => {
                const p = products.find((x) => x.name === name);
                return (
                  <TouchableOpacity key={name} disabled={!p} onPress={() => p && navigate({ name: 'product', productId: p.id })} style={{ minHeight: 44, justifyContent: 'center' }}>
                    <Text style={{ fontSize: 16, color: p ? colors.hotPinkDark : colors.muted }}>• {name}{p ? (p.priceCents !== null ? ` — ${money(p.priceCents)}` : ' — Price in store') : ' — not in catalog'}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </View>
      <View style={{ backgroundColor: colors.ink, paddingHorizontal: 20, paddingVertical: 26, marginTop: 8 }}>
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
        <View onLayout={markSection('visit')} style={[s.card, { marginTop: 20 }]}>
          <Text style={type.sectionScript}>come see us</Text>
          <Text style={type.display}>VISIT US</Text>
          <Text style={[type.bodySoft, { marginTop: 8, lineHeight: 23 }]}>{business.address}{'\n'}Open {business.hours}{'\n'}<Text style={{ color: colors.tealDark, fontWeight: '800' }}>{business.phone}</Text></Text>
          <TouchableOpacity onPress={callStore} style={[s.secondaryButton, { marginTop: 12 }]}><Text style={s.secondaryButtonText}>Call the Store</Text></TouchableOpacity>
          <Text style={[type.h2, { marginTop: 20 }]}>Good to know</Text>
          <TouchableOpacity onPress={() => setFaqOpen((v) => !v)} style={[s.secondaryButton, { marginTop: 10 }]} accessibilityRole="button"><Text style={s.secondaryButtonText}>{faqOpen ? 'Hide questions' : 'Questions & answers'}</Text></TouchableOpacity>
          {faqOpen && (
            <View style={{ marginTop: 8 }}>
              {faqItems.map((f) => (
                <View key={f.q} style={{ paddingVertical: 6 }}>
                  <Text style={type.h3}>{f.q}</Text>
                  <Text style={type.bodySoft}>{f.a ?? `Ask in store — call us at ${business.phone}.`}</Text>
                </View>
              ))}
              <Text style={[type.caption, { marginTop: 8, lineHeight: 19 }]}>Facebook: LapostaBoutique · Instagram: @boutiquelaposta · TikTok: @LaPostaBoutique</Text>
            </View>
          )}
        </View>
        <View style={{ alignItems: 'center', paddingVertical: 18 }}>
          <Text style={[type.wordmark, { fontSize: 34 }]}>La Posta<Text style={{ color: colors.hot }}>.</Text></Text>
          <Text style={[type.caption, { marginTop: 4, textAlign: 'center', lineHeight: 19 }]}>{business.address} · {business.hours}{'\n'}{business.phone}</Text>
          {staff ? <Text style={{ fontSize: 14, color: colors.teal, fontWeight: '700', marginTop: 10 }}>Signed in as {staff.name} ({staff.role})</Text> : null}
        </View>
      </View>
    </ScrollView>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { navigate } = useApp();
  const lowStock = product.stock >= 1 && product.stock <= 3;
  return (
    <TouchableOpacity onPress={() => navigate({ name: 'product', productId: product.id })} accessibilityRole="button" accessibilityLabel={`${product.name}, ${product.priceCents !== null ? money(product.priceCents) : 'price in store'}`} style={{ width: '48.5%', backgroundColor: colors.blush, borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, marginBottom: 14, overflow: 'hidden' }}>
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
        <Text style={type.caption}>{product.category}</Text>
        <Text style={{ fontSize: 13, color: colors.inkSoft, marginTop: 4 }}>Sizes: {product.sizes.join(', ')}</Text>
        {product.priceCents !== null ? <Text style={[type.price, { marginTop: 6 }]}>{money(product.priceCents)}</Text> : <Text style={[type.priceMissing, { marginTop: 6 }]}>Price in store</Text>}
        {lowStock && <Text style={[s.badgeLow, { marginTop: 4 }]}>Only {product.stock} left!</Text>}
        {product.stock === 0 && <Text style={{ color: colors.danger, fontSize: 13, fontWeight: '700', marginTop: 4 }}>Sold out</Text>}
      </View>
    </TouchableOpacity>
  );
}
