// La Posta API client — typed fetch wrapper for /api/v1 (docs/api-spec.md,
// docs/api-contract.yaml). Base URL comes from EXPO_PUBLIC_API_BASE_URL;
// empty string = intentionally unavailable; the app surfaces a configuration error.
// Staff token lives ONLY in expo-secure-store. No hardcoded API URL,
// no token/PIN values anywhere in this file.
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { createReceiptCoordinator, normalizeStaffId, validateReceiptResponse } from './receipt';
import type { PendingReceipt } from './receipt';
export type { PendingReceipt } from './receipt';

import { API_BASE_URL } from './runtimeConfig';
export { API_BASE_URL } from './runtimeConfig';

const TOKEN_KEY = 'laposta.staffToken';
const SESSION_KEY = 'laposta.staffSession';

// Bound network waits so a disconnected device can enter the safe offline-sale path.
const REQUEST_TIMEOUT_MS = 15_000;

// ---------------------------------------------------------------- types ---

export type Role = 'owner' | 'staff' | 'consultant';
export type PaymentMethod =
  | 'cash'
  | 'check'
  | 'la_posta_payments'
  | 'square'
  | 'clover'
  | 'card_terminal'
  | 'pay_in_store'
  | 'gift_card';
export type PaymentStatus =
  | 'recorded'
  | 'pending'
  | 'succeeded'
  | 'failed'
  | 'refunded'
  | 'voided';
export type OrderStatus =
  | 'new'
  | 'preparing'
  | 'ready'
  | 'picked_up'
  | 'shipped'
  | 'cancelled';

export interface Product {
  id: number;
  name: string;
  category: string;
  sizes: string[];
  /** null = Dana has not priced this yet. Never invent a price. */
  priceCents: number | null;
  stock: number;
  imageKey?: string | null;
  imageUrl?: string | null;
  description?: string | null;
  hidden?: boolean;
}

export interface StaffPlace {
  id: number;
  name: string;
  role: Role;
  active: boolean;
  hasPin: boolean;
  lastLoginAt?: string | null;
}

export interface StaffSession {
  staffId: number;
  name: string;
  role: Role;
  token: string;
}

export interface SaleItem {
  productId: number | null;
  productName: string;
  size?: string | null;
  qty: number;
  priceCents: number;
}

export interface Sale {
  id: number;
  receiptNumber: string;
  method: PaymentMethod;
  status: string;
  paymentStatus: PaymentStatus;
  subtotalCents: number;
  taxCents: number;
  discountCents: number;
  totalCents: number;
  tenderedCents?: number | null;
  changeCents?: number | null;
  checkNumber?: string | null;
  customerName?: string | null;
  items: SaleItem[];
  createdAt: string;
}

