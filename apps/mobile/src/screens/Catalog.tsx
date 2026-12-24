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
      {/* Hero / shop sign — the agreed dark look: black ground, white
          script wordmark with hot-pink period, pink spaced tagline,
          turquoise border, BOOTS/DENIM headline. */}
      <View style={[s.hero, { borderWidth: 3, borderColor: colors.tealBright }]}>
        <Text style={{ fontSize: 12, letterSpacing: 3, color: colors.heroRose, fontWeight: '800', marginBottom: 10 }}>
          WESTERN STYLE · SMALL-TOWN HEART
        </Text>
        <Text style={[type.wordmark, { color: colors.white, fontSize: 48 }]}>
          La Posta<Text style={{ color: colors.hot }}>.</Text>
        </Text>
        <Text style={{ fontSize: 12, letterSpacing: 3, color: colors.pinkSoft, fontWeight: '800', marginTop: 2 }}>
          BOUTIQUE · POST, TEXAS
        </Text>
        <Text style={[type.sectionScript, { textAlign: 'center', marginTop: 22 }]}>welcome in, y’all</Text>
        <Text style={{ fontSize: 36, lineHeight: 39, color: colors.white, fontWeight: '800', marginTop: 6, textAlign: 'center' }}>
          BOOTS, DENIM & TURQUOISE — STRAIGHT FROM POST, TEXAS
        </Text>
        <Text style={{ fontSize: 16, lineHeight: 23, color: colors.heroCopy, marginTop: 12 }}>
          Browse the La Posta catalog, reserve an available item, and pay in store when you pick it up.
        </Text>
        <View style={[s.row, { marginTop: 18 }]}>
          <View style={{ flex: 1, backgroundColor: colors.heroGlass, borderRadius: 16, padding: 14, marginRight: 8 }}>
            <Text style={{ color: colors.white, fontSize: 25, fontWeight: '800' }}>{products.length || '—'}</Text>
            <Text style={{ color: colors.heroSoft, fontSize: 12, fontWeight: '700' }}>catalog pieces</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: colors.heroGlass, borderRadius: 16, padding: 14, marginLeft: 8 }}>
            <Text style={{ color: colors.white, fontSize: 25, fontWeight: '800' }}>{totalStock || '—'}</Text>
            <Text style={{ color: colors.heroSoft, fontSize: 12, fontWeight: '700' }}>pieces in stock</Text>
          </View>
        </View>
        {featuredProduct?.imageUrl ? (
          <View style={{ marginTop: 18, borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: colors.heroRose, backgroundColor: colors.darkPanel }}>
            <Image
              source={{ uri: featuredProduct.imageUrl }}
              style={{ width: '100%', height: heroImageHeight }}
              resizeMode="cover"
              accessibilityLabel={`${featuredProduct.name} from the live La Posta catalog`}
            />
            <View style={{ padding: 14 }}>
              <Text style={{ color: colors.tealBright, fontSize: 10, fontWeight: '900', letterSpacing: 2 }}>
                LIVE CATALOG
              </Text>
              <Text style={{ color: colors.white, fontSize: 22, fontWeight: '800', marginTop: 3 }}>
                {featuredProduct.name}
              </Text>
            </View>
          </View>
        ) : null}
        <View style={{ backgroundColor: colors.white, borderRadius: 22, padding: 18, marginTop: 18 }}>
          <Text style={{ fontSize: 22, lineHeight: 25, color: colors.ink, fontWeight: '800' }}>
            Reserve. Pick up. Make it yours.
          </Text>
          <Text style={{ fontSize: 14, lineHeight: 20, color: colors.inkSoft, marginTop: 7 }}>
            No card is charged online. Reserve an available piece and pay in store when you pick it up.
          </Text>
        </View>
        <Text style={{ color: colors.heroRose, fontSize: 13, marginTop: 18, lineHeight: 19 }}>
          {business.address} · {business.hours}{'\n'}
          {business.phone}
        </Text>
      </View>

      <Text style={[type.small, { marginBottom: 12, textAlign: 'center', fontStyle: 'italic' }]}>
        “In order to be irreplaceable one must be different.” — Coco Chanel
      </Text>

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
          <Text style={{ fontSize: 14, color: colors.tealBright, fontWeight: '700' }}>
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
              { backgroundColor: colors.dark, borderColor: colors.white, borderWidth: 2 },
              category === c ? { backgroundColor: colors.hot, borderColor: colors.hot } : null,
            ]}
          >
            <Text style={[s.pillText, { color: colors.white }, category === c ? s.pillTextActive : null]}>{c}</Text>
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
        <Text style={{ color: colors.tealBright, fontWeight: '600' }}>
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
        backgroundColor: colors.blush,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.pinkSoft,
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
            backgroundColor: colors.darkPanel,
            alignItems: 'center',
            justifyContent: 'center',
            borderBottomWidth: 1,
            borderBottomColor: colors.heroRose,
          }}
        >
          <Text style={{ fontFamily: fonts.script, fontSize: 40, fontStyle: 'italic', fontWeight: '700', color: colors.white }}>
            La Posta
          </Text>
          <Text style={{ color: colors.tealBright, fontSize: 10, fontWeight: '900', letterSpacing: 2, marginTop: 8 }}>
            {product.category.toUpperCase()}
          </Text>
          <Text style={[type.caption, { marginTop: 6, color: colors.heroRose }]}>Photo pending</Text>
        </View>
      )}
      <View style={{ padding: 12 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.ink }} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={[type.caption, { color: colors.inkSoft }]}>{product.category}</Text>
        <Text style={{ fontSize: 13, color: colors.inkSoft, marginTop: 4 }}>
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
