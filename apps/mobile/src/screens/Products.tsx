// Products — staff catalog management: price/stock edits, dedicated receiving,
// corrective inventory adjustments, and product delete (owner/consultant).
// Prices are never invented — a blank price stays "PRICE IN STORE".
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Alert, Image, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { api, ApiError, InventoryMovement, newClientRef, Product } from '../api';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { Loading, PrimaryButton, ScrollScreen, SecondaryButton } from '../components/ui';

export default function Products() {
  const { products, refreshCatalog, staff } = useApp();
  const [editing, setEditing] = useState<Product | null>(null);
  const [price, setPrice] = useState('');
  const [receiveQty, setReceiveQty] = useState('');
  const [receiveReason, setReceiveReason] = useState('');
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [movementsFor, setMovementsFor] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [error, setError] = useState('');
  const cameraRef = useRef<CameraView | null>(null);
  const receiveClientRef = useRef<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();

  const canDelete = staff?.role === 'owner' || staff?.role === 'consultant';

  const openEdit = (p: Product) => {
    setEditing(p);
    setPrice(p.priceCents !== null ? (p.priceCents / 100).toFixed(2) : '');
    setReceiveQty('');
    setReceiveReason('');
    receiveClientRef.current = null;
    setAdjustQty('');
    setAdjustReason('');
    setError('');
  };

  const openCamera = async () => {
    const nextPermission = permission?.granted ? permission : await requestPermission();
    if (!nextPermission?.granted) {
      setError('Camera permission is required to add a product photo.');
      return;
    }
    setCameraReady(false);
    setCameraOpen(true);
  };

  const capturePhoto = async () => {
    if (!editing || !cameraRef.current || !cameraReady) return;
    setPhotoBusy(true);
    setError('');
    try {
      const picture = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });
      if (!picture?.base64) throw new Error('The camera did not return image data.');
      const imageKey = `data:image/jpeg;base64,${picture.base64}`;
      if (imageKey.length > 2_000_000) {
        throw new Error('Photo is too large. Move closer and retake it.');
      }
      await api.setProductPhoto(editing.id, imageKey);
      setEditing({ ...editing, imageKey, imageUrl: imageKey });
      setCameraOpen(false);
      await refreshCatalog();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : e instanceof Error ? e.message : 'Could not save photo.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const removePhoto = async () => {
    if (!editing) return;
    setPhotoBusy(true);
    setError('');
    try {
      await api.removeProductPhoto(editing.id);
      setEditing({ ...editing, imageKey: null, imageUrl: null });
      await refreshCatalog();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not remove photo.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const savePrice = async () => {
    if (!editing) return;
    const cents = price.trim() === '' ? null : Math.round(Number(price) * 100);
    if (price.trim() !== '' && (Number.isNaN(cents) || (cents ?? 0) < 0)) {
      setError('Enter a valid price, or leave it blank for PRICE IN STORE.');
      return;
    }
    setBusy(true);
    try {
      await api.saveProduct({ id: editing.id, priceCents: cents });
      await refreshCatalog();
      setEditing(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  };

  const adjust = async (kind: 'damage' | 'correction' | 'recount') => {
    if (!editing) return;
    const delta = Number(adjustQty);
    if (!Number.isInteger(delta) || delta === 0) {
      setError('Enter a whole-number change (e.g. +3 or −2).');
      return;
    }
    if (!adjustReason.trim()) {
      setError('A reason is required for every stock change.');
      return;
    }
    setBusy(true);
    try {
      await api.adjustInventory(editing.id, delta, kind, adjustReason.trim());
      await refreshCatalog();
      setAdjustQty('');
      setAdjustReason('');
      setError('');
      Alert.alert('Stock updated', 'Movement written to the ledger.');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not adjust stock.');
    } finally {
      setBusy(false);
    }
  };

  const receive = async () => {
    if (!editing) return;
    const qty = Number(receiveQty);
    if (!Number.isInteger(qty) || qty < 1) {
      setError('Enter a positive whole number of units received.');
      return;
    }
    if (!receiveReason.trim()) {
      setError('Add the shipment, invoice, or approved receiving reference.');
      return;
    }
    setBusy(true);
    const clientRef = receiveClientRef.current ?? newClientRef();
    receiveClientRef.current = clientRef;
    try {
      const result = await api.receiveInventory(editing.id, qty, receiveReason.trim(), clientRef);
      await refreshCatalog();
      setReceiveQty('');
      setReceiveReason('');
      receiveClientRef.current = null;
      setError('');
      Alert.alert(
        result.duplicate ? 'Receiving already recorded' : 'Stock received',
        `${result.movement.qtyDelta} unit${result.movement.qtyDelta === 1 ? '' : 's'} recorded. Balance: ${result.balanceAfter}.`,
      );
      await showMovements(editing.id);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not record received stock.');
    } finally {
      setBusy(false);
    }
  };

  const remove = (p: Product) => {
    Alert.alert('Delete product?', `${p.name} will be removed from the catalog. Past sales keep their records.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await api.deleteProduct(p.id);
              await refreshCatalog();
            } catch (e) {
              Alert.alert('Could not delete', e instanceof ApiError ? e.message : 'Try again.');
            }
          })();
        },
      },
    ]);
  };

  const showMovements = useCallback(async (productId: number) => {
    try {
      setMovements(await api.getInventoryMovements(productId));
      setMovementsFor(productId);
    } catch (e) {
      Alert.alert('Could not load ledger', e instanceof ApiError ? e.message : 'Try again.');
    }
  }, []);

  useEffect(() => {
    if (editing) void showMovements(editing.id);
  }, [editing, showMovements]);

  return (
    <ScrollScreen>
      <Text style={[type.h1, { marginBottom: 12 }]}>Products</Text>
      <Text style={[type.small, { marginBottom: 12 }]}>
        {products.filter((p) => p.priceCents === null).length} of {products.length} items still need a price from Dana.
      </Text>

      {editing ? (
        <View style={s.card}>
          <Text style={type.h2}>{editing.name}</Text>
          <Text style={[type.caption, { marginTop: 2 }]}>{editing.category} · {editing.stock} in stock</Text>

          <Text style={[type.h3, { marginTop: 14 }]}>Product photo</Text>
          {editing.imageUrl ? (
            <Image
              source={{ uri: editing.imageUrl }}
              style={{ width: '100%', height: 180, borderRadius: 12, marginTop: 8, backgroundColor: colors.blush }}
              resizeMode="cover"
            />
          ) : (
            <Text style={[type.small, { marginTop: 6 }]}>No photo saved yet. Take one on this device and approve it in the catalog.</Text>
          )}
          <PrimaryButton
            label={photoBusy ? 'Saving photo…' : 'Take product photo'}
            onPress={() => void openCamera()}
            disabled={photoBusy}
          />
          {editing.imageUrl ? (
            <SecondaryButton label="Remove photo" onPress={() => void removePhoto()} disabled={photoBusy} />
          ) : null}

          <Text style={[type.h3, { marginTop: 14 }]}>Price (leave blank = PRICE IN STORE)</Text>
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={price}
            onChangeText={(v) => setPrice(v.replace(/[^0-9.]/g, ''))}
            placeholder="e.g. 98.90"
            placeholderTextColor={colors.muted}
            keyboardType="decimal-pad"
          />
          <PrimaryButton label={busy ? 'Saving…' : 'Save price'} onPress={() => void savePrice()} disabled={busy} />

          <Text style={[type.h3, { marginTop: 20 }]}>Receive approved stock</Text>
          <Text style={[type.small, { marginTop: 4 }]}>Use this for a new shipment or approved stock receipt. The request is retry-safe.</Text>
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={receiveQty}
            onChangeText={(v) => {
              receiveClientRef.current = null;
              setReceiveQty(v.replace(/[^0-9]/g, ''));
            }}
            placeholder="Units received, e.g. 3"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
          />
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={receiveReason}
            onChangeText={(v) => {
              receiveClientRef.current = null;
              setReceiveReason(v);
            }}
            placeholder="Shipment / invoice reference"
            placeholderTextColor={colors.muted}
          />
          <PrimaryButton label={busy ? 'Recording…' : 'Record received stock'} onPress={() => void receive()} disabled={busy} />

          <Text style={[type.h3, { marginTop: 20 }]}>Corrective adjustment</Text>
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={adjustQty}
            onChangeText={(v) => setAdjustQty(v.replace(/[^0-9-]/g, ''))}
            placeholder="e.g. 3 or -2"
            placeholderTextColor={colors.muted}
            keyboardType="numbers-and-punctuation"
          />
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={adjustReason}
            onChangeText={setAdjustReason}
            placeholder="Reason (required)"
            placeholderTextColor={colors.muted}
          />
          <View style={[s.row, { flexWrap: 'wrap', marginTop: 8 }]}>
            {(['damage', 'correction', 'recount'] as const).map((k) => (
              <TouchableOpacity key={k} onPress={() => void adjust(k)} style={[s.pill, { marginBottom: 4 }]}>
                <Text style={s.pillText}>{k}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {movementsFor === editing.id && movements.length > 0 && (
            <View style={{ marginTop: 12 }}>
              <Text style={type.h3}>Ledger</Text>
              {movements.slice(0, 5).map((m) => (
                <Text key={m.id} style={[type.small, { marginTop: 4 }]}>
                  {m.kind} {m.qtyDelta > 0 ? '+' : ''}{m.qtyDelta} → {m.balanceAfter} · {m.reason}
                </Text>
              ))}
            </View>
          )}

          {error ? <Text style={{ color: colors.danger, fontWeight: '600', marginTop: 10 }}>{error}</Text> : null}
          <SecondaryButton label="Done editing" onPress={() => setEditing(null)} />
        </View>
      ) : null}

      <Modal
        visible={cameraOpen}
        animationType="slide"
        onRequestClose={() => setCameraOpen(false)}
      >
        <View style={{ flex: 1, backgroundColor: '#111' }}>
          <CameraView
            ref={cameraRef}
            style={{ flex: 1 }}
            facing="back"
            onCameraReady={() => setCameraReady(true)}
          />
          <View style={{ padding: 16, backgroundColor: '#111' }}>
            <Text style={{ color: colors.white, textAlign: 'center', marginBottom: 8 }}>
              Frame the item, then capture. The compressed photo is saved to staging.
            </Text>
            <PrimaryButton
              label={photoBusy ? 'Saving photo…' : cameraReady ? 'Capture and save' : 'Starting camera…'}
              onPress={() => void capturePhoto()}
              disabled={!cameraReady || photoBusy}
            />
            <SecondaryButton label="Cancel" onPress={() => setCameraOpen(false)} disabled={photoBusy} />
          </View>
        </View>
      </Modal>

      {products.map((p) => (
        <View key={p.id} style={s.card}>
          {p.imageUrl ? (
            <Image
              source={{ uri: p.imageUrl }}
              style={{ width: '100%', height: 140, borderRadius: 12, marginBottom: 10, backgroundColor: colors.blush }}
              resizeMode="cover"
            />
          ) : null}
          <View style={s.rowBetween}>
            <Text style={type.h3}>{p.name}</Text>
            <Text style={p.priceCents !== null ? type.price : type.priceMissing}>
              {p.priceCents !== null ? money(p.priceCents) : 'PRICE IN STORE'}
            </Text>
          </View>
          <Text style={[type.bodySoft, { marginTop: 4 }]}>
            {p.category} · Sizes {p.sizes.join(', ')} · {p.stock} in stock
            {p.stock >= 1 && p.stock <= 3 ? ' · Only a few left!' : ''}
          </Text>
          <View style={[s.row, { marginTop: 10 }]}>
            <TouchableOpacity onPress={() => openEdit(p)} style={[s.pill, { marginBottom: 0 }]}>
              <Text style={s.pillText}>Edit price / stock</Text>
            </TouchableOpacity>
            {canDelete && (
              <TouchableOpacity onPress={() => remove(p)} style={[s.pill, { marginBottom: 0 }]}>
                <Text style={[s.pillText, { color: colors.danger }]}>Delete</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ))}
    </ScrollScreen>
  );
}
