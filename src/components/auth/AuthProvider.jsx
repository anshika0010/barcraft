"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { fetchCurrentCustomer, loginCustomer, logoutCustomer, registerCustomer } from "@/lib/auth";

// The signed-in customer: { token, customer } kept in localStorage so it
// survives reloads, and shared across tabs. Read with useSyncExternalStore so
// the server render (signed out) and the browser never mismatch.
const SESSION_KEY = "barcraft-session";

const sessionStore = (() => {
  const listeners = new Set();
  let cache;

  const read = () => {
    try {
      const value = JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null");
      return value?.token && value?.customer ? value : null;
    } catch {
      return null;
    }
  };
  const notify = () => listeners.forEach((listener) => listener());
  const onStorage = (event) => {
    if (event.key === SESSION_KEY) {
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
      if (cache === undefined) cache = read();
      return cache;
    },
    set(value) {
      cache = value;
      try {
        if (value) window.localStorage.setItem(SESSION_KEY, JSON.stringify(value));
        else window.localStorage.removeItem(SESSION_KEY);
      } catch {
        // Storage blocked: signed in for this page view only
      }
      notify();
    },
  };
})();

const noopSubscribe = () => () => {};
const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const session = useSyncExternalStore(sessionStore.subscribe, () => sessionStore.get(), () => null);
  // False during the server render and hydration, true afterwards
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const token = session?.token;

  // Refresh the saved profile once per page load; sign out if the token is no longer valid
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    fetchCurrentCustomer(token)
      .then(({ customer }) => {
        if (!cancelled) sessionStore.set({ token, customer });
      })
      .catch((err) => {
        if (!cancelled && err.status === 401) sessionStore.set(null);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async (credentials) => {
    const { token: newToken, customer } = await loginCustomer(credentials);
    sessionStore.set({ token: newToken, customer });
    return customer;
  }, []);

  const register = useCallback(async (details) => {
    const { token: newToken, customer } = await registerCustomer(details);
    sessionStore.set({ token: newToken, customer });
    return customer;
  }, []);

  const logout = useCallback(() => {
    const current = sessionStore.get()?.token;
    sessionStore.set(null);
    if (current) logoutCustomer(current);
  }, []);

  const value = useMemo(
    () => ({ ready, customer: session?.customer || null, token: token || null, login, register, logout }),
    [ready, session, token, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
