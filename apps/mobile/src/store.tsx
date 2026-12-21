// App state — customer-first entry, staff sign-in, shared catalog.
// The app opens DIRECTLY on Shop/Catalog. No chooser, no back-office tabs
// visible until staff signs in. PINs are never stored in code or state —
// only the session token (SecureStore) and the staff summary.
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState as NativeAppState } from 'react-native';
import { APP_ENVIRONMENT } from './environment';
import { syncQueuedSales } from './offlineQueue';
import {
  api,
  API_BASE_URL,
  SEED_BUSINESS,
  SEED_PRODUCTS,
  SEED_SETTINGS,
  ApiError,
  ApiHealth,
  Business,
  Product,
  Settings,
  StaffSession,
} from './api';

export type StaffTab =
  | 'today'
  | 'shop'
  | 'register'
  | 'orders'
  | 'products'
  | 'people'
  | 'money'
  | 'faire'
  | 'payments'
  | 'guide';

export type Route =
  | { name: 'catalog' }
  | { name: 'product'; productId: number }
  | { name: 'reserve'; productId: number; size: string }
  | { name: 'orderPlaced'; orderId: number }
  | { name: 'loyalty' }
  | { name: 'account' }
  | { name: 'login' };

export type ApiConnectionState = 'checking' | 'live' | 'seed-fallback' | 'schema-missing' | 'unavailable';

interface AppState {
  staff: StaffSession | null;
  signIn: (session: StaffSession) => Promise<void>;
  signOut: () => Promise<void>;
  route: Route;
  navigate: (route: Route) => void;
  goBack: () => void;
  staffTab: StaffTab;
  setStaffTab: (tab: StaffTab) => void;
  products: Product[];
  productsLoading: boolean;
  /** True when the catalog shown is the approved seed list, not live API data. */
  usingSeedFallback: boolean;
  /** Full authenticated catalog for staff Register and Products, including hidden items. */
  staffProducts: Product[];
  staffProductsLoading: boolean;
  usingStaffSeedFallback: boolean;
  apiConfigured: boolean;
  apiConnection: ApiConnectionState;
  apiHealth: ApiHealth | null;
  apiError: string | null;
  business: Business;
  settings: Settings;
  refreshCatalog: () => Promise<void>;
  refreshStaffCatalog: () => Promise<void>;
}

async function retryRead<T>(
  operation: () => Promise<T>,
  attempts: number,
  delayMs: number,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt === attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Read failed');
}