export interface Order {
  id: number;
  status: OrderStatus;
  customerName?: string | null;
  customerPhone?: string | null;
  items: SaleItem[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface Customer {
  id: number;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  vip?: boolean;
  marketingConsent?: boolean;
  loyaltyCents?: number;
  rewardAvailableCents?: number;
}

export interface SignupResult {
  id: number;
  rewardCode: string;
  discountPct: number;
}

export interface LookupResult {
  customer: Customer | null;
  unusedRewardCents: number;
  loyaltyProgressCents: number;
  visits: number;
  posts: number;
}

export interface Closeout {
  date: string;
  byMethod: Record<string, number>;
  refundsCents: number;
  taxCents: number;
  netCents: number;
  voidedCount: number;
  saleCount: number;
  grossCents?: number;
  voidedCents?: number;
}

export interface BooksSummary {
  salesCents: number;
  expensesCents: number;
  refundsCents: number;
  taxCents: number;
}

export interface LaunchAnswers {
  holidayHours?: string | null;
  shippingPolicy?: string | null;
  returnPolicy?: string | null;
  holdPolicy?: string | null;
  privacyUrl?: string | null;
  supportUrl?: string | null;
  loyaltyWording?: string | null;
  liveSlot?: string | null;
}

export interface Settings {
  taxRatePct: number;
  deliveryFeeCents: number;
  freeDeliveryAtCents: number;
  loyaltyThresholdCents: number;
  loyaltyRewardCents: number;
  loyaltyVipRewardCents: number;
  launchAnswers?: LaunchAnswers;
}

export interface Business {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
}

export interface Dashboard {
  openOrders: number;
  todaySalesCents: number;
  todaySaleCount: number;
  lowStockCount: number;
  unpricedCount: number;
}

export interface LaunchReadiness {
  ready: string[];
  blockers: { label: string; target: string }[];
  ledgerBalanced: boolean;
}

export interface ApiHealth {
  ok: boolean;
  service: string;
  contractVersion: string;
  storeMode?: "memory" | "postgres";
  configuredStoreMode?: "memory" | "postgres";
  storeStatus?: "memory" | "ready" | "schema_missing" | "unavailable";
  schemaReady?: boolean;
  durableStoreReady?: boolean;
  missingTableCount?: number;
  businessName?: string;
}

export interface PaymentConnection {
  provider: 'stripe' | 'square' | 'clover';
  status: 'not_connected' | 'connected';
}

export interface Look {
  id: number;
  name: string;
  productIds: number[];
}

export interface FaireOrder {
  id: number;
  brand: string;
  status: string;
  totalCents?: number | null;
  createdAt: string;
}

export interface InventoryMovement {
  id: number;
  productId: number;
  kind: string;
  qtyDelta: number;
  reason: string | null;
  createdAt: string;
}

const PENDING_RECEIPT_KEY = 'laposta.pendingInventoryReceipt';
const receiptCoordinator = createReceiptCoordinator({
  read: async () => Platform.OS === 'web'
    ? globalThis.localStorage.getItem(PENDING_RECEIPT_KEY)
    : SecureStore.getItemAsync(PENDING_RECEIPT_KEY),
  write: async (value) => {
    if (Platform.OS === 'web') globalThis.localStorage.setItem(PENDING_RECEIPT_KEY, value);
    else await SecureStore.setItemAsync(PENDING_RECEIPT_KEY, value);
  },
  remove: async () => {
    if (Platform.OS === 'web') globalThis.localStorage.removeItem(PENDING_RECEIPT_KEY);
    else await SecureStore.deleteItemAsync(PENDING_RECEIPT_KEY);
  },
});
export const getPendingReceipt = receiptCoordinator.read;
export const discardPendingReceipt = receiptCoordinator.discard;
export const submitPendingReceipt = receiptCoordinator.submit;

export interface AuditEvent {
  id: number;
  actor: string;
  action: string;
  detail?: string | null;
  createdAt: string;
}

export interface DeviceInfo {
  id: number;
  label: string;
  platform?: string | null;
  appVersion?: string | null;
  lastActivityAt?: string | null;
}

export interface CreateSaleInput {
  method: PaymentMethod;
  items: SaleItem[];
  discountPct: number;
  checkNumber?: string | null;
  tenderedCents?: number | null;
  customerId?: number | null;
  customerName?: string | null;
  signupId?: number | null;
  useLoyaltyReward?: boolean;
  fifthDiscountCents?: number;
  orderId?: number | null;
  clientRef?: string | null;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// ------------------------------------------------- seed fallback (display) --
// Approved seed catalog (db/seed-approved.json: 11 products, 81 units).
// Used ONLY as a labelled fallback when the API is unreachable — never as a
// source of truth, and never with invented prices (null stays null).
export const SEED_PRODUCTS: Product[] = [
  { id: 1, name: 'Embroidered Jeans', category: 'Jeans', sizes: ['0', '2', '4', '6', '8', '10', '12', '14'], priceCents: null, stock: 12 },
  { id: 2, name: 'Fringed Jacket', category: 'Jackets', sizes: ['S', 'M', 'L', 'XL'], priceCents: null, stock: 6 },
  { id: 3, name: 'Embroidered Jacket', category: 'Jackets', sizes: ['S', 'M', 'L', 'XL'], priceCents: null, stock: 5 },
  { id: 4, name: 'Silver Heeled Boots', category: 'Boots', sizes: ['6', '7', '8', '9', '10'], priceCents: null, stock: 4 },
  { id: 5, name: 'Turquoise Heels', category: 'Boots', sizes: ['6', '7', '8', '9'], priceCents: null, stock: 3 },
  { id: 6, name: 'Beige Booties', category: 'Boots', sizes: ['6', '7', '8', '9', '10'], priceCents: null, stock: 7 },
  { id: 7, name: 'Sparkly Black Boot', category: 'Boots', sizes: ['6', '7', '8', '9'], priceCents: null, stock: 2 },
  { id: 8, name: 'Turquoise Belt', category: 'Accessories', sizes: ['S', 'M', 'L', 'XL'], priceCents: 9890, stock: 9 },
  { id: 9, name: 'Knit Sweater', category: 'Sweaters', sizes: ['S', 'M', 'L', 'XL'], priceCents: null, stock: 8 },
  { id: 10, name: 'Western Top', category: 'Tops', sizes: ['S', 'M', 'L', 'XL'], priceCents: null, stock: 10 },
  { id: 11, name: 'Leather Roses', category: 'Accessories', sizes: ['One size'], priceCents: null, stock: 15 },
];

export const SEED_BUSINESS: Business = {
  id: 1,
  name: 'La Posta Boutique',
  address: '412 N Broadway St, Post, TX 79356',
  phone: '(806) 495-2648',
  email: 'dana.emiliano@yahoo.com',
  hours: 'Mon-Sat 10-5',
};

export const SEED_SETTINGS: Settings = {
  taxRatePct: 8.25,
  deliveryFeeCents: 895,
  freeDeliveryAtCents: 15000,
  loyaltyThresholdCents: 10000,
  loyaltyRewardCents: 500,
  loyaltyVipRewardCents: 1000,
};

// Shop the Look: names only — product links come from the live catalog.
// (No look photos exist yet; photos are a Dana blocker, never invented.)
export const SHOP_THE_LOOK: { name: string; productNames: string[] }[] = [
  { name: 'Look 1 — Embroidered denim', productNames: ['Embroidered Jeans', 'Western Top', 'Turquoise Belt'] },
  { name: 'Look 2 — Fringe night', productNames: ['Fringed Jacket', 'Sparkly Black Boot'] },
  { name: 'Look 3 — Turquoise day', productNames: ['Turquoise Heels', 'Turquoise Belt', 'Knit Sweater'] },
  { name: 'Look 4 — Western classic', productNames: ['Embroidered Jacket', 'Beige Booties', 'Leather Roses'] },
];


export function newClientRef(): string {
  // Idempotency key for sales/orders: unique per business, repeat-safe.
  return 'lp-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function apiErrorMessage(value: unknown, status: number): string {
  const raw = asRecord(value);
  if (typeof raw.message === 'string' && raw.message.length > 0) return raw.message;
  const nested = asRecord(raw.error);
  if (typeof nested.message === 'string' && nested.message.length > 0) return nested.message;
  return `Request failed (${status})`;
}

function stringOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function normalizeProduct(value: unknown): Product {
  const raw = asRecord(value);
  const numericPrice =
    raw.priceCents === null || raw.priceCents === undefined ? null : Number(raw.priceCents);
  const numericStock = Number(raw.stock);
  return {
    id: Number(raw.id),
    name: typeof raw.name === 'string' ? raw.name : '',
    category: typeof raw.category === 'string' ? raw.category : '',
    sizes: Array.isArray(raw.sizes)
      ? raw.sizes.filter((size): size is string => typeof size === 'string')
      : [],
    priceCents: numericPrice !== null && Number.isFinite(numericPrice) ? numericPrice : null,
    stock: Number.isFinite(numericStock) ? numericStock : 0,
    imageKey: stringOrNull(raw.imageKey),
    imageUrl: stringOrNull(raw.imageUrl),
    description: stringOrNull(raw.description),
    hidden: raw.hidden === true,
  };
}

function normalizeStaffPlace(value: unknown): StaffPlace {
  const raw = asRecord(value);
  return {
    id: Number(raw.id),
    name: typeof raw.name === 'string' ? raw.name : '',
    role: raw.role as Role,
    active: typeof raw.active === 'boolean' ? raw.active : raw.isActive === true,
    hasPin: typeof raw.hasPin === 'boolean' ? raw.hasPin : raw.pinHash != null,
    lastLoginAt: stringOrNull(raw.lastLoginAt),
  };
}

function normalizeCustomer(value: unknown): Customer {
  const raw = asRecord(value);
  const loyaltyCents =
    typeof raw.loyaltyCents === 'number'
      ? raw.loyaltyCents
      : typeof raw.loyaltyPointsCents === 'number'
        ? raw.loyaltyPointsCents
        : 0;
  return {
    id: Number(raw.id),
    name: stringOrNull(raw.name),
    phone: stringOrNull(raw.phone),
    email: stringOrNull(raw.email),
    vip: raw.vip === true || raw.isVip === true,
    marketingConsent: raw.marketingConsent === true,
    loyaltyCents,
    rewardAvailableCents:
      typeof raw.rewardAvailableCents === 'number'
        ? raw.rewardAvailableCents
        : loyaltyCents >= 10000
          ? 500
          : 0,
  };
}

function normalizeLaunchAnswers(value: unknown): LaunchAnswers {
  const raw = asRecord(value);
  return {
    holidayHours: stringOrNull(raw.holidayHours),
    shippingPolicy: stringOrNull(raw.shippingPolicy ?? raw.shipping),
    returnPolicy: stringOrNull(raw.returnPolicy ?? raw.returns),
    holdPolicy: stringOrNull(raw.holdPolicy ?? raw.holds),
    privacyUrl: stringOrNull(raw.privacyUrl),
    supportUrl: stringOrNull(raw.supportUrl),
    loyaltyWording: stringOrNull(raw.loyaltyWording),
    liveSlot: stringOrNull(raw.liveSlot),
  };
}

function launchAnswersPayload(answers: LaunchAnswers): Record<string, string | null> {
  return {
    holidayHours: answers.holidayHours ?? null,
    shipping: answers.shippingPolicy ?? null,
    returns: answers.returnPolicy ?? null,
    holds: answers.holdPolicy ?? null,
    privacyUrl: answers.privacyUrl ?? null,
    supportUrl: answers.supportUrl ?? null,
    loyaltyWording: answers.loyaltyWording ?? null,
    liveSlot: answers.liveSlot ?? null,
  };
}

function normalizePaymentConnections(value: unknown): PaymentConnection[] {
  if (Array.isArray(value)) return value as PaymentConnection[];
  const raw = asRecord(value);
  return Object.entries(raw).map(([provider, entry]) => {
    const state = asRecord(entry);
    return {
      provider: provider as PaymentConnection['provider'],
      status: state.status === 'connected' ? 'connected' : 'not_connected',
    };
  });
}

// ---------------------------------------------------------------- client ---

export class ApiClient {
  private token: string | null = null;

  setToken(token: string | null): void {
    this.token = token;
  }

  get hasToken(): boolean {
    return this.token !== null;
  }

  /** Persist a staff session (token + summary) in SecureStore only. */
  async saveSession(session: StaffSession): Promise<void> {
    this.token = session.token;
    await SecureStore.setItemAsync(TOKEN_KEY, session.token);
    await SecureStore.setItemAsync(
      SESSION_KEY,
      JSON.stringify({ staffId: session.staffId, name: session.name, role: session.role }),
    );
  }

  async restoreSession(): Promise<StaffSession | null> {
    const [token, raw] = await Promise.all([
      SecureStore.getItemAsync(TOKEN_KEY),
      SecureStore.getItemAsync(SESSION_KEY),
    ]);
    if (!token || !raw) return null;
    try {
      const summary = JSON.parse(raw) as { staffId: unknown; name: string; role: Role };
      const staffId = normalizeStaffId(summary.staffId);
      if (staffId === null) return null;
      this.token = token;
      return { ...summary, staffId, token };
    } catch {
      return null;
    }
  }

  async clearSession(): Promise<void> {
    this.token = null;
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEY),
      SecureStore.deleteItemAsync(SESSION_KEY),
    ]);
  }

