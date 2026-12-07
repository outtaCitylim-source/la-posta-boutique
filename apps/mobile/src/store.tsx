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
import { APP_ENVIRONMENT } from './environment';
import {
  api,
  API_BASE_URL,
  SEED_BUSINESS,
  SEED_PRODUCTS,
  SEED_SETTINGS,
  ApiError,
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

export type ApiConnectionState = 'checking' | 'live' | 'seed-fallback' | 'unavailable';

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
  apiConfigured: boolean;
  apiConnection: ApiConnectionState;
  apiError: string | null;
  business: Business;
  settings: Settings;
  refreshCatalog: () => Promise<void>;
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
  const [apiConnection, setApiConnection] = useState<ApiConnectionState>('checking');
  const [apiError, setApiError] = useState<string | null>(null);
  const [business, setBusiness] = useState<Business>(SEED_BUSINESS);
  const [settings, setSettings] = useState<Settings>(SEED_SETTINGS);
  const booted = useRef(false);

  const apiConfigured = API_BASE_URL.length > 0;

  const refreshCatalog = useCallback(async () => {
    setProductsLoading(true);
    setApiError(null);
    try {
      if (!API_BASE_URL) {
        throw new ApiError(0, 'No staging API configured.');
      }
      const health = await api.getHealth();
      if (!health.ok) {
        throw new ApiError(503, 'The staging API health check failed.');
      }
      const live = await api.getProducts();
      setProducts(live);
      setUsingSeedFallback(false);
      setApiConnection('live');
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
        setApiConnection('seed-fallback');
      }
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    void (async () => {
      const session = await api.restoreSession();
      if (session) setStaff(session);
      await refreshCatalog();
    })();
  }, [refreshCatalog]);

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
      apiConfigured,
      apiConnection,
      apiError,
      business,
      settings,
      refreshCatalog,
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
      apiConfigured,
      apiConnection,
      apiError,
      business,
      settings,
      refreshCatalog,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
