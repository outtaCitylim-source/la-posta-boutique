// La Posta P0 — seed-backed in-memory store (staging/demo only).
//
// State lives in memory. Without DATABASE_URL (see api/_lib/db.ts) every
// deploy/instance starts from db/seed-approved.json and forgets writes on
// restart. NEVER production.
//
// Canonical facts (from db/seed-approved.json — never invented here):
// - Business 1: La Posta Boutique, 412 N Broadway St, Post, TX 79356,
//   (806) 495-2648. Tax 8.25%, delivery $8.95, free delivery at $150.
// - 11 products / 81 units. ONLY Turquoise Belt is priced ($98.90 / 9890c);
//   the other 10 have priceCents null until Dana names them.
// - Staff places: Dana Bird (owner, invited/unclaimed) + one test staff
//   place (unclaimed). NO PIN values exist anywhere in this codebase.
//   PINs are set only by Dana herself via POST /auth/staff/claim and are
//   hashed with node:crypto scrypt — never stored, returned, or logged.

import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { SEED_APPROVED } from "./seed.js";

export const BUSINESS_ID = 1;
export const TAX_RATE_PCT = 8.25;

interface SeedFile {
  business: {
    id: number;
    name: string;
    address: string;
    phone: string;
    email: string;
    hours: string;
    hours_note: string;
  };
  settings: {
    tax_rate_pct: number;
    delivery_fee_cents: number;
    free_delivery_at_cents: number;
    loyalty_threshold_cents: number;
    loyalty_reward_cents: number;
    loyalty_vip_reward_cents: number;
  };
  products: {
    id: number;
    name: string;
    category: string;
    sizes: string[];
    price_cents: number | null;
    stock_seeded: number;
  }[];
}

// The seed file is snake_case (price_cents, tax_rate_pct, hours_note).
// Map it explicitly to the API's camelCase shapes — never read a seed
// field by a name it does not have.
const SEED = SEED_APPROVED as unknown as SeedFile;

export type Role = "owner" | "staff" | "consultant";
export type MovementKind =
  | "opening"
  | "sale"
  | "return"
  | "receiving"
  | "adjustment"
  | "damage"
  | "correction"
  | "recount"
  | "hold"
  | "hold_release";
export type PaymentStatus =
  | "recorded"
  | "pending"
  | "succeeded"
  | "failed"
  | "refunded"
  | "voided";
export type SaleMethod =
  | "cash"
  | "check"
  | "la_posta_payments"
  | "square"
  | "clover"
  | "card_terminal"
  | "pay_in_store"
  | "gift_card";

