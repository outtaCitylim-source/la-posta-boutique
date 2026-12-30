// Products — staff catalog management: price/stock edits, inventory
// adjustments (signed, reason required), product delete (owner/consultant).
// Prices are never invented — a blank price stays "PRICE IN STORE".
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Alert, Image, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
  api, API_BASE_URL, ApiError, discardPendingReceipt, getPendingReceipt,
  InventoryMovement, newClientRef, PendingReceipt, Product, submitPendingReceipt,
} from '../api';
import { useApp } from '../store';
import { colors, money, s, type } from '../theme';
import { Loading, PrimaryButton, ScrollScreen, SecondaryButton } from '../components/ui';

export default function Products() {
  const { staffProducts: products, refreshStaffCatalog: refreshCatalog, staff } = useApp();
  const [editing, setEditing] = useState<Product | null>(null);
  const [price, setPrice] = useState('');
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [movementsFor, setMovementsFor] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoNotice, setPhotoNotice] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState<PendingReceipt | null>(null);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [pendingError, setPendingError] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newSizes, setNewSizes] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('0');
  const [newDescription, setNewDescription] = useState('');
  const [addError, setAddError] = useState('');
  const [addBusy, setAddBusy] = useState(false);
  const receiving = useRef(false);
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();

  const canDelete = staff?.role === 'owner' || staff?.role === 'consultant';

  const resetNewProduct = () => {
    setNewName('');
    setNewCategory('');
    setNewSizes('');
    setNewPrice('');
    setNewStock('0');
    setNewDescription('');
    setAddError('');
  };

  const addProduct = async () => {
    if (!staff) return;
    const name = newName.trim();
    const category = newCategory.trim();
    const sizes = newSizes.split(',').map((value) => value.trim()).filter(Boolean);
    const priceText = newPrice.trim();
    const initialStock = newStock.trim() === '' ? 0 : Number(newStock);
    const priceCents = priceText === '' ? null : Math.round(Number(priceText) * 100);

    if (!name || name.length > 200) {
      setAddError('Enter a product name of 1–200 characters.');
      return;
    }
    if (!category || category.length > 120) {
      setAddError('Enter a category of 1–120 characters.');
      return;
    }
    if (sizes.length === 0 || sizes.some((size) => size.length > 40)) {
      setAddError('Enter at least one size, separated by commas (for example S, M, L).');
      return;
    }
    if (priceText !== '' && (!Number.isFinite(priceCents) || (priceCents ?? 0) < 0)) {
      setAddError('Enter a valid price, or leave it blank for PRICE IN STORE.');
      return;
    }
    if (!Number.isSafeInteger(initialStock) || initialStock < 0 || initialStock > 2147483647) {
      setAddError('Opening stock must be a whole number of zero or more.');
      return;
    }

    setAddBusy(true);
    setAddError('');
    try {
      const productInput: Partial<Product> & { id?: number | null } = {
        id: null,
        name,
        category,
        sizes,
        description: newDescription.trim() || null,
      };
      if (priceText !== '') productInput.priceCents = priceCents as number;
      const product = await api.saveProduct(productInput);
      if (initialStock > 0) {
        await api.receiveInventory({
          apiBaseUrl: API_BASE_URL,
          staffId: staff.staffId,
          productId: product.id,
          qty: initialStock,
          reason: 'Opening stock for new product',
          clientRef: newClientRef(),
        });
      }
      await refreshCatalog();
      resetNewProduct();
      setAdding(false);
      Alert.alert('Product added', `${product.name} is in the staging catalog. Add its photo from Edit price / stock.`);
    } catch (e) {
      setAddError(
        e instanceof ApiError
          ? e.message
          : 'The product may have been saved without opening stock. Refresh the catalog before trying again.',
      );
    } finally {
      setAddBusy(false);
    }
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setPrice(p.priceCents !== null ? (p.priceCents / 100).toFixed(2) : '');
    setAdjustQty('');
    setAdjustReason('');
    setError('');
    setPhotoNotice('');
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
      const saved = await api.setProductPhoto(editing.id, imageKey);
      setEditing({ ...editing, ...saved.product });
      setPhotoNotice('Photo saved to staging and confirmed by the API.');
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
      const removed = await api.removeProductPhoto(editing.id);
      setEditing({ ...editing, ...removed.product });
      setPhotoNotice('Photo removed from staging and confirmed by the API.');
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

  useEffect(() => {
    let active = true;
    void getPendingReceipt().then((receipt) => {
      if (active) setPending(receipt);
    }).catch(() => {
      if (active) setPendingError('Could not read the pending receipt. Reconcile inventory before recording more stock.');
    }).finally(() => {
      if (active) setPendingLoading(false);
    });
    return () => { active = false; };
  }, []);

  const submitReceipt = async (receipt: PendingReceipt) => {
    if (receiving.current) return;
    if (!staff || receipt.staffId !== staff.staffId || receipt.apiBaseUrl !== API_BASE_URL) {
      setPendingError('Sign in with the original staff account and API to retry this receipt.');
      return;
    }
    receiving.current = true;
    setBusy(true);
    setPending(receipt);
    setPendingError('');
    try {
      const result = await submitPendingReceipt(receipt, (item) => api.receiveInventory(item));
      setPending(null);
      setEditing(null);
      setAdjustQty('');
      setAdjustReason('');
      try {
        await refreshCatalog();
        Alert.alert(result.duplicate ? 'Receipt already recorded' : 'Stock received', `Current stock balance: ${result.balanceAfter}.`);
      } catch {
        Alert.alert('Receipt recorded', `Current stock balance: ${result.balanceAfter}. The catalog could not be refreshed; refresh it before another stock change.`);
      }
    } catch (e) {
      try {
        setPending(await getPendingReceipt());
      } catch {
        setPendingError('Could not read the pending receipt. Reconcile inventory before recording more stock.');
        return;
      }
      setPendingError(
        e instanceof ApiError && e.status === 409
          ? 'This receipt reference conflicts with another receipt. Reconcile the ledger before continuing.'
          : 'Receipt not confirmed. Retry this same receipt after checking your connection; do not enter it again.',
      );
    } finally {
      receiving.current = false;
      setBusy(false);
    }
  };

  const discardReceipt = async () => {
    setBusy(true);
    try {
      await discardPendingReceipt(pending);
      setPending(null);
      setPendingError('');
      setConfirmDiscard(false);
    } catch {
      setPendingError('Could not clear the receipt. Check that no receipt is being processed, then try again.');
    } finally {
      setBusy(false);
    }
  };

  const receive = () => {
    if (!editing || !staff || pending || pendingLoading || pendingError || receiving.current) return;
    const qty = Number(adjustQty);
    const reason = adjustReason.trim();
    if (!Number.isSafeInteger(qty) || qty < 1 || qty > 2147483647) {
      setError('Enter a positive whole number of units received.');
      return;
    }
    if (!reason || reason.length > 300) {
      setError('Enter a reason of up to 300 characters.');
      return;
    }
    setError('');
    void submitReceipt({ apiBaseUrl: API_BASE_URL, staffId: staff.staffId, productId: editing.id, qty, reason, clientRef: newClientRef() });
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

      {pendingLoading ? <Loading label="Checking pending stock receipts…" /> : null}
      {pending ? (
        <View style={s.card}>
          <Text style={type.h3}>Stock receipt awaiting confirmation</Text>
          <Text style={[type.bodySoft, { marginVertical: 8 }]}>
            Product #{pending.productId} · {pending.qty} units · {pending.reason}
          </Text>
          <Text style={type.small}>Retry this receipt before recording another stock change.</Text>
          <Text style={type.small}>Reference: {pending.clientRef}</Text>
          <PrimaryButton label={busy ? 'Checking receipt…' : 'Retry receipt'} onPress={() => void submitReceipt(pending)} disabled={busy} />
        </View>
      ) : null}
      {pendingError ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{pendingError}</Text> : null}
      {(pending || pendingError) && !pendingLoading ? (
        <View style={s.card}>
          {confirmDiscard ? (
            <>
              <Text style={type.body}>First check the inventory ledger and reconcile this receipt. Clearing it loses the retry reference and entering it again could duplicate stock.</Text>
              <PrimaryButton label="I reconciled it — clear receipt" onPress={() => void discardReceipt()} disabled={busy} danger />
              <SecondaryButton label="Keep receipt" onPress={() => setConfirmDiscard(false)} disabled={busy} />
            </>
          ) : (
            <SecondaryButton label="Reconcile and clear receipt" onPress={() => setConfirmDiscard(true)} disabled={busy} />
          )}
        </View>
      ) : null}

      <View style={s.card}>
        <View style={s.rowBetween}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={type.h2}>Catalog tools</Text>
            <Text style={[type.small, { marginTop: 4 }]}>Add a new item without inventing its price or photo.</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              setAdding((current) => !current);
              setAddError('');
            }}
            accessibilityRole="button"
            accessibilityLabel={adding ? 'Close add product form' : 'Open add product form'}
            style={[s.pill, { marginBottom: 0 }, adding ? s.pillActive : null]}
          >
            <Text style={[s.pillText, adding ? s.pillTextActive : null]}>{adding ? 'Close' : '+ Add product'}</Text>
          </TouchableOpacity>
        </View>
        {adding ? (
          <View style={{ marginTop: 14 }}>
            <TextInput
              style={s.input}
              value={newName}
              onChangeText={setNewName}
              placeholder="Product name"
              placeholderTextColor={colors.muted}
              maxLength={200}
            />
            <TextInput
              style={[s.input, { marginTop: 8 }]}
              value={newCategory}
              onChangeText={setNewCategory}
              placeholder="Category, for example Jackets"
              placeholderTextColor={colors.muted}
              maxLength={120}
            />
            <TextInput
              style={[s.input, { marginTop: 8 }]}
              value={newSizes}
              onChangeText={setNewSizes}
              placeholder="Sizes, separated by commas"
              placeholderTextColor={colors.muted}
              maxLength={300}
            />
            <TextInput
              style={[s.input, { marginTop: 8 }]}
              value={newPrice}
              onChangeText={(v) => setNewPrice(v.replace(/[^0-9.]/g, ''))}
              placeholder="Price, or leave blank"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
            />
            <TextInput
              style={[s.input, { marginTop: 8 }]}
              value={newStock}
              onChangeText={(v) => setNewStock(v.replace(/[^0-9]/g, ''))}
              placeholder="Opening stock, default 0"
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
            />
            <TextInput
              style={[s.input, { marginTop: 8, minHeight: 84, paddingTop: 14 }]}
              value={newDescription}
              onChangeText={setNewDescription}
              placeholder="Description (optional)"
              placeholderTextColor={colors.muted}
              multiline
              maxLength={2000}
            />
            <Text style={[type.caption, { marginTop: 8 }]}>A blank price stays PRICE IN STORE. Photos are added after creation from the edit screen.</Text>
            {addError ? <Text style={{ color: colors.danger, fontWeight: '600', marginTop: 10 }}>{addError}</Text> : null}
            <PrimaryButton label={addBusy ? 'Adding…' : 'Add product to staging'} onPress={() => void addProduct()} disabled={addBusy} />
            <SecondaryButton label="Cancel" onPress={() => { resetNewProduct(); setAdding(false); }} disabled={addBusy} />
          </View>
        ) : null}
      </View>

      {editing ? (
        <View style={s.card}>
          <Text style={type.h2}>{editing.name}</Text>
          <Text style={[type.caption, { marginTop: 2 }]}>{editing.category} · {editing.stock} in stock</Text>

          <Text style={[type.h3, { marginTop: 14 }]}>Product photo</Text>
          {photoNotice ? (
            <Text
              accessibilityLabel={photoNotice}
              style={[type.small, { marginTop: 6, color: colors.tealBright }]}
            >
              {photoNotice}
            </Text>
          ) : null}
          {editing.imageUrl ? (
            <Image
              source={{ uri: editing.imageUrl }}
              accessibilityLabel={editing.name + ' product photo'}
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

          <Text style={[type.h3, { marginTop: 20 }]}>Receive or adjust stock</Text>
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={adjustQty}
            onChangeText={(v) => setAdjustQty(v.replace(/[^0-9-]/g, ''))}
            placeholder="e.g. 3 or -2"
            placeholderTextColor={colors.muted}
            keyboardType="numbers-and-punctuation"
            editable={!busy && !pending && !pendingLoading && !pendingError}
          />
          <TextInput
            style={[s.input, { marginTop: 8 }]}
            value={adjustReason}
            onChangeText={setAdjustReason}
            placeholder="Reason (required)"
            placeholderTextColor={colors.muted}
            maxLength={300}
            editable={!busy && !pending && !pendingLoading && !pendingError}
          />
          <PrimaryButton label={busy ? 'Saving…' : 'Receive stock'} onPress={receive} disabled={busy || !!pending || pendingLoading || !!pendingError} />
          <View style={[s.row, { flexWrap: 'wrap', marginTop: 8 }]}>
            {(['damage', 'correction', 'recount'] as const).map((k) => (
              <TouchableOpacity key={k} disabled={busy || !!pending || pendingLoading || !!pendingError} onPress={() => void adjust(k)} style={[s.pill, { marginBottom: 4 }, (busy || !!pending || pendingLoading || !!pendingError) && s.disabledButton]}>
                <Text style={s.pillText}>{k}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {movementsFor === editing.id && movements.length > 0 && (
            <View style={{ marginTop: 12 }}>
              <Text style={type.h3}>Ledger</Text>
              {movements.slice(0, 5).map((m) => (
                <Text key={m.id} style={[type.small, { marginTop: 4 }]}>
                  {m.kind} {m.qtyDelta > 0 ? '+' : ''}{m.qtyDelta} · {m.reason}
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
        <View style={{ flex: 1, backgroundColor: colors.darkPanel }}>
          <CameraView
            ref={cameraRef}
            style={{ flex: 1 }}
            facing="back"
            onCameraReady={() => setCameraReady(true)}
          />
          <View style={{ padding: 16, backgroundColor: colors.darkPanel }}>
            <Text style={{ color: colors.ink, textAlign: 'center', marginBottom: 8 }}>
              Frame the item, then capture. Capture saves the compressed photo to staging after you approve it.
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
