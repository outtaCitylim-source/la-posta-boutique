// La Posta API client — typed fetch wrapper for /api/v1 (docs/api-spec.md,
// docs/api-contract.yaml). Base URL comes from EXPO_PUBLIC_API_BASE_URL;
// empty string = same-origin staging placeholder (no live server yet).
// Staff token lives ONLY in expo-secure-store. No hardcoded API URL,
// no token/PIN values anywhere in this file.
import * as SecureStore from 'expo-secure-store';

export const API_BASE_URL: string =
  (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').replace(/\/$/, '');

const TOKEN_KEY = 'laposta.staffToken';
const SESSION_KEY = 'laposta.staffSession';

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
}

export interface Closeout {
  date: string;
  byMethod: Record<string, number>;
  refundsCents: number;
  taxCents: number;
  netCents: number;
  voidedCount: number;
  saleCount: number;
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

export interface PendingReceipt {
  apiBaseUrl: string;
  staffId: number;
  productId: number;
  qty: number;
  reason: string;
  clientRef: string;
}

const PENDING_RECEIPT_KEY = 'laposta.pendingInventoryReceipt';
let pendingReceiptWrite: Promise<void> | null = null;

export async function getPendingReceipt(): Promise<PendingReceipt | null> {
  if (pendingReceiptWrite) await pendingReceiptWrite;
  const raw = await SecureStore.getItemAsync(PENDING_RECEIPT_KEY);
  if (raw === null) return null;
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object' ||
      !('apiBaseUrl' in value) || typeof value.apiBaseUrl !== 'string' ||
      !('staffId' in value) || typeof value.staffId !== 'number' ||
      !('productId' in value) || typeof value.productId !== 'number' ||
      !('qty' in value) || typeof value.qty !== 'number' ||
      !('reason' in value) || typeof value.reason !== 'string' ||
      !('clientRef' in value) || typeof value.clientRef !== 'string') {
    throw new Error('Pending receipt data is invalid. Do not create another receipt until it is reconciled.');
  }
  return value as PendingReceipt;
}

export async function savePendingReceipt(receipt: PendingReceipt): Promise<void> {
  const write = SecureStore.setItemAsync(PENDING_RECEIPT_KEY, JSON.stringify(receipt));
  pendingReceiptWrite = write;
  try {
    await write;
  } finally {
    if (pendingReceiptWrite === write) pendingReceiptWrite = null;
  }
}

export function clearPendingReceipt(): Promise<void> {
  return SecureStore.deleteItemAsync(PENDING_RECEIPT_KEY);
}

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

// ---------------------------------------------------------------- client ---

