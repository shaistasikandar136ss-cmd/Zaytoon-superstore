import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_CURRENCY_RATES,
  DEFAULT_SETTINGS,
  SAMPLE_BANNERS,
  SAMPLE_CATEGORIES,
  SAMPLE_PRODUCTS,
} from '../data/sampleData';
import { fetchStorefrontBootstrap } from '../lib/dataService';
import { formatCurrencyPrice } from '../lib/formatters';
import type {
  Banner,
  CartItem,
  Category,
  CurrencyCode,
  CurrencyRate,
  Product,
  StoreSettings,
} from '../types';

interface StoreContextValue {
  loading: boolean;
  error: string | null;
  settings: StoreSettings;
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  currencyRates: CurrencyRate[];
  formatPrice: (amountPkr: number) => string;
  categories: Category[];
  products: Product[];
  banners: Banner[];
  cart: CartItem[];
  cartCount: number;
  cartSubtotalPkr: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  refreshStore: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'zaytoon_cart_v1';
const CURRENCY_STORAGE_KEY = 'zaytoon_currency_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [currencyRates, setCurrencyRates] = useState<CurrencyRate[]>(DEFAULT_CURRENCY_RATES);
  const [categories, setCategories] = useState<Category[]>(SAMPLE_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [banners, setBanners] = useState<Banner[]>(SAMPLE_BANNERS);
  const [cartOpen, setCartOpen] = useState(false);

  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null;
      if (saved && ['PKR', 'USD', 'AED', 'SAR'].includes(saved)) return saved;
    } catch {
      // ignore
    }
    return 'PKR';
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as CartItem[];
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, code);
    } catch {
      // ignore
    }
  }, []);

  const refreshStore = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStorefrontBootstrap();
      setSettings(data.settings);
      setCurrencyRates(data.currencyRates);
      setCategories(data.categories);
      setProducts(data.products);
      setBanners(data.banners);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load store catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                product,
                quantity: Math.min(product.stock_quantity || 99, item.quantity + quantity),
              }
            : item
        );
      }
      return [...prev, { product, quantity: Math.max(1, quantity) }];
    });
    setCartOpen(true);
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(item.product.stock_quantity || 99, quantity) }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotalPkr = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const effectivePrice =
          item.product.sale_price !== null && item.product.sale_price < item.product.price
            ? item.product.sale_price
            : item.product.price;
        return sum + effectivePrice * item.quantity;
      }, 0),
    [cart]
  );

  const formatPrice = useCallback(
    (amountPkr: number) => formatCurrencyPrice(amountPkr, currency, currencyRates),
    [currency, currencyRates]
  );

  const value: StoreContextValue = {
    loading,
    error,
    settings,
    currency,
    setCurrency,
    currencyRates,
    formatPrice,
    categories,
    products,
    banners,
    cart,
    cartCount,
    cartSubtotalPkr,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    refreshStore,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