  private async request<T>(
    path: string,
    options: { method?: string; body?: unknown; auth?: boolean } = {},
  ): Promise<T> {
    if (!API_BASE_URL) {
      throw new ApiError(0, 'No API configured yet — set EXPO_PUBLIC_API_BASE_URL.');
    }
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (options.auth !== false && this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    let res: Response;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      res = await fetch(`${API_BASE_URL}/api/v1${path}`, {
        method: options.method ?? 'GET',
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });
    } catch (e) {
      if (controller.signal.aborted) {
        throw new ApiError(0, 'The request timed out. Check your connection and try again.');
      }
      throw new ApiError(0, e instanceof Error ? e.message : 'Network error');
    } finally {
      clearTimeout(timeout);
    }
    const text = await res.text();
    let data: unknown = null;
    if (text) {
      try {
        data = JSON.parse(text) as unknown;
      } catch {
        data = text;
      }
    }
    if (!res.ok) {
      throw new ApiError(res.status, apiErrorMessage(data, res.status));
    }
    return data as T;
  }

  // ---- auth & staff ----
  async claimStaff(staffId: number, pin: string): Promise<{ token: string; staff: StaffPlace }> {
    const data = await this.request<{ token: string; staff: unknown }>(
      '/auth/staff/claim',
      { method: 'POST', body: { staffId, pin }, auth: false },
    );
    return { token: data.token, staff: normalizeStaffPlace(data.staff) };
  }
  async loginStaff(
    staffId: number,
    pin: string,
    deviceLabel?: string,
  ): Promise<{ token: string; staff: StaffPlace }> {
    const data = await this.request<{ token: string; staff: unknown }>('/auth/staff/login', {
      method: 'POST',
      body: { staffId, pin, deviceLabel, platform: 'expo', appVersion: '0.1.0' },
      auth: false,
    });
    return { token: data.token, staff: normalizeStaffPlace(data.staff) };
  }
  logoutStaff(): Promise<void> {
    return this.request('/auth/staff/logout', { method: 'POST' });
  }
  async getStaff(): Promise<StaffPlace[]> {
    const data = await this.request<{ staff: unknown[] }>('/staff');
    return data.staff.map(normalizeStaffPlace);
  }
  async inviteStaff(name: string, role: Role): Promise<StaffPlace> {
    const data = await this.request<{ staff: unknown }>('/staff', { method: 'POST', body: { name, role } });
    return normalizeStaffPlace(data.staff);
  }
  async setStaffActive(id: number, active: boolean): Promise<StaffPlace> {
    const data = await this.request<{ staff: unknown }>(
      '/staff/' + id + '/active',
      { method: 'POST', body: { active } },
    );
    return normalizeStaffPlace(data.staff);
  }

