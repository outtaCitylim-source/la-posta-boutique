// Product detail — size picker is required before reserving.
// Stock line is truthful; only priced items can be reserved.
import React, { useState } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { PrimaryButton, ScrollScreen, ScreenHeader, SeedBanner, SecondaryButton } from '../components/ui';

export default function ProductDetail({ productId }: { productId: number }) {
  const { products, navigate, goBack, business } = useApp();
  const [size, setSize] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const product = products.find((p) => p.id === productId);

  if (!product) {
    return (
      <ScrollScreen header={<ScreenHeader title="Item" />}>
        <Text style={s.emptyText}>That item is no longer in the catalog.</Text>
        <SecondaryButton label="Back to the shop" onPress={goBack} />
      </ScrollScreen>
    );
  }

  const lowStock = product.stock >= 1 && product.stock <= 3;
  const canReserve = product.stock > 0 && product.priceCents !== null;

  const onReserve = () => {
    if (!size) {
      setNotice('Please pick a size first.');
      return;
    }
    navigate({ name: 'reserve', productId: product.id, size });
  };

  return (
    <ScrollScreen header={<ScreenHeader title={product.category} />}>
      <SeedBanner />
      {product.imageUrl ? (
        <Image
          source={{ uri: product.imageUrl }}
          style={{ width: '100%', height: 260, borderRadius: 18, backgroundColor: colors.blush, marginBottom: 16 }}
          resizeMode="cover"
        />
      ) : (
        <View
          style={{
            height: 260,
            backgroundColor: colors.blush,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}
        >
          <Text style={{ fontSize: 64 }}>👗</Text>
          <Text style={[type.caption, { marginTop: 8, color: colors.inkSoft }]}>No photo has been added yet. Dana can add one from the staff Products screen.</Text>
        </View>
      )}

      <Text style={type.h1}>{product.name}</Text>
      <Text style={[type.caption, { marginTop: 4 }]}>{product.category}</Text>

      {product.priceCents !== null ? (
        <Text style={[type.price, { fontSize: 22, marginTop: 8, color: colors.pinkSoft }]}>{money(product.priceCents)}</Text>
      ) : (
        <Text style={[type.priceMissing, { fontSize: 19, marginTop: 8, color: colors.pinkSoft }]}>PRICE IN STORE</Text>
      )}

      <Text style={[type.bodySoft, { marginTop: 10 }]}>
        {product.stock > 0
          ? lowStock
            ? `Only ${product.stock} left in the shop — reserve yours before it goes.`
            : `${product.stock} in stock at the shop.`
          : 'Sold out right now — ask in store about the next delivery.'}
      </Text>
      {product.description ? <Text style={[type.body, { marginTop: 10 }]}>{product.description}</Text> : null}

      <Text style={[type.h3, { marginTop: 20, marginBottom: 10 }]}>Pick a size</Text>
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        {product.sizes.map((sz) => (
          <TouchableOpacity
            key={sz}
            onPress={() => {
              setSize(sz);
              setNotice('');
            }}
            style={[s.pill, size === sz ? s.pillActive : null, { minWidth: 56, alignItems: 'center' }]}
          >
            <Text style={[s.pillText, size === sz ? s.pillTextActive : null]}>{sz}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {notice ? <Text style={{ color: colors.danger, fontWeight: '600', marginTop: 6 }}>{notice}</Text> : null}

      <PrimaryButton
        label={canReserve ? 'Reserve — pay in store' : product.stock > 0 ? 'Price in store' : 'Sold out'}
        onPress={onReserve}
        disabled={!canReserve}
      />
      <Text style={[type.caption, { marginTop: 10, textAlign: 'center' }]}>
        No card needed to reserve. Pay when you pick up at {business.address}.
      </Text>
    </ScrollScreen>
  );
}
