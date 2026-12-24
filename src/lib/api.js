// The main backend URL comes from NEXT_PUBLIC_API_BASE in .env.
// Every API call should build its URL with apiUrl() instead of hardcoding it.
// The fallback keeps the site working if the variable isn't set (e.g. on a new deploy).
export const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE || "https://api.barcraftmixer.com/barcraft/api"
).replace(/\/+$/, "");

// Server root (no /barcraft/api), for files the backend serves by relative path
export const API_ORIGIN = new URL(API_BASE).origin;

// apiUrl("product/?limit=100") -> "<API_BASE>/product/?limit=100"
export const apiUrl = (path = "") => `${API_BASE}/${String(path).replace(/^\/+/, "")}`;

// Store backend (products, accounts, addresses, cart, orders, payments), from
// STORE_API_BASE in .env. Server code calls it directly; the browser calls the
// same API through the /backend proxy (see next.config.mjs).
export const STORE_API_BASE = (
  process.env.STORE_API_BASE || "http://66.116.242.51:3034/api"
).replace(/\/+$/, "");

// Server: productsApiUrl("products") -> "<STORE_API_BASE>/products"
export const productsApiUrl = (path = "") =>
  `${STORE_API_BASE}/${String(path).replace(/^\/+/, "")}`;

// Browser: path prefix that the proxy forwards to STORE_API_BASE
export const STORE_PROXY = "/backend";