  // ---- catalog & inventory ----
  async getProducts(): Promise<Product[]> {
    const data = await this.request<{ products: Product[] }>('/catalog', { auth: false });
    if (!Array.isArray(data?.products)) throw new ApiError(0, 'The catalog response was invalid.');
    return data.products.map(normalizeProduct);
  }
  async getAdminProducts(): Promise<Product[]> {
    const data = await this.request<{ products: unknown[] }>('/products');
    return data.products.map(normalizeProduct);
  }
  async saveProduct(product: Partial<Product> & { id?: number | null }): Promise<Product> {
    const data = await this.request<{ product: Product }>('/products', { method: 'POST', body: product });
    return normalizeProduct(data.product);
  }
  deleteProduct(id: number): Promise<void> {
    return this.request(`/products/${id}`, { method: 'DELETE' });
  }
  async setProductPhoto(id: number, imageKey: string): Promise<{ product: Product }> {
    const data = await this.request<{ product: unknown }>(
      '/products/' + id + '/photo',
      { method: 'POST', body: { imageKey } },
    );
    return { product: normalizeProduct(data.product) };
  }
  async removeProductPhoto(id: number): Promise<{ product: Product }> {
    const data = await this.request<{ product: unknown }>(
      '/products/' + id + '/photo',
      { method: 'DELETE' },
    );
    return { product: normalizeProduct(data.product) };
  }
  async receiveInventory(receipt: PendingReceipt): Promise<{ movement: InventoryMovement; balanceAfter: number; duplicate: boolean }> {
    const { productId, qty, reason, clientRef } = receipt;
    const result = await this.request<{ movement: InventoryMovement; balanceAfter: number; duplicate: boolean }>(
      '/inventory/receive', { method: 'POST', body: { productId, qty, reason, clientRef } },
    );
    return validateReceiptResponse(result, receipt);
  }
  async adjustInventory(productId: number, qtyDelta: number, kind: string, reason: string): Promise<InventoryMovement> {
    const data = await this.request<{ movement: InventoryMovement }>(
      '/inventory/adjust',
      { method: 'POST', body: { productId, qtyDelta, kind, reason } },
    );
    return data.movement;
  }
  async getInventoryMovements(productId?: number): Promise<InventoryMovement[]> {
    const path = '/inventory/movements' + (productId ? '?productId=' + productId : '');
    const data = await this.request<{ movements: InventoryMovement[] }>(path);
    if (!Array.isArray(data?.movements)) throw new ApiError(0, 'The inventory ledger response was invalid.');
    return data.movements;
  }
  async getLooks(): Promise<Look[]> {
    const data = await this.request<{ looks: Look[] }>('/looks', { auth: false });
    return data.looks;
  }