export function newClientRef(): string {
  // Idempotency key for sales/orders: unique per business, repeat-safe.
  return `lp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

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
      const summary = JSON.parse(raw) as { staffId: number; name: string; role: Role };
      this.token = token;
      return { ...summary, token };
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
    try {
      res = await fetch(`${API_BASE_URL}/api/v1${path}`, {
        method: options.method ?? 'GET',
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      });
    } catch (e) {
      throw new ApiError(0, e instanceof Error ? e.message : 'Network error');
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
      const message =
        data && typeof data === 'object' && 'error' in data &&
        data.error && typeof data.error === 'object' &&
        'message' in data.error && typeof data.error.message === 'string'
          ? data.error.message
          : `Request failed (${res.status})`;
      throw new ApiError(res.status, message);
    }
    return data as T;
  }

  // ---- auth & staff ----
  claimStaff(staffId: number, pin: string): Promise<{ token: string; staff: StaffPlace }> {
    return this.request('/auth/staff/claim', { method: 'POST', body: { staffId, pin }, auth: false });
  }
  loginStaff(
    staffId: number,
    pin: string,
    deviceLabel?: string,
  ): Promise<{ token: string; staff: StaffPlace }> {
    return this.request('/auth/staff/login', {
      method: 'POST',
      body: { staffId, pin, deviceLabel, platform: 'expo', appVersion: '0.1.0' },
      auth: false,
    });
  }
  logoutStaff(): Promise<void> {
    return this.request('/auth/staff/logout', { method: 'POST' });
  }
  async getStaff(): Promise<StaffPlace[]> {
    const result = await this.request<{ staff: (Omit<StaffPlace, 'active'> & { isActive: boolean })[] }>('/staff');
    return result.staff.map(({ isActive, ...place }) => ({ ...place, active: isActive }));
  }
  inviteStaff(name: string, role: Role): Promise<StaffPlace> {
    return this.request('/staff', { method: 'POST', body: { name, role } });
  }
  setStaffActive(id: number, active: boolean): Promise<StaffPlace> {
    return this.request(`/staff/${id}/active`, { method: 'POST', body: { active } });
  }

  // ---- catalog & inventory ----
  async getProducts(): Promise<Product[]> {
    const result = await this.request<{ products: Product[] }>('/products');
    if (!Array.isArray(result?.products)) throw new ApiError(0, 'The catalog response was invalid.');
    return result.products;
  }
  async saveProduct(product: Partial<Product> & { id?: number | null }): Promise<Product> {
    const result = await this.request<{ product: Product }>('/products', { method: 'POST', body: product });
    return result.product;
  }
  deleteProduct(id: number): Promise<void> {
    return this.request(`/products/${id}`, { method: 'DELETE' });
  }
  adjustInventory(productId: number, qtyDelta: number, kind: string, reason: string): Promise<InventoryMovement> {
    return this.request('/inventory/adjust', { method: 'POST', body: { productId, qtyDelta, kind, reason } });
  }
  async getInventoryMovements(productId?: number): Promise<InventoryMovement[]> {
    const result = await this.request<{ movements: InventoryMovement[] }>(`/inventory/movements${productId ? `?productId=${productId}` : ''}`);
    if (!Array.isArray(result?.movements)) throw new ApiError(0, 'The inventory ledger response was invalid.');
    return result.movements;
  }
  receiveInventory(receipt: PendingReceipt): Promise<{ movement: InventoryMovement; balanceAfter: number; duplicate: boolean }> {
    const { productId, qty, reason, clientRef } = receipt;
    return this.request('/inventory/receive', { method: 'POST', body: { productId, qty, reason, clientRef } });
  }
  getLooks(): Promise<Look[]> {
    return this.request('/looks', { auth: false });
  }

  // ---- sales & orders ----
  createSale(body: {
    method: PaymentMethod;
    items: SaleItem[];
    discountPct: number;
    checkNumber?: string | null;
    tenderedCents?: number | null;
    customerId?: number | null;
    customerName?: string | null;
    signupId?: number | null;
    useLoyaltyReward?: boolean;
    orderId?: number | null;
  }): Promise<Sale> {
    // Idempotency: every sale carries a fresh clientRef (duplicate-tap guard).
    return this.request('/sales', { method: 'POST', body: { ...body, clientRef: newClientRef() } });
  }
  getSales(): Promise<Sale[]> {
    return this.request('/sales');
  }
  refundSale(id: number, amountCents: number, note?: string): Promise<Sale> {
    return this.request(`/sales/${id}/refund`, { method: 'POST', body: { amountCents, note: note ?? null } });
  }
  voidSale(id: number, reason?: string): Promise<Sale> {
    return this.request(`/sales/${id}/void`, { method: 'POST', body: { reason: reason ?? null } });
  }
  createOrder(body: {
    customerName: string;
    customerPhone: string;
    items: SaleItem[];
  }): Promise<Order> {
    return this.request('/orders', { method: 'POST', body: { ...body, clientRef: newClientRef() }, auth: false });
  }
  getOrders(): Promise<Order[]> {
    return this.request('/orders');
  }
  setOrderStatus(id: number, status: OrderStatus): Promise<Order> {
    return this.request(`/orders/${id}/status`, { method: 'POST', body: { status } });
  }
  markOrderPaid(id: number): Promise<Order> {
    return this.request(`/orders/${id}/paid`, { method: 'POST' });
  }

  // ---- money ----
  getCloseoutToday(): Promise<Closeout> {
    return this.request('/closeout/today');
  }
  getBooks(start: string, end: string): Promise<{ summary: BooksSummary; salesCsv: string; expensesCsv: string; summaryCsv: string }> {
    return this.request(`/books?start=${start}&end=${end}`);
  }
  getPaymentsConnections(): Promise<PaymentConnection[]> {
    return this.request('/payments/connections');
  }

  // ---- customers & loyalty ----
  createSignup(body: { phone: string; email?: string | null; marketingConsent: boolean }): Promise<SignupResult> {
    return this.request('/signups', { method: 'POST', body, auth: false });
  }
  getCustomers(): Promise<Customer[]> {
    return this.request('/customers');
  }
  saveCustomer(customer: Partial<Customer> & { id?: number | null }): Promise<Customer> {
    return this.request('/customers', { method: 'POST', body: customer });
  }
  lookupCustomer(phone: string): Promise<LookupResult> {
    return this.request(`/customers/lookup?phone=${encodeURIComponent(phone)}`);
  }

  // ---- business, settings, launch ----
  async getBusiness(): Promise<Business> {
    const result = await this.request<{ business: Business }>('/business');
    return result.business;
  }
  async getSettings(): Promise<Settings> {
    const result = await this.request<{ settings: Settings }>('/settings');
    return result.settings;
  }
  putSettings(settings: Partial<Settings>): Promise<Settings> {
    return this.request('/settings', { method: 'PUT', body: settings });
  }
  putLaunchAnswers(answers: LaunchAnswers): Promise<LaunchAnswers> {
    return this.request('/launch-answers', { method: 'PUT', body: answers });
  }
  getLaunchReadiness(): Promise<LaunchReadiness> {
    return this.request('/launch-readiness');
  }
  getDashboard(): Promise<Dashboard> {
    return this.request('/dashboard');
  }
  getAuditEvents(): Promise<AuditEvent[]> {
    return this.request('/audit-events');
  }
  getDevices(): Promise<DeviceInfo[]> {
    return this.request('/devices');
  }
  getFaireOrders(): Promise<FaireOrder[]> {
    return this.request('/faire-orders');
  }
}

export const api = new ApiClient();
