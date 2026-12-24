// The BarCraft store backend: products, banners, recipes, blogs, booking,
// accounts, addresses, cart, orders and payments. Its URL is STORE_API_BASE in
// .env. Server code calls it directly; the browser calls the same API through
// the /backend proxy on this site (see next.config.mjs), so there are no CORS
// or mixed-content (https page -> http API) problems.
// The fallback keeps the site working if the variable isn't set (e.g. on a new deploy).
export const STORE_API_BASE = (
  process.env.STORE_API_BASE || "http://66.116.242.51:3034/api"
).replace(/\/+$/, "");

// Server root (no /api), for files the backend serves by relative path
export const STORE_ORIGIN = new URL(STORE_API_BASE).origin;

// Server: storeApiUrl("products") -> "<STORE_API_BASE>/products"
export const storeApiUrl = (path = "") =>
  `${STORE_API_BASE}/${String(path).replace(/^\/+/, "")}`;

// Older name for storeApiUrl, used across the lib files
export const productsApiUrl = storeApiUrl;

// Browser: path prefix that the proxy forwards to STORE_API_BASE
export const STORE_PROXY = "/backend";