  // ---- sales & orders ----
  async createSale(body: CreateSaleInput): Promise<Sale> {
    const data = await this.request<{ sale: Sale }>(
      '/sales',
      { method: 'POST', body: { ...body, clientRef: body.clientRef ?? newClientRef() } },
    );
    return data.sale;
  }
  async getSales(): Promise<Sale[]> {
    const data = await this.request<{ sales: Sale[] }>('/sales');
    return data.sales;
  }
  async refundSale(id: number, amountCents: number, note?: string): Promise<Sale> {
    const data = await this.request<{ sale: Sale }>(
      '/sales/' + id + '/refund',
      { method: 'POST', body: { amountCents, note: note ?? null } },
    );
    return data.sale;
  }
  async voidSale(id: number, reason?: string): Promise<Sale> {
    const data = await this.request<{ sale: Sale }>(
      '/sales/' + id + '/void',
      { method: 'POST', body: { reason: reason ?? null } },
    );
    return data.sale;
  }
  async createOrder(body: {
    customerName: string;
    customerPhone: string;
    items: SaleItem[];
    clientRef?: string | null;
  }): Promise<Order> {
    const data = await this.request<{ order: Order }>(
      '/orders',
      { method: 'POST', body: { ...body, clientRef: body.clientRef ?? newClientRef() }, auth: false },
    );
    return data.order;
  }
  async getOrders(): Promise<Order[]> {
    const data = await this.request<{ orders: Order[] }>('/orders');
    return data.orders;
  }
  async setOrderStatus(id: number, status: OrderStatus): Promise<Order> {
    const data = await this.request<{ order: Order }>(
      '/orders/' + id + '/status',
      { method: 'POST', body: { status } },
    );
    return data.order;
  }
  async markOrderPaid(id: number): Promise<Order> {
    const data = await this.request<{ order: Order }>('/orders/' + id + '/paid', { method: 'POST' });
    return data.order;
  }