export interface StaffPlace {
  id: number;
  businessId: number;
  name: string;
  role: Role;
  isActive: boolean;
  /** scrypt hash string (`scrypt$v1$<saltHex>$<hashHex>`) or null while unclaimed. NEVER returned by the API. */
  pinHash: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface Product {
  id: number;
  businessId: number;
  name: string;
  category: string;
  description: string | null;
  sizes: string[];
  /** null = Dana has not priced this product yet. Never invent a price. */
  priceCents: number | null;
  hidden: boolean;
  imageKey: string | null;
  imageUrl: string | null;
  createdAt: string;
}

export interface Movement {
  id: number;
  businessId: number;
  productId: number;
  kind: MovementKind;
  qtyDelta: number;
  reason: string | null;
  refSaleId: number | null;
  refOrderId: number | null;
  createdBy: number | null;
  createdAt: string;
}

export interface ReceiveInventoryInput {
  productId: number;
  qty: number;
  reason: string;
  clientRef: string;
  staff: StaffPlace;
}

export type ReceiveInventoryResult =
  | { conflict: true }
  | { conflict: false; duplicate: boolean; movement: Movement };

export interface SaleItem {
  productId: number | null;
  productName: string;
  size: string | null;
  qty: number;
  priceCents: number;
}

// Hundredths of a point are retained between purchases.
export function vipNet(earned: number, spent: number, total: number, refunded: number, voided: boolean) {
  if (voided || refunded >= total) return 0;
  return earned - Math.round(earned * refunded / total) - spent;
}

export interface Sale {
  fifthVisit?: boolean;
  vipVisit?: boolean;
  vipSpent?: number;
  vipEarned?: number;
  id: number;
  businessId: number;
  receiptNumber: string;
  clientRef: string | null;
  method: SaleMethod;
  paymentStatus: PaymentStatus;
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
  tenderedCents: number | null;
  changeCents: number | null;
  checkNumber: string | null;
  customerId: number | null;
  customerName: string | null;
  signupId: number | null;
  items: SaleItem[];
  status: "completed" | "refunded" | "voided";
  refundedCents: number;
  createdBy: number | null;
  createdAt: string;
}

export type NewSale = Omit<Sale, "id" | "businessId" | "receiptNumber" | "createdAt">;

export interface SaleCreateResult {
  sale: Sale;
  created: boolean;
}

export type OrderStatus =
  | "new"
  | "preparing"
  | "ready"
  | "picked_up"
  | "shipped"
  | "cancelled";

export interface Order {
  id: number;
  businessId: number;
  clientRef?: string | null;
  customerId: number | null;
  customerName: string | null;
  customerPhone?: string | null;
  status: OrderStatus;
  fulfillment: "pickup" | "delivery" | "shipping";
  method: SaleMethod | null;
  paymentStatus: PaymentStatus;
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
  items: SaleItem[];
  createdAt: string;
}

export type NewOrder = Omit<Order, "id" | "businessId" | "createdAt">;

export interface OrderCreateResult {
  order: Order;
  created: boolean;
}

export interface Customer {
  id: number;
  businessId: number;
  name: string;
  phone: string | null;
  email: string | null;
  isVip: boolean;
  marketingConsent?: boolean;
  loyaltyPointsCents: number;
  createdAt: string;
}

export interface Signup {
  id: number;
  businessId: number;
  phone: string;
  email: string | null;
  rewardCode: string;
  discountPct: number;
  marketingConsent: boolean;
  consentText: string;
  consentVersion: string;
  consentChannel: string;
  consentAt: string;
  optOutMethod: string;
  createdAt: string;
}

export interface AuditEvent {
  id: number;
  businessId: number;
  actorStaffId: number | null;
  actorName: string | null;
  action: string;
  detail: Record<string, unknown>;
  createdAt: string;
}

export interface Device {
  id: number;
  businessId: number;
  staffId: number | null;
  label: string | null;
  platform: string | null;
  appVersion: string | null;
  lastActivityAt: string;
  isActive: boolean;
}

export interface TaskItem {
  id: number;
  businessId: number;
  title: string;
  done: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Look {
  id: string;
  name: string;
  productIds: number[];
}

export interface FaireOrder {
  id: number;
  businessId: number;
  vendor: string;
  status: "placed" | "received" | "cancelled";
  items: { productId: number | null; name: string; qty: number }[];
  createdAt: string;
}

export interface Hold {
  id: number;
  businessId: number;
  customerName: string | null;
  productId: number | null;
  qty: number;
  status: "active" | "released" | "converted";
  createdAt: string;
}

export interface Alert {
  id: number;
  businessId: number;
  message: string;
  level: "info" | "warning";
  createdAt: string;
}

export interface Expense {
  id: number;
  businessId: number;
  description: string;
  amountCents: number;
  category: string | null;
  date: string;
  createdAt: string;
}

export interface Business {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  hoursNote: string | null;
}

export interface Settings {
  taxRatePct: number;
  deliveryFeeCents: number;
  freeDeliveryAtCents: number;
  loyaltyThresholdCents: number;
  loyaltyRewardCents: number;
  loyaltyVipRewardCents: number;
}

export interface LaunchAnswers {
  holidayHours: string | null;
  shipping: string | null;
  returns: string | null;
  holds: string | null;
  privacyUrl: string | null;
  supportUrl: string | null;
  loyaltyWording: string | null;
  liveSlot: string | null;
}

export interface Session {
  token: string;
  staffId: number;
  expiresAt: string;
}

/** Fixed TCPA consent record. Wording version v1; Dana may replace the text. */
export const CONSENT_TEXT_V1 =
  "La Posta Boutique rewards: I agree to receive marketing messages about " +
  "rewards, sales, and new arrivals by text and/or email. Message/data rates " +
  "may apply. Reply STOP to opt out at any time.";
export const CONSENT_VERSION = "v1";
export const CONSENT_OPT_OUT = "Reply STOP to opt out";

/** The four verified looks. Product ids reference db/seed-approved.json only. */
export const LOOKS: Look[] = [
  { id: "rodeo-night", name: "Rodeo Night", productIds: [2, 4, 8] },
  { id: "sunday-best", name: "Sunday Best", productIds: [9, 10, 6] },
  { id: "date-night", name: "Date Night", productIds: [3, 5, 11] },
  { id: "sparkle-and-shine", name: "Sparkle & Shine", productIds: [7, 8, 11] },
];

// ---------------------------------------------------------------------------
// PIN hashing (node:crypto scrypt). PINs are never stored, returned, or logged.
// ---------------------------------------------------------------------------
export function hashPin(pin: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(pin, salt, 64);
  return `scrypt$v1$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPin(pin: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "scrypt" || parts[1] !== "v1") return false;
  const salt = Buffer.from(parts[2], "hex");
  const expected = Buffer.from(parts[3], "hex");
  const actual = scryptSync(pin, salt, 64);
  return (
    actual.length === expected.length && timingSafeEqual(actual, expected)
  );
}

export function newToken(): string {
  return randomBytes(32).toString("hex");
}

export function nowIso(): string {
  return new Date().toISOString();
}

function nextId<T extends { id: number }>(rows: T[]): number {
  return rows.reduce((m, r) => Math.max(m, r.id), 0) + 1;
}

// ---------------------------------------------------------------------------
// Store interface — implemented by MemoryStore here and PostgresStore in
// api/_lib/db.ts. The router only talks to this interface.
// ---------------------------------------------------------------------------
export interface Store {
  vipProgress(id: number): Promise<{ visits: number; posts: number }>;
  approvePost(id: number, key: string, actor: number): Promise<void>;
  setTextConsent(id: number, optedIn: boolean): Promise<void>;
  getRegisterLayout(): Promise<string[]>;
  saveRegisterLayout(layout: string[]): Promise<void>;
  readonly mode: "memory" | "postgres";
  getBusiness(): Promise<Business>;
  updateBusiness(patch: Partial<Business>): Promise<Business>;
  getSettings(): Promise<Settings>;
  updateSettings(patch: Partial<Settings>): Promise<Settings>;
  getLaunchAnswers(): Promise<LaunchAnswers>;
  updateLaunchAnswers(patch: Partial<LaunchAnswers>): Promise<LaunchAnswers>;

  listProducts(): Promise<Product[]>;
  getProduct(id: number): Promise<Product | null>;
  saveProduct(input: Omit<Partial<Product>, "id"> & { id?: number | null }): Promise<Product>;
  deleteProduct(id: number): Promise<boolean>;
  setProductPhoto(id: number, imageKey: string | null): Promise<Product | null>;

  stockTotal?(productIds: number[]): Promise<number>;
  stockOf(productId: number): Promise<number>;
  listMovements(productId?: number | null): Promise<Movement[]>;
  addMovement(m: Omit<Movement, "id" | "businessId" | "createdAt">): Promise<Movement>;
  receiveInventory(input: ReceiveInventoryInput): Promise<ReceiveInventoryResult>;

  listStaff(): Promise<StaffPlace[]>;
  getStaff(id: number): Promise<StaffPlace | null>;
  inviteStaff(name: string, role: Role): Promise<StaffPlace>;
  setStaffActive(id: number, active: boolean): Promise<StaffPlace | null>;
  claimStaff(id: number, pin: string): Promise<Session | null>;
  setLastLogin(id: number): Promise<void>;
  createSession(staffId: number): Promise<Session>;
  getSession(token: string): Promise<Session | null>;
  revokeSession(token: string): Promise<void>;
  listDevices(): Promise<Device[]>;
  registerDevice(staffId: number, d: { label?: string | null; platform?: string | null; appVersion?: string | null }): Promise<Device>;

  findSaleByClientRef(clientRef: string): Promise<Sale | null>;
  createSaleIfNew(s: NewSale): Promise<SaleCreateResult>;
  createSaleWithInventory(s: NewSale, actorStaffId: number | null): Promise<SaleCreateResult>;
  createSale(s: NewSale): Promise<Sale>;
  getSale(id: number): Promise<Sale | null>;
  listSales(): Promise<Sale[]>;
  updateSale(id: number, patch: Partial<Sale>): Promise<Sale | null>;
  settleSale(
    id: number,
    patch: Partial<Sale>,
    items: SaleItem[],
    restoreInventory: boolean,
    reason: string,
    actorStaffId: number | null,
  ): Promise<Sale | null>;

  findOrderByClientRef(clientRef: string): Promise<Order | null>;
  createOrderIfNew(o: NewOrder, actorStaffId?: number | null): Promise<OrderCreateResult>;
  createOrder(o: NewOrder, actorStaffId?: number | null): Promise<Order>;
  getOrder(id: number): Promise<Order | null>;
  listOrders(): Promise<Order[]>;
  updateOrder(id: number, patch: Partial<Order>): Promise<Order | null>;

  createSignup(s: Omit<Signup, "id" | "businessId" | "createdAt">): Promise<Signup>;
  listCustomers(): Promise<Customer[]>;
  getCustomer(id: number): Promise<Customer | null>;
  findCustomerByPhone(phone: string): Promise<Customer | null>;
  saveCustomer(input: Omit<Partial<Customer>, "id"> & { id?: number | null }): Promise<Customer>;

  addAuditEvent(e: Omit<AuditEvent, "id" | "businessId" | "createdAt">): Promise<AuditEvent>;
  listAuditEvents(limit?: number): Promise<AuditEvent[]>;

  listTasks(): Promise<TaskItem[]>;
  createTask(title: string): Promise<TaskItem>;
  updateTask(id: number, patch: Partial<TaskItem>): Promise<TaskItem | null>;
  deleteTask(id: number): Promise<boolean>;

  listLooks(): Promise<Look[]>;
  listFaireOrders(): Promise<FaireOrder[]>;
  createFaireOrder(vendor: string, items: FaireOrder["items"]): Promise<FaireOrder>;
  receiveFaireOrder(id: number, actorStaffId: number | null): Promise<FaireOrder | null>;

  listHolds(): Promise<Hold[]>;
  createHold(h: Omit<Hold, "id" | "businessId" | "createdAt">): Promise<Hold>;
  setHoldStatus(id: number, status: Hold["status"]): Promise<Hold | null>;
  listAlerts(): Promise<Alert[]>;
  createAlert(message: string, level: Alert["level"]): Promise<Alert>;

  listExpenses(): Promise<Expense[]>;
  addExpense(e: Omit<Expense, "id" | "businessId" | "createdAt">): Promise<Expense>;
  deleteExpense(id: number): Promise<boolean>;
}

// ---------------------------------------------------------------------------
// MemoryStore — seed-backed, per-instance. Staging/demo only.
// ---------------------------------------------------------------------------
export class MemoryStore implements Store {
  readonly mode = "memory" as const;
  private business: Business;
  private settings: Settings;
  private launchAnswers: LaunchAnswers;
  private products: Product[] = [];
  private movements: Movement[] = [];
  private staff: StaffPlace[] = [];
  private sessions = new Map<string, Session>();
  private devices: Device[] = [];
  private sales: Sale[] = [];
  private orders: Order[] = [];
  private signups: Signup[] = [];
  private customers: Customer[] = [];
  async setTextConsent(id: number, optedIn: boolean) {
    const customer = this.customers.find(c => c.id === id);
    if (customer) customer.marketingConsent = optedIn;
  }
  private vipPosts = new Map<string, number>();
  async vipProgress(id: number) {
    const purchases = this.sales.filter(s => s.customerId === id && s.vipVisit && s.status === "completed");
    return { visits: purchases.length - 5 * purchases.filter(s => s.fifthVisit).length,
      posts: [...this.vipPosts.values()].filter(member => member === id).length };
  }
  async approvePost(id: number, key: string, actor: number) {
    const member = this.customers.find(c => c.id === id);
    if (!member || this.vipPosts.has(key)) throw new Error("VIP_POST");
    const count = [...this.vipPosts.values()].filter(n => n === id).length;
    if (count >= 5) throw new Error("VIP_POST");
    this.vipPosts.set(key, id);
    if (count === 4) member.loyaltyPointsCents += 2500;
    await this.addAuditEvent({ actorStaffId: actor, actorName: null, action: "vip.post", detail: { customerId: id, key } });
  }
  private layout: string[] = [];
  async getRegisterLayout() { return [...this.layout]; }
  async saveRegisterLayout(layout: string[]) { this.layout = [...layout]; }
  private auditEvents: AuditEvent[] = [];
  private receivedRefs = new Map<string, { movement: Movement; qty: number; reason: string }>();
  private tasks: TaskItem[] = [];
  private faireOrders: FaireOrder[] = [];
  private holds: Hold[] = [];
  private alerts: Alert[] = [];
  private expenses: Expense[] = [];

  constructor() {
    const b = SEED.business;
    this.business = {
      id: BUSINESS_ID,
      name: b.name,
      address: b.address,
      phone: b.phone,
      email: b.email,
      hours: b.hours,
      hoursNote: b.hours_note ?? null,
    };
    const s = SEED.settings;
    this.settings = {
      taxRatePct: s.tax_rate_pct,
      deliveryFeeCents: s.delivery_fee_cents,
      freeDeliveryAtCents: s.free_delivery_at_cents,
      loyaltyThresholdCents: s.loyalty_threshold_cents,
      loyaltyRewardCents: s.loyalty_reward_cents,
      loyaltyVipRewardCents: s.loyalty_vip_reward_cents,
    };
    // Launch Answers: all blank in production — Dana fills them. Never invent.
    this.launchAnswers = {
      holidayHours: null,
      shipping: null,
      returns: null,
      holds: null,
      privacyUrl: null,
      supportUrl: null,
      loyaltyWording: null,
      liveSlot: null,
    };
    for (const p of SEED.products) {
      this.products.push({
        id: p.id,
        businessId: BUSINESS_ID,
        name: p.name,
        category: p.category,
        description: null,
        sizes: [...p.sizes],
        priceCents: p.price_cents,
        hidden: false,
        imageKey: null,
        imageUrl: null,
        createdAt: nowIso(),
      });
      // Opening inventory movement — the ledger source of truth for stock.
      const seeded = p.stock_seeded;
      this.movements.push({
        id: nextId(this.movements),
        businessId: BUSINESS_ID,
        productId: p.id,
        kind: "opening",
        qtyDelta: seeded,
        reason: "Opening inventory (seed-approved)",
        refSaleId: null,
        refOrderId: null,
        createdBy: null,
        createdAt: nowIso(),
      });
    }
    // Staff places: Dana Bird (owner, invited/unclaimed) + one test staff
    // place (unclaimed). No PIN values anywhere.
    this.staff.push(
      {
        id: 1,
        businessId: BUSINESS_ID,
        name: "Dana Bird",
        role: "owner",
        isActive: true,
        pinHash: null,
        lastLoginAt: null,
        createdAt: nowIso(),
      },
      {
        id: 2,
        businessId: BUSINESS_ID,
        name: "Test Staff (staging only)",
        role: "staff",
        isActive: true,
        pinHash: null,
        lastLoginAt: null,
        createdAt: nowIso(),
      },
    );
  }

  // -- business / settings -------------------------------------------------
  async getBusiness(): Promise<Business> {
    return { ...this.business };
  }
  async updateBusiness(patch: Partial<Business>): Promise<Business> {
    const { id, ...rest } = patch;
    this.business = { ...this.business, ...rest, id: BUSINESS_ID };
    return { ...this.business };
  }
  async getSettings(): Promise<Settings> {
    return { ...this.settings };
  }
  async updateSettings(patch: Partial<Settings>): Promise<Settings> {
    this.settings = { ...this.settings, ...patch };
    return { ...this.settings };
  }
  async getLaunchAnswers(): Promise<LaunchAnswers> {
    return { ...this.launchAnswers };
  }
  async updateLaunchAnswers(patch: Partial<LaunchAnswers>): Promise<LaunchAnswers> {
    this.launchAnswers = { ...this.launchAnswers, ...patch };
    return { ...this.launchAnswers };
  }

  // -- products / inventory -------------------------------------------------
  async listProducts(): Promise<Product[]> {
    return this.products.map((p) => ({ ...p, sizes: [...p.sizes] }));
  }
  async getProduct(id: number): Promise<Product | null> {
    const p = this.products.find((x) => x.id === id);
    return p ? { ...p, sizes: [...p.sizes] } : null;
  }
  async saveProduct(input: Omit<Partial<Product>, "id"> & { id?: number | null }): Promise<Product> {
    if (input.id != null) {
      const p = this.products.find((x) => x.id === input.id);
      if (!p) throw new Error("PRODUCT_NOT_FOUND");
      const { id, businessId, ...rest } = input;
      Object.assign(p, rest);
      if (rest.sizes) p.sizes = [...rest.sizes];
      return { ...p, sizes: [...p.sizes] };
    }
    const p: Product = {
      id: nextId(this.products),
      businessId: BUSINESS_ID,
      name: input.name ?? "Unnamed product",
      category: input.category ?? "Uncategorized",
      description: input.description ?? null,
      sizes: input.sizes ? [...input.sizes] : [],
      // New products are unpriced until Dana names a price. Never invent one.
      priceCents: input.priceCents ?? null,
      hidden: input.hidden ?? false,
      imageKey: input.imageKey ?? null,
      imageUrl: input.imageUrl ?? null,
      createdAt: nowIso(),
    };
    this.products.push(p);
    return { ...p, sizes: [...p.sizes] };
  }
  async deleteProduct(id: number): Promise<boolean> {
    const i = this.products.findIndex((x) => x.id === id);
    if (i === -1) return false;
    this.products.splice(i, 1);
    return true;
  }
  async setProductPhoto(id: number, imageKey: string | null): Promise<Product | null> {
    const p = this.products.find((x) => x.id === id);
    if (!p) return null;
    p.imageKey = imageKey;
    p.imageUrl = imageKey ? imageKey : null;
    return { ...p, sizes: [...p.sizes] };
  }

  async stockOf(productId: number): Promise<number> {
    return this.movements
      .filter((m) => m.productId === productId)
      .reduce((s, m) => s + m.qtyDelta, 0);
  }
  async listMovements(productId?: number | null): Promise<Movement[]> {
    const rows = productId
      ? this.movements.filter((m) => m.productId === productId)
      : this.movements;
    return [...rows].reverse().map((m) => ({ ...m }));
  }
  async addMovement(m: Omit<Movement, "id" | "businessId" | "createdAt">): Promise<Movement> {
    const row: Movement = {
      ...m,
      id: nextId(this.movements),
      businessId: BUSINESS_ID,
      createdAt: nowIso(),
    };
    this.movements.push(row);
    return { ...row };
  }
  async receiveInventory(input: ReceiveInventoryInput): Promise<ReceiveInventoryResult> {
    const previous = this.receivedRefs.get(input.clientRef);
    if (previous) {
      if (previous.movement.productId !== input.productId || previous.qty !== input.qty || previous.reason !== input.reason) {
        return { conflict: true };
      }
      return { conflict: false, duplicate: true, movement: { ...previous.movement } };
    }
    const movement: Movement = {
      id: nextId(this.movements), businessId: BUSINESS_ID, productId: input.productId,
      kind: "receiving", qtyDelta: input.qty, reason: input.reason,
      refSaleId: null, refOrderId: null, createdBy: input.staff.id, createdAt: nowIso(),
    };
    this.movements.push(movement);
    this.receivedRefs.set(input.clientRef, { movement, qty: input.qty, reason: input.reason });
    this.auditEvents.push({
      id: nextId(this.auditEvents), businessId: BUSINESS_ID, actorStaffId: input.staff.id,
      actorName: input.staff.name, action: "inventory.receive",
      detail: { productId: input.productId, qty: input.qty, movementId: movement.id },
      createdAt: nowIso(),
    });
    return { conflict: false, duplicate: false, movement: { ...movement } };
  }

  // -- staff / sessions / devices -------------------------------------------
  async listStaff(): Promise<StaffPlace[]> {
    return this.staff.map((s) => ({ ...s }));
  }
  async getStaff(id: number): Promise<StaffPlace | null> {
    const s = this.staff.find((x) => x.id === id);
    return s ? { ...s } : null;
  }
  async inviteStaff(name: string, role: Role): Promise<StaffPlace> {
    const s: StaffPlace = {
      id: nextId(this.staff),
      businessId: BUSINESS_ID,
      name,
      role,
      isActive: true,
      pinHash: null,
      lastLoginAt: null,
      createdAt: nowIso(),
    };
    this.staff.push(s);
    return { ...s };
  }
  async setStaffActive(id: number, active: boolean): Promise<StaffPlace | null> {
    const s = this.staff.find((x) => x.id === id);
    if (!s) return null;
    s.isActive = active;
    return { ...s };
  }
  async claimStaff(id: number, pin: string): Promise<Session | null> {
    const s = this.staff.find((x) => x.id === id);
    if (!s?.isActive || s.pinHash !== null) return null;
    s.pinHash = hashPin(pin);
    await this.addAuditEvent({ actorStaffId: id, actorName: s.name, action: "staff.claim", detail: { staffId: id } });
    return this.createSession(id);
  }
  async setLastLogin(id: number): Promise<void> {
    const s = this.staff.find((x) => x.id === id);
    if (s) s.lastLoginAt = nowIso();
  }
  async createSession(staffId: number): Promise<Session> {
    const session: Session = {
      token: newToken(),
      staffId,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    };
    this.sessions.set(session.token, session);
    return { ...session };
  }
  async getSession(token: string): Promise<Session | null> {
    const s = this.sessions.get(token);
    if (!s) return null;
    if (new Date(s.expiresAt).getTime() < Date.now()) {
      this.sessions.delete(token);
      return null;
    }
    return { ...s };
  }
  async revokeSession(token: string): Promise<void> {
    this.sessions.delete(token);
  }
  async listDevices(): Promise<Device[]> {
    return this.devices.map((d) => ({ ...d }));
  }
  async registerDevice(
    staffId: number,
    d: { label?: string | null; platform?: string | null; appVersion?: string | null },
  ): Promise<Device> {
    const row: Device = {
      id: nextId(this.devices),
      businessId: BUSINESS_ID,
      staffId,
      label: d.label ?? null,
      platform: d.platform ?? null,
      appVersion: d.appVersion ?? null,
      lastActivityAt: nowIso(),
      isActive: true,
    };
    this.devices.push(row);
    return { ...row };
  }

  // -- sales ------------------------------------------------------------------
  async findSaleByClientRef(clientRef: string): Promise<Sale | null> {
    const s = this.sales.find((x) => x.clientRef === clientRef);
    return s ? { ...s, items: s.items.map((i) => ({ ...i })) } : null;
  }
  async createSaleIfNew(s: NewSale): Promise<SaleCreateResult> {
    // Keep the duplicate check and insert synchronous in memory so two
    // same-tick offline retries cannot both create a sale.
    if (s.clientRef) {
      const existing = this.sales.find((item) => item.clientRef === s.clientRef);
      if (existing) {
        return { sale: { ...existing, items: existing.items.map((i) => ({ ...i })) }, created: false };
      }
    }
    const member = this.customers.find(c => c.id === s.customerId);
    if (member) {
      if (s.vipVisit) {
        const prior = this.sales.filter(row => row.customerId === member.id && row.vipVisit && row.status === "completed");
        if ((prior.length - 5 * prior.filter(row => row.fifthVisit).length >= 4) !== !!s.fifthVisit) throw new Error("VIP_REFRESH");
      }
      if (s.vipSpent && member.loyaltyPointsCents < s.vipSpent) throw new Error("VIP_BALANCE");
      member.loyaltyPointsCents += (s.vipEarned ?? 0) - (s.vipSpent ?? 0);
    }
    const id = nextId(this.sales);
    const row: Sale = {
      ...s,
      id,
      businessId: BUSINESS_ID,
      receiptNumber: `LP-${String(id).padStart(4, "0")}`,
      items: s.items.map((i) => ({ ...i })),
      createdAt: nowIso(),
    };
    this.sales.push(row);
    return { sale: { ...row, items: row.items.map((i) => ({ ...i })) }, created: true };
  }

  async createSaleWithInventory(s: NewSale, actorStaffId: number | null): Promise<SaleCreateResult> {
    const result = await this.createSaleIfNew(s);
    if (!result.created) return result;
    for (const item of s.items) {
      if (item.productId == null) continue;
      await this.addMovement({
        productId: item.productId,
        kind: "sale",
        qtyDelta: -item.qty,
        reason: `Sale ${result.sale.id}`,
        refSaleId: result.sale.id,
        refOrderId: null,
        createdBy: actorStaffId,
      });
    }
    return { sale: (await this.getSale(result.sale.id))!, created: true };
  }

  async createSale(s: NewSale): Promise<Sale> {
    return (await this.createSaleIfNew(s)).sale;
  }
  async getSale(id: number): Promise<Sale | null> {
    const s = this.sales.find((x) => x.id === id);
    return s ? { ...s, items: s.items.map((i) => ({ ...i })) } : null;
  }
  async listSales(): Promise<Sale[]> {
    return [...this.sales].reverse().map((s) => ({ ...s, items: s.items.map((i) => ({ ...i })) }));
  }
  async updateSale(id: number, patch: Partial<Sale>): Promise<Sale | null> {
    const s = this.sales.find((x) => x.id === id);
    if (!s) return null;
    const member = this.customers.find(c => c.id === s.customerId);
    const net = () => vipNet(s.vipEarned ?? 0, s.vipSpent ?? 0, s.totalCents, s.refundedCents, s.status === "voided");
    const before = net();
    Object.assign(s, patch);
    if (member) member.loyaltyPointsCents += net() - before;
    return { ...s, items: s.items.map((i) => ({ ...i })) };
  }

  async settleSale(
    id: number,
    patch: Partial<Sale>,
    items: SaleItem[],
    restoreInventory: boolean,
    reason: string,
    actorStaffId: number | null,
  ): Promise<Sale | null> {
    if (restoreInventory) {
      for (const item of items) {
        if (item.productId == null) continue;
        await this.addMovement({
          productId: item.productId,
          kind: "return",
          qtyDelta: item.qty,
          reason,
          refSaleId: id,
          refOrderId: null,
          createdBy: actorStaffId,
        });
      }
    }
    return this.updateSale(id, patch);
  }

  // -- orders -----------------------------------------------------------------
  async findOrderByClientRef(clientRef: string): Promise<Order | null> {
    const row = this.orders.find((o) => o.clientRef === clientRef);
    return row ? { ...row, items: row.items.map((i) => ({ ...i })) } : null;
  }
  async createOrderIfNew(o: NewOrder, actorStaffId: number | null = null): Promise<OrderCreateResult> {
    // Keep the duplicate check, stock check, order insert, and hold writes
    // synchronous in memory. There must be no await between these operations,
    // or two same-tick requests can both reserve the same stock.
    if (o.clientRef) {
      const existing = this.orders.find((item) => item.clientRef === o.clientRef);
      if (existing) {
        return { order: { ...existing, items: existing.items.map((i) => ({ ...i })) }, created: false };
      }
    }

    const demand = new Map<number, number>();
    for (const item of o.items) {
      if (item.productId == null) continue;
      demand.set(item.productId, (demand.get(item.productId) ?? 0) + item.qty);
    }
    for (const [productId, qty] of demand) {
      const available = this.movements
        .filter((movement) => movement.productId === productId)
        .reduce((sum, movement) => sum + movement.qtyDelta, 0);
      if (available < qty) throw new Error("OUT_OF_STOCK");
    }

    const row: Order = {
      ...o,
      id: nextId(this.orders),
      businessId: BUSINESS_ID,
      items: o.items.map((i) => ({ ...i })),
      createdAt: nowIso(),
    };
    this.orders.push(row);
    for (const [productId, qty] of demand) {
      this.movements.push({
        id: nextId(this.movements),
        businessId: BUSINESS_ID,
        productId,
        kind: "hold",
        qtyDelta: -qty,
        reason: `Order #${row.id} reserve`,
        refSaleId: null,
        refOrderId: row.id,
        createdBy: actorStaffId,
        createdAt: nowIso(),
      });
    }
    return { order: { ...row, items: row.items.map((i) => ({ ...i })) }, created: true };
  }

  async createOrder(o: NewOrder, actorStaffId: number | null = null): Promise<Order> {
    return (await this.createOrderIfNew(o, actorStaffId)).order;
  }

  async getOrder(id: number): Promise<Order | null> {
    const o = this.orders.find((x) => x.id === id);
    return o ? { ...o, items: o.items.map((i) => ({ ...i })) } : null;
  }
  async listOrders(): Promise<Order[]> {
    return [...this.orders].reverse().map((o) => ({ ...o, items: o.items.map((i) => ({ ...i })) }));
  }
  async updateOrder(id: number, patch: Partial<Order>): Promise<Order | null> {
    const o = this.orders.find((x) => x.id === id);
    if (!o) return null;
    Object.assign(o, patch);
    return { ...o, items: o.items.map((i) => ({ ...i })) };
  }

  // -- signups / customers ------------------------------------------------------
  async createSignup(s: Omit<Signup, "id" | "businessId" | "createdAt">): Promise<Signup> {
    const row: Signup = {
      ...s,
      id: nextId(this.signups),
      businessId: BUSINESS_ID,
      createdAt: nowIso(),
    };
    this.signups.push(row);
    return { ...row };
  }
  async listCustomers(): Promise<Customer[]> {
    return this.customers.map((c) => ({ ...c }));
  }
  async getCustomer(id: number): Promise<Customer | null> {
    const c = this.customers.find((x) => x.id === id);
    return c ? { ...c } : null;
  }
  async findCustomerByPhone(phone: string): Promise<Customer | null> {
    const norm = phone.replace(/\D/g, "");
    if (!norm) return null;
    const c = this.customers.find(
      (x) => x.phone && x.phone.replace(/\D/g, "") === norm,
    );
    return c ? { ...c } : null;
  }
  async saveCustomer(input: Omit<Partial<Customer>, "id"> & { id?: number | null }): Promise<Customer> {
    if (input.id != null) {
      const c = this.customers.find((x) => x.id === input.id);
      if (!c) throw new Error("CUSTOMER_NOT_FOUND");
      const prevPhone = c.phone;
      if (input.name !== undefined) c.name = input.name;
      if (input.phone !== undefined) c.phone = input.phone;
      if (input.email !== undefined) c.email = input.email;
      if (input.isVip !== undefined) c.isVip = input.isVip;
      if (input.loyaltyPointsCents !== undefined) c.loyaltyPointsCents = input.loyaltyPointsCents;
      if (input.marketingConsent !== undefined) c.marketingConsent = input.marketingConsent;
      if (input.phone != null && input.phone !== prevPhone) c.marketingConsent = false;
      return { ...c };
    }
    const c: Customer = {
      id: nextId(this.customers),
      businessId: BUSINESS_ID,
      name: input.name ?? "Customer",
      phone: input.phone ?? null,
      email: input.email ?? null,
      isVip: input.isVip ?? false,
      loyaltyPointsCents: input.loyaltyPointsCents ?? 0,
      createdAt: nowIso(),
    };
    this.customers.push(c);
    return { ...c };
  }

  // -- audit --------------------------------------------------------------------
  async addAuditEvent(e: Omit<AuditEvent, "id" | "businessId" | "createdAt">): Promise<AuditEvent> {
    const row: AuditEvent = {
      ...e,
      id: nextId(this.auditEvents),
      businessId: BUSINESS_ID,
      createdAt: nowIso(),
    };
    this.auditEvents.push(row);
    return { ...row };
  }
  async listAuditEvents(limit = 100): Promise<AuditEvent[]> {
    return [...this.auditEvents].reverse().slice(0, limit).map((e) => ({ ...e }));
  }

  // -- tasks / looks / faire / holds / alerts ------------------------------------
  async listTasks(): Promise<TaskItem[]> {
    return this.tasks.map((t) => ({ ...t }));
  }
  async createTask(title: string): Promise<TaskItem> {
    const t: TaskItem = {
      id: nextId(this.tasks),
      businessId: BUSINESS_ID,
      title,
      done: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    this.tasks.push(t);
    return { ...t };
  }
  async updateTask(id: number, patch: Partial<TaskItem>): Promise<TaskItem | null> {
    const t = this.tasks.find((x) => x.id === id);
    if (!t) return null;
    const { id: _id, businessId: _b, ...rest } = patch;
    Object.assign(t, rest, { updatedAt: nowIso() });
    return { ...t };
  }
  async deleteTask(id: number): Promise<boolean> {
    const i = this.tasks.findIndex((x) => x.id === id);
    if (i === -1) return false;
    this.tasks.splice(i, 1);
    return true;
  }
  async listLooks(): Promise<Look[]> {
    return LOOKS.map((l) => ({ ...l, productIds: [...l.productIds] }));
  }
  async listFaireOrders(): Promise<FaireOrder[]> {
    return [...this.faireOrders].reverse().map((f) => ({ ...f, items: f.items.map((i) => ({ ...i })) }));
  }
  async createFaireOrder(vendor: string, items: FaireOrder["items"]): Promise<FaireOrder> {
    const f: FaireOrder = {
      id: nextId(this.faireOrders),
      businessId: BUSINESS_ID,
      vendor,
      status: "placed",
      items: items.map((i) => ({ ...i })),
      createdAt: nowIso(),
    };
    this.faireOrders.push(f);
    return { ...f, items: f.items.map((i) => ({ ...i })) };
  }
  async receiveFaireOrder(id: number, actorStaffId: number | null): Promise<FaireOrder | null> {
    const f = this.faireOrders.find((x) => x.id === id);
    if (!f || f.status === "received") return f ?? null;
    f.status = "received";
    for (const item of f.items) {
      if (item.productId != null) {
        await this.addMovement({
          productId: item.productId,
          kind: "receiving",
          qtyDelta: item.qty,
          reason: `Faire order #${f.id} received (${f.vendor})`,
          refSaleId: null,
          refOrderId: null,
          createdBy: actorStaffId,
        });
      }
    }
    return { ...f, items: f.items.map((i) => ({ ...i })) };
  }
  async listHolds(): Promise<Hold[]> {
    return this.holds.map((h) => ({ ...h }));
  }
  async createHold(h: Omit<Hold, "id" | "businessId" | "createdAt">): Promise<Hold> {
    const row: Hold = { ...h, id: nextId(this.holds), businessId: BUSINESS_ID, createdAt: nowIso() };
    this.holds.push(row);
    return { ...row };
  }
  async setHoldStatus(id: number, status: Hold["status"]): Promise<Hold | null> {
    const h = this.holds.find((x) => x.id === id);
    if (!h) return null;
    h.status = status;
    return { ...h };
  }
  async listAlerts(): Promise<Alert[]> {
    return this.alerts.map((a) => ({ ...a }));
  }
  async createAlert(message: string, level: Alert["level"]): Promise<Alert> {
    const a: Alert = {
      id: nextId(this.alerts),
      businessId: BUSINESS_ID,
      message,
      level,
      createdAt: nowIso(),
    };
    this.alerts.push(a);
    return { ...a };
  }

  // -- expenses -------------------------------------------------------------------
  async listExpenses(): Promise<Expense[]> {
    return [...this.expenses].reverse().map((e) => ({ ...e }));
  }
  async addExpense(e: Omit<Expense, "id" | "businessId" | "createdAt">): Promise<Expense> {
    const row: Expense = { ...e, id: nextId(this.expenses), businessId: BUSINESS_ID, createdAt: nowIso() };
    this.expenses.push(row);
    return { ...row };
  }
  async deleteExpense(id: number): Promise<boolean> {
    const i = this.expenses.findIndex((x) => x.id === id);
    if (i === -1) return false;
    this.expenses.splice(i, 1);
    return true;
  }
}

/** Public staff shape — PIN hashes and tokens are never serialized. */
export function publicStaff(s: StaffPlace) {
  return {
    id: s.id,
    name: s.name,
    role: s.role,
    isActive: s.isActive,
    hasPin: s.pinHash !== null,
    lastLoginAt: s.lastLoginAt,
    createdAt: s.createdAt,
  };
}
