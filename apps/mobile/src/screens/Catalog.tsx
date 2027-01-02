// Shop / Catalog — the app opens here. Customer-first: no chooser, no
// staff tabs visible. Data from the API; approved seed catalog is the
// labelled fallback only. Prices: null = "PRICE IN STORE", never invented.
import React, { useMemo, useState } from 'react';
import { FlatList, Image, Platform, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Product, SHOP_THE_LOOK } from '../api';
import { useApp } from '../store';
import { colors, fonts, layout, money, s, type } from '../theme';
import { Empty, Loading, ScrollScreen, SeedBanner, SecondaryButton } from '../components/ui';

const CATEGORIES = ['All', 'Jeans', 'Jackets', 'Boots', 'Tops', 'Sweaters', 'Accessories'];

const REWARDS_TIERS = [
  { label: 'Phone signup', pct: '5% off' },
  { label: 'Phone + email', pct: '10% off' },
  { label: 'Share with a friend', pct: '20% off' },
];

export default function Catalog() {
  const { products, productsLoading, usingSeedFallback, navigate, business, settings, staff, refreshCatalog } = useApp();
  const { width } = useWindowDimensions();
  // The iPad business rail consumes 220pt. Choose columns from the usable
  // content width so portrait iPad stays spacious instead of becoming cramped.
  const hasBusinessRail = Platform.OS === 'ios' ? width >= 768 : width >= 900;
  const contentWidth = hasBusinessRail ? Math.max(320, width - layout.businessRailWidth) : width;
  const columns = contentWidth >= 900 ? 4 : contentWidth >= 560 ? 3 : 2;
  const [category, setCategory] = useState('All');
  const [looksOpen, setLooksOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);

  const filtered = useMemo(
    () => (category === 'All' ? products : products.filter((p) => p.category === category)),
    [products, category],
  );

  const totalStock = products.reduce((sum, product) => sum + product.stock, 0);
  const featuredProduct = useMemo(
    () => products.find((product) => typeof product.imageUrl === 'string' && product.imageUrl.length > 0),
    [products],
  );
  const heroImageHeight = contentWidth >= 900 ? 220 : contentWidth >= 560 ? 190 : 160;

  const answers = settings.launchAnswers;
  const faqItems: { q: string; a: string | null }[] = [
    { q: 'Holiday hours', a: answers?.holidayHours ?? null },
    { q: 'Shipping', a: answers?.shippingPolicy ?? null },
    { q: 'Returns', a: answers?.returnPolicy ?? null },
    { q: 'Holds', a: answers?.holdPolicy ?? null },
  ];

  return (
    <ScrollScreen>
      {/* Customer-facing storefront header — matches the supplied iPhone reference. */}
      <View
        style={{
          alignItems: 'center',
          paddingTop: 42,
          paddingBottom: 10,
        }}
      >
        <Text
          style={{
            color: colors.hotPinkDark,
            fontFamily: fonts.wordmark,
            fontSize: 54,
            fontWeight: '400',
            letterSpacing: 0,
            lineHeight: 72,
          }}
        >
          La Posta
        </Text>
        <Text
          style={{
            color: colors.hotPinkDark,
            fontSize: 14,
            fontFamily: fonts.bodyBold,
            letterSpacing: 10,
            lineHeight: 18,
            marginLeft: 10,
            marginTop: 1,
          }}
        >
          BOUTIQUE
        </Text>
        <Text
          style={{
            fontFamily: fonts.body, color: colors.inkSoft,
            fontSize: 17,
            fontStyle: 'italic',
            lineHeight: 23,
            marginTop: 28,
            paddingHorizontal: 8,
            textAlign: 'center',
          }}
        >
          “In order to be irreplaceable one must be different.” —
          {'\n'}Coco Chanel
        </Text>
        <Text
          style={{
            color: colors.muted,
            fontSize: 16,
            lineHeight: 22,
            marginTop: 18,
            textAlign: 'center',
          }}
        >
          {business.address} · {business.hours}{'\n'}
          {business.phone} · 8.2K followers · 92% recommend (49 reviews)
        </Text>
      </View>

      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Explore La Posta VIP rewards"
        onPress={() => navigate({ name: 'loyalty' })}
        style={{ backgroundColor: colors.tealDark, borderRadius: 24, overflow: 'hidden', marginVertical: 14 }}>
        <Image source={require('../../assets/western.jpg')} resizeMode="cover" style={{ width: '100%', height: heroImageHeight }} />
        <View style={{ padding: 18 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.white }}>✦  LA POSTA VIP   →</Text>
          <Text style={[type.body, { color: colors.white }]}>Earn 1 point per $1 · Save $5 on your fifth cash purchase</Text>
        </View>
      </TouchableOpacity>
      <SeedBanner />

      {/* Staff entry — slim link only, never a tab or chooser */}
      {!staff && (
        <TouchableOpacity
          onPress={() => navigate({ name: 'login' })}
          accessibilityRole="link"
          accessibilityLabel="Staff sign-in"
          style={{ alignSelf: 'center', paddingVertical: 6 }}
        >
          <Text style={{ fontSize: 14, color: colors.muted, textDecorationLine: 'underline' }}>
            I work here — Staff sign-in
          </Text>
        </TouchableOpacity>
      )}
      {staff && (
        <View style={{ alignSelf: 'center', paddingVertical: 6 }}>
          <Text style={{ fontSize: 14, color: colors.tealDark, fontWeight: '700' }}>
            Signed in as {staff.name} ({staff.role})
          </Text>
        </View>
      )}

      {/* Category pills */}
      <View style={[s.row, { flexWrap: 'wrap', marginTop: 12 }]}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => setCategory(c)}
            accessibilityRole="button"
            accessibilityLabel={`Filter catalog by ${c}`}
            accessibilityState={{ selected: category === c }}
            style={[
              s.pill,
              category === c ? s.pillActive : null,
            ]}
          >
            <Text style={[s.pillText, category === c ? s.pillTextActive : null]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Product grid */}
      {productsLoading ? (
        <Loading label="Loading the shop…" />
      ) : filtered.length === 0 ? (
        <Empty label="Nothing in this category yet." />
      ) : (
        <FlatList
          key={`catalog-columns-${columns}`}
          data={filtered}
          keyExtractor={(p) => String(p.id)}
          numColumns={columns}
          scrollEnabled={false}
          columnWrapperStyle={{ justifyContent: 'flex-start' }}
          renderItem={({ item }) => <ProductCard product={item} contentWidth={contentWidth} />}
        />
      )}

      <TouchableOpacity
        onPress={() => void refreshCatalog()}
        accessibilityRole="button"
        accessibilityLabel={usingSeedFallback ? 'Retry live catalog' : 'Refresh catalog'}
        style={{ alignSelf: 'center', paddingVertical: 8 }}
      >
        <Text style={{ color: colors.hotPinkDark, fontWeight: '600' }}>
          {usingSeedFallback ? 'Retry live catalog' : 'Refresh catalog'}
        </Text>
      </TouchableOpacity>

      {/* Shop the Look */}
      <View style={[s.card, { marginTop: 12 }]}>
        <Text style={type.h2}>Shop the Look</Text>
        <Text style={[type.small, { marginTop: 4 }]}>
          Outfits put together from the shop floor. Dana can add look photos from the staff Products screen.
        </Text>
        <SecondaryButton
          label={looksOpen ? 'Hide looks' : 'See 4 looks'}
          onPress={() => setLooksOpen((v) => !v)}
        />
        {looksOpen &&
          SHOP_THE_LOOK.map((look) => (
            <View key={look.name} style={{ marginTop: 12 }}>
              <Text style={type.h3}>{look.name}</Text>
              {look.productNames.map((name) => {
                const p = products.find((x) => x.name === name);
                return (
                  <TouchableOpacity
                    key={name}
                    disabled={!p}
                    accessibilityRole="button"
                    accessibilityLabel={p ? `View ${name}` : `${name}, not in catalog`}
                    accessibilityState={{ disabled: !p }}
                    onPress={() => p && navigate({ name: 'product', productId: p.id })}
                  >
                    <Text style={{ fontSize: 15, color: p ? colors.pinkSoft : colors.muted, paddingVertical: 3 }}>
                      • {name}
                      {p ? (p.priceCents !== null ? ` — ${money(p.priceCents)}` : ' — PRICE IN STORE') : ' — not in catalog'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
      </View>

      {/* Rewards */}
      <View style={s.card}>
        <Text style={type.h2}>La Posta Rewards</Text>
        <Text style={[type.small, { marginTop: 4 }]}>
          Earn $5 for every $100 you spend ($10 per $100 for VIP). Sign up in store or below.
        </Text>
        {REWARDS_TIERS.map((t) => (
          <View key={t.label} style={[s.rowBetween, { paddingVertical: 6 }]}>
            <Text style={type.body}>{t.label}</Text>
            <Text style={[type.body, { fontWeight: '700', color: colors.pinkSoft }]}>{t.pct}</Text>
          </View>
        ))}
        <SecondaryButton label="Join rewards" onPress={() => navigate({ name: 'loyalty' })} />
      </View>

      {/* FAQ — from Launch Answers when Dana has written them */}
      <View style={s.card}>
        <Text style={type.h2}>Good to know</Text>
        <SecondaryButton
          label={faqOpen ? 'Hide questions' : 'Questions & answers'}
          onPress={() => setFaqOpen((v) => !v)}
        />
        {faqOpen && (
          <View style={{ marginTop: 8 }}>
            {faqItems.map((f) => (
              <View key={f.q} style={{ paddingVertical: 6 }}>
                <Text style={type.h3}>{f.q}</Text>
                <Text style={type.bodySoft}>
                  {f.a ?? 'Ask in store — call us at ' + business.phone + '.'}
                </Text>
              </View>
            ))}
            <Text style={[type.caption, { marginTop: 8 }]}>
              Facebook: LapostaBoutique · Instagram: @boutiquelaposta · TikTok: @LaPostaBoutique
            </Text>
          </View>
        )}
      </View>
    </ScrollScreen>
  );
}

function ProductCard({ product, contentWidth }: { product: Product; contentWidth: number }) {
  const { navigate } = useApp();
  const imageHeight = contentWidth >= 900 ? 210 : contentWidth >= 560 ? 180 : 150;
  const lowStock = product.stock >= 1 && product.stock <= 3;
  const accessibilitySummary = `${product.name}, ${product.category}, ${product.stock > 0 ? String(product.stock) + ' available' : 'sold out'}`;
  return (
    <TouchableOpacity
      onPress={() => navigate({ name: 'product', productId: product.id })}
      accessibilityRole="button"
      accessibilityLabel={accessibilitySummary}
      accessibilityHint="Opens product details"
      style={{
        flex: 1,
        backgroundColor: colors.white,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 12,
        marginHorizontal: 4,
        overflow: 'hidden',
      }}
    >
      {product.imageUrl ? (
        <Image
          source={{ uri: product.imageUrl }}
          accessibilityLabel={`${product.name} photo`}
          style={{ width: '100%', height: imageHeight, backgroundColor: colors.blush }}
          resizeMode="cover"
        />
      ) : (
        <View
          style={{
            height: imageHeight,
            backgroundColor: colors.blush,
            alignItems: 'center',
            justifyContent: 'center',
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <Text style={{ fontSize: 46, lineHeight: 56 }} accessibilityLabel="No product photo">
            👗
          </Text>
          <Text style={[type.caption, { marginTop: 6, color: colors.muted, fontSize: 15 }]}>No photo yet</Text>
        </View>
      )}
      <View style={{ padding: 12 }}>
        <Text style={{ fontSize: 16, fontFamily: fonts.bodyBold, color: colors.ink }} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={[type.caption, { color: colors.inkSoft }]}>{product.category}</Text>
        <Text style={{ fontSize: 13, fontFamily: fonts.body, color: colors.inkSoft, marginTop: 4 }}>
          Sizes: {product.sizes.join(', ')}
        </Text>
        {product.priceCents !== null ? (
          <Text style={[type.price, { marginTop: 6 }]}>{money(product.priceCents)}</Text>
        ) : (
          <Text style={[type.priceMissing, { marginTop: 6 }]}>PRICE IN STORE</Text>
        )}
        {lowStock && <Text style={[s.badgeLow, { marginTop: 4 }]}>Only {product.stock} left!</Text>}
        {product.stock === 0 && (
          <Text style={{ color: colors.danger, fontSize: 13, fontWeight: '700', marginTop: 4 }}>Sold out</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}