  // ---- money ----
  async getCloseoutToday(): Promise<Closeout> {
    const data = await this.request<{
      date: string;
      byMethod: Record<string, number>;
      refundsCents: number;
      taxCents: number;
      netCents: number;
      voidedCount: number;
      voidedCents: number;
      salesCount: number;
      grossCents: number;
    }>('/closeout/today');
    return {
      date: data.date,
      byMethod: data.byMethod,
      refundsCents: data.refundsCents,
      taxCents: data.taxCents,
      netCents: data.netCents,
      voidedCount: data.voidedCount,
      saleCount: data.salesCount,
      grossCents: data.grossCents,
      voidedCents: data.voidedCents,
    };
  }
  async getBooks(start: string, end: string): Promise<{ summary: BooksSummary; salesCsv: string; expensesCsv: string; summaryCsv: string }> {
    const data = await this.request<{
      summary: { grossCents: number; expensesCents: number; refundsCents: number; taxCents: number };
      csv: { sales: string; expenses: string; summary: string };
    }>('/books?start=' + start + '&end=' + end);
    return {
      summary: {
        salesCents: data.summary.grossCents,
        expensesCents: data.summary.expensesCents,
        refundsCents: data.summary.refundsCents,
        taxCents: data.summary.taxCents,
      },
      salesCsv: data.csv.sales,
      expensesCsv: data.csv.expenses,
      summaryCsv: data.csv.summary,
    };
  }
  getHealth(): Promise<ApiHealth> {
    return this.request("/health", { auth: false });
  }

  async getPaymentsConnections(): Promise<PaymentConnection[]> {
    const data = await this.request<{ connections: unknown }>('/payments/connections');
    return normalizePaymentConnections(data.connections);
  }

