import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { api, Product } from '../api';
import { colors, money, s, type } from '../theme';
import { PrimaryButton, SecondaryButton } from '../components/ui';

const icons: Record<string, string> = { bag: '🛍️', star: '★', heart: '♥', tag: '🏷️', gift: '🎁', diamond: '◆' };

export default function RegisterPad({ products, admin, add }: {
  products: Product[]; admin: boolean; add: (product: Product) => void;
}) {
  const [saved, setSaved] = useState<string[]>([]);
  const [draft, setDraft] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [ready, setReady] = useState(false);
  async function reload() {
    setBusy(true);
    try {
      setSaved(await api.registerLayout());
      setReady(true);
      setMessage('');
    } catch { setMessage('Shared buttons unavailable. Use the item list below.'); }
    finally { setBusy(false); }
  }
  useEffect(() => { void reload(); }, []);
  const keys = draft ?? saved;
  const rows = keys.flatMap(key => {
    const [id, icon] = key.split(':');
    const product = products.find(p => String(p.id) === id && !p.hidden);
    return product ? [{ product, icon, key }] : [];
  });
  const visible = products.filter(p => !p.hidden && p.priceCents !== null && p.stock > 0);
  const tiles = keys.length ? rows : visible.slice(0, 6).map(product => ({ product, icon: 'bag', key: product.id + ':bag' }));
  async function save() {
    setBusy(true);
    try {
      setSaved(await api.registerLayout(rows.map(row => row.key)));
      setDraft(null);
      setMessage('Saved. Other registers can refresh their buttons.');
    } catch { setMessage('Could not save. Check your connection and try again.'); }
    finally { setBusy(false); }
  }
  return <View style={s.card}>
    <View style={s.rowBetween}>
      <Text style={type.h2}>{draft ? 'Edit buttons' : 'Quick picks'}</Text>
      {!draft && <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={() => void reload()} style={{ padding: 12 }}>
        <Text style={type.body}>{busy ? 'Loading…' : 'Refresh'}</Text>
      </TouchableOpacity>}
    </View>
    {message ? <Text accessibilityLiveRegion="polite" style={type.body}>{message}</Text> : null}
    {draft ? <>
      <Text style={type.small}>Choose up to 48 products. Tap an icon to change it. An empty layout shows available items automatically.</Text>
      {rows.map(({ product, key, icon }, index) => <View key={product.id} style={{ marginTop: 14 }}>
        <Text style={type.h3}>{index + 1}. {product.name}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Object.keys(icons).map(name => <TouchableOpacity key={name} accessibilityRole="button" accessibilityLabel={name}
            accessibilityState={{ selected: icon === name }} disabled={busy}
            style={{ padding: 10, minWidth: 48, minHeight: 48, borderRadius: 14, backgroundColor: icon === name ? '#fbdce5' : colors.white }}
            onPress={() => setDraft(draft.map(x => x === key ? product.id + ':' + name : x))}>
            <Text style={{ fontSize: 21, color: colors.hotPinkDark }}>{icons[name]}</Text>
          </TouchableOpacity>)}
        </View>
        <View style={s.row}>
          <SecondaryButton label="Move first" disabled={busy} onPress={() => setDraft([key, ...draft.filter(k => k !== key)])} />
          <SecondaryButton label="Remove" disabled={busy} onPress={() => setDraft(draft.filter(k => k !== key))} />
        </View>
      </View>)}
      {products.filter(p => !p.hidden && !rows.some(r => r.product.id === p.id)).map(p =>
        <SecondaryButton key={p.id} label={'+ ' + p.name} disabled={busy || rows.length >= 48}
          onPress={() => setDraft([...rows.map(r => r.key), p.id + ':bag'])} />)}
      <PrimaryButton label="Save for all registers" disabled={busy} onPress={() => void save()} />
      <SecondaryButton label="Cancel" disabled={busy} onPress={() => setDraft(null)} />
    </> : <>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 10 }}>
        {tiles.map(({ product, icon }, i) => {
          const available = visible.includes(product);
          return <TouchableOpacity key={product.id} accessibilityRole="button" disabled={!available}
            onPress={() => add(product)}
            style={{ flexGrow: 1, flexBasis: 128, maxWidth: 220, minHeight: 116, borderRadius: 18, padding: 14,
              backgroundColor: i % 2 ? '#e3f6f2' : '#fdeef2' }}>
            <Text style={{ fontSize: 25, color: colors.hotPinkDark }}>{icons[icon]}</Text>
            <Text style={type.h3}>{product.name}</Text>
            <Text style={type.body}>{product.priceCents === null ? 'Price needed' : !available ? 'Sold out' : money(product.priceCents)}</Text>
          </TouchableOpacity>;
        })}
      </View>
      {admin && ready && <SecondaryButton label="Set up register buttons" disabled={busy} onPress={() => {
        setDraft(tiles.map(t => t.key)); setMessage('');
      }} />}
    </>}
  </View>;
}
