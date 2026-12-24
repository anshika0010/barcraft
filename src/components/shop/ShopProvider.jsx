"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";
import CartDrawer from "@/components/shop/CartDrawer";
import { MAX_QTY, isRemovedSize } from "@/lib/pricing";

// Cart and wishlist live in the visitor's browser (localStorage), so they
// survive page reloads without an account. Prices are copied in when an item
// is added; the product pages always show the current price.
const CART_KEY = "barcraft-cart";
const WISHLIST_KEY = "barcraft-wishlist";
const EMPTY = [];

// A tiny external store per storage key, read with useSyncExternalStore so the
// server render (empty) and the browser's saved data never mismatch
function createListStore(key) {
  const listeners = new Set();
  let cache = null;

  const read = () => {
    try {
      const value = JSON.parse(window.localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : EMPTY;
    } catch {
      return EMPTY;
    }
  };

  const notify = () => listeners.forEach((listener) => listener());

  const onStorage = (event) => {
    // Another tab changed it
    if (event.key === key) {
      cache = read();
      notify();
    }
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
    get() {
      if (cache === null) cache = read();
      return cache;
    },
    getServer: () => EMPTY,
    set(update) {
      cache = update(this.get());
      try {
        window.localStorage.setItem(key, JSON.stringify(cache));
      } catch {
        // Private mode or storage full: the cart still works for this visit
      }
      notify();
    },
  };
}

const cartStore = createListStore(CART_KEY);
const wishlistStore = createListStore(WISHLIST_KEY);

const noopSubscribe = () => () => {};

const clampQty = (qty) => Math.min(MAX_QTY, Math.max(1, Math.floor(Number(qty) || 1)));

export const cartKey = (slug, size) => `${slug}:${size}`;

const ShopContext = createContext(null);

export default function ShopProvider({ children }) {
  const storedCart = useSyncExternalStore(cartStore.subscribe, () => cartStore.get(), cartStore.getServer);
  // Sizes we don't sell (50ml) never count, even if saved earlier
  const cart = useMemo(() => storedCart.filter((line) => !isRemovedSize(line.size)), [storedCart]);
  const storedWishlist = useSyncExternalStore(
    wishlistStore.subscribe,
    () => wishlistStore.get(),
    wishlistStore.getServer
  );
  const wishlist = useMemo(
    () => storedWishlist.filter((entry) => !isRemovedSize(entry.size)),
    [storedWishlist]
  );
  // False during the server render and hydration, true afterwards
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [cartOpen, setCartOpen] = useState(false);

  // item: { slug, name, size, price, mrp, image }
  const addToCart = useCallback((item, qty = 1, { open = true } = {}) => {
    if (!item?.slug || !item?.size || !item?.price || isRemovedSize(item.size)) return;
    const key = cartKey(item.slug, item.size);

    cartStore.set((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key ? { ...line, ...item, key, qty: clampQty(line.qty + qty) } : line
        );
      }
      return [...current, { ...item, key, qty: clampQty(qty) }];
    });

    if (open) setCartOpen(true);
  }, []);

  const updateQty = useCallback((key, qty) => {
    cartStore.set((current) =>
      current.map((line) => (line.key === key ? { ...line, qty: clampQty(qty) } : line))
    );
  }, []);

  const removeFromCart = useCallback((key) => {
    cartStore.set((current) => current.filter((line) => line.key !== key));
  }, []);

  const clearCart = useCallback(() => cartStore.set(() => []), []);

  // item: { slug, name, image, price, mrp, size }
  const toggleWishlist = useCallback((item) => {
    if (!item?.slug) return;
    wishlistStore.set((current) =>
      current.some((entry) => entry.slug === item.slug)
        ? current.filter((entry) => entry.slug !== item.slug)
        : [...current, item]
    );
  }, []);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const value = useMemo(() => {
    const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);
    const subtotal = cart.reduce((sum, line) => sum + line.price * line.qty, 0);
    const mrpTotal = cart.reduce((sum, line) => sum + (line.mrp || line.price) * line.qty, 0);

    return {
      hydrated,
      cart,
      cartCount,
      subtotal,
      savings: mrpTotal - subtotal,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      wishlist,
      wishlistCount: wishlist.length,
      isWishlisted: (slug) => wishlist.some((entry) => entry.slug === slug),
      toggleWishlist,
      cartOpen,
      openCart,
      closeCart,
    };
  }, [hydrated, cart, wishlist, cartOpen, addToCart, updateQty, removeFromCart, clearCart, toggleWishlist, openCart, closeCart]);

  return (
    <ShopContext.Provider value={value}>
      {children}
      <CartDrawer />
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside <ShopProvider>");
  return context;
}