  // ---- customers & loyalty ----
  async createSignup(body: { phone: string; email?: string | null; marketingConsent: boolean }): Promise<SignupResult> {
    const data = await this.request<{ signup: SignupResult }>('/signups', { method: 'POST', body, auth: false });
    return data.signup;
  }
  async setTextConsent(id: number, optedIn: boolean) {
    await this.request('/customers/' + id + '/text-consent', { method: 'POST', body: { optedIn } });
  }
  async registerLayout(layout?: string[]): Promise<string[]> {
    const result = await this.request<{ layout: string[] }>('/register/layout',
      layout ? { method: 'PUT', body: { layout } } : {});
    return result.layout;
  }
  async getCustomers(): Promise<Customer[]> {
    const data = await this.request<{ customers: unknown[] }>('/customers');
    return data.customers.map(normalizeCustomer);
  }
  async saveCustomer(customer: Partial<Customer> & { id?: number | null }): Promise<Customer> {
    const data = await this.request<{ customer: unknown }>('/customers', { method: 'POST', body: customer });
    return normalizeCustomer(data.customer);
  }
  async reviewPost(id: number, postUrl: string) {
    await this.request('/customers/' + id + '/vip-post', { method: 'POST', body: { postUrl, reviewed: true } });
  }
  async lookupCustomer(phone: string): Promise<LookupResult> {
    const data = await this.request<{ customer: unknown | null; reward: unknown | null; progress?: { visits: number; posts: number } }>(
      '/customers/lookup?phone=' + encodeURIComponent(phone),
    );
    const reward = asRecord(data.reward);
    return {
      customer: data.customer ? normalizeCustomer(data.customer) : null,
      unusedRewardCents: typeof reward.availableCents === 'number' ? reward.availableCents : 0,
      visits: data.progress?.visits ?? 0, posts: data.progress?.posts ?? 0,
      loyaltyProgressCents: typeof reward.pointsCents === 'number' ? reward.pointsCents : 0,
    };
  }

  // ---- business, settings, launch ----
  async getBusiness(): Promise<Business> {
    const data = await this.request<{ business: Business }>('/business', { auth: false });
    return data.business;
  }
  async getSettings(): Promise<Settings> {
    const data = await this.request<{ settings: Settings; launchAnswers: unknown }>('/settings', { auth: false });
    return { ...data.settings, launchAnswers: normalizeLaunchAnswers(data.launchAnswers) };
  }
  async putSettings(settings: Partial<Settings>): Promise<Settings> {
    const data = await this.request<{ settings: Settings }>('/settings', { method: 'PUT', body: settings });
    return data.settings;
  }
  async putLaunchAnswers(answers: LaunchAnswers): Promise<LaunchAnswers> {
    const data = await this.request<{ launchAnswers: unknown }>(
      '/launch-answers',
      { method: 'PUT', body: launchAnswersPayload(answers) },
    );
    return normalizeLaunchAnswers(data.launchAnswers);
  }
  async getLaunchReadiness(): Promise<LaunchReadiness> {
    const data = await this.request<{
      ready: boolean;
      blockers: { message: string; link: string }[];
      readyItems: string[];
      ledgerBalanced: boolean;
    }>('/launch-readiness');
    return {
      ready: data.readyItems,
      blockers: data.blockers.map((b) => ({ label: b.message, target: b.link })),
      ledgerBalanced: data.ledgerBalanced,
    };
  }
  async getDashboard(): Promise<Dashboard> {
    const data = await this.request<{
      todaySalesTotalCents: number;
      todaySalesCount: number;
      openOrders: number;
      lowStock: unknown[];
      unpricedCount: number;
    }>('/dashboard');
    return {
      todaySalesCents: data.todaySalesTotalCents,
      todaySaleCount: data.todaySalesCount,
      openOrders: data.openOrders,
      lowStockCount: data.lowStock.length,
      unpricedCount: data.unpricedCount,
    };
  }
  async getAuditEvents(): Promise<AuditEvent[]> {
    const data = await this.request<{ auditEvents: AuditEvent[] }>('/audit-events');
    return data.auditEvents;
  }
  async getDevices(): Promise<DeviceInfo[]> {
    const data = await this.request<{ devices: DeviceInfo[] }>('/devices');
    return data.devices;
  }
  async getFaireOrders(): Promise<FaireOrder[]> {
    const data = await this.request<{ faireOrders: unknown[] }>('/faire-orders');
    return data.faireOrders.map((value) => {
      const raw = asRecord(value);
      return {
        id: Number(raw.id),
        brand: typeof raw.brand === 'string' ? raw.brand : typeof raw.vendor === 'string' ? raw.vendor : '',
        status: typeof raw.status === 'string' ? raw.status : '',
        totalCents: typeof raw.totalCents === 'number' ? raw.totalCents : null,
        createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
      };
    });
  }
}

export const api = new ApiClient();