const AppContext = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [staff, setStaff] = useState<StaffSession | null>(null);
  const [history, setHistory] = useState<Route[]>([{ name: 'catalog' }]);
  const [staffTab, setStaffTab] = useState<StaffTab>('today');
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [productsLoading, setProductsLoading] = useState(true);
  const [usingSeedFallback, setUsingSeedFallback] = useState(true);
  const [staffProducts, setStaffProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [staffProductsLoading, setStaffProductsLoading] = useState(false);
  const [usingStaffSeedFallback, setUsingStaffSeedFallback] = useState(true);
  const [apiConnection, setApiConnection] = useState<ApiConnectionState>('checking');
  const [apiHealth, setApiHealth] = useState<ApiHealth | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [business, setBusiness] = useState<Business>(SEED_BUSINESS);
  const [settings, setSettings] = useState<Settings>(SEED_SETTINGS);
  const booted = useRef(false);
  // Staging devices can report connectivity a few seconds after the first
  // native launch. Keep recovery bounded and never hide a failed API behind
  // an unlabelled catalog.
  const stagingRecoveryAttempt = useRef(0);

  const apiConfigured = API_BASE_URL.length > 0;

  const refreshCatalog = useCallback(async () => {
    setProductsLoading(true);
    setApiError(null);
    let health: ApiHealth | null = null;
    try {
      if (!API_BASE_URL) {
        throw new ApiError(0, 'No staging API configured.');
      }
      health = await retryRead(() => api.getHealth(), 5, 1500);
      setApiHealth(health);
      if (!health.ok) {
        throw new ApiError(503, 'The staging API health check failed.');
      }
      if (health.storeStatus === 'schema_missing') {
        throw new ApiError(503, 'The staging database schema is not ready yet.');
      }
      if (health.storeStatus === 'unavailable') {
        throw new ApiError(503, 'The staging database is unavailable.');
      }
      const live = await retryRead(() => api.getProducts(), 4, 1500);
      setProducts(live);
      setUsingSeedFallback(false);
      setApiConnection('live');
      stagingRecoveryAttempt.current = 0;
      // Business + settings are public reads; best effort, keep seed on failure.
      try {
        const [b, s] = await Promise.all([api.getBusiness(), api.getSettings()]);
        setBusiness(b);
        setSettings(s);
      } catch {
        // Keep seed business/settings; catalog is what matters here.
      }
    } catch (e) {
      const message = e instanceof ApiError ? e.message : 'The API is unavailable.';
      setApiError(message);
      if (APP_ENVIRONMENT === 'production') {
        // A production build must never silently present seed/demo data.
        setProducts([]);
        setUsingSeedFallback(false);
        setApiConnection('unavailable');
      } else {
        // Staging can show the approved catalog for visual/device work,
        // but the banner makes clear that it is not live API data.
        setProducts(SEED_PRODUCTS);
        setUsingSeedFallback(true);
        const connection: ApiConnectionState =
          health?.storeStatus === 'schema_missing' ? 'schema-missing' : 'seed-fallback';
        setApiConnection(connection);
      }
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const refreshStaffCatalog = useCallback(async () => {
    if (!staff) {
      setStaffProducts(SEED_PRODUCTS);
      setUsingStaffSeedFallback(true);
      setStaffProductsLoading(false);
      return;
    }
    setStaffProductsLoading(true);
    try {
      const live = await api.getAdminProducts();
      setStaffProducts(live);
      setUsingStaffSeedFallback(false);
    } catch {
      // Keep the last staff catalog, or the approved seed if this is first load.
      setStaffProducts((previous) => (previous.length > 0 ? previous : SEED_PRODUCTS));
      setUsingStaffSeedFallback(true);
    } finally {
      setStaffProductsLoading(false);
    }
  }, [staff]);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    void (async () => {
      const session = await api.restoreSession();
      if (session) setStaff(session);
      await refreshCatalog();
    })();
  }, [refreshCatalog]);

  // Re-check the public catalog whenever the app returns to the foreground.
  // This lets a device recover from a cold-start network race without a
  // reinstall, while preserving the explicit seed-fallback banner if staging
  // is still unreachable.
  useEffect(() => {
    const subscription = NativeAppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') void refreshCatalog();
    });
    return () => subscription.remove();
  }, [refreshCatalog]);

  // A hosted emulator and a real phone can finish booting before DNS/Wi-Fi is
  // usable. Retry the public staging read for a short, explicit window so a
  // transient cold-start race can recover without weakening the live-data gate.
  useEffect(() => {
    if (APP_ENVIRONMENT !== 'staging' || apiConnection === 'live' || productsLoading) return;
    if (stagingRecoveryAttempt.current >= 6) return;
    const timeout = setTimeout(() => {
      stagingRecoveryAttempt.current += 1;
      void refreshCatalog();
    }, 10_000);
    return () => clearTimeout(timeout);
  }, [apiConnection, productsLoading, refreshCatalog]);

  useEffect(() => {
    void refreshStaffCatalog();
  }, [refreshStaffCatalog]);

  // Retry device-local cash/check sales at the app boundary, not only while
  // Register is mounted. The queue helper serializes concurrent retries and
  // preserves idempotency across reconnects.
  const syncOfflineSales = useCallback(async () => {
    if (!staff) return;
    try {
      await syncQueuedSales((body) => api.createSale(body));
    } catch {
      // Offline sync is best effort. Register remains available for staff to
      // inspect the waiting queue and retry manually.
    }
  }, [staff]);

  useEffect(() => {
    if (!staff) return;
    void syncOfflineSales();
    const subscription = NativeAppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') void syncOfflineSales();
    });
    return () => subscription.remove();
  }, [staff, syncOfflineSales]);

  const signIn = useCallback(async (session: StaffSession) => {
    await api.saveSession(session);
    setStaff(session);
    setStaffTab('today');
    setHistory([{ name: 'catalog' }]);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api.logoutStaff();
    } catch {
      // Token may already be dead; local sign-out still proceeds.
    }
    await api.clearSession();
    setStaff(null);
    setStaffTab('today');
    setHistory([{ name: 'catalog' }]);
  }, []);

  const navigate = useCallback((route: Route) => {
    setHistory((h) => [...h, route]);
  }, []);

  const goBack = useCallback(() => {
    setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));
  }, []);

  const route = history[history.length - 1];

  const value = useMemo<AppState>(
    () => ({
      staff,
      signIn,
      signOut,
      route,
      navigate,
      goBack,
      staffTab,
      setStaffTab,
      products,
      productsLoading,
      usingSeedFallback,
      staffProducts,
      staffProductsLoading,
      usingStaffSeedFallback,
      apiConfigured,
      apiConnection,
      apiHealth,
      apiError,
      business,
      settings,
      refreshCatalog,
      refreshStaffCatalog,
    }),
    [
      staff,
      signIn,
      signOut,
      route,
      navigate,
      goBack,
      staffTab,
      products,
      productsLoading,
      usingSeedFallback,
      staffProducts,
      staffProductsLoading,
      usingStaffSeedFallback,
      apiConfigured,
      apiConnection,
      apiHealth,
      apiError,
      business,
      settings,
      refreshCatalog,
      refreshStaffCatalog,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
