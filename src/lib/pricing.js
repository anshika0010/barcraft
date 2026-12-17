// Prices used until the product API sends `price` (and optionally `mrp`) on each
// variant. Once the API has a price for a size, that price is used instead.
// PLACEHOLDER VALUES: replace with the real prices before going live.
export const FALLBACK_PRICES = {
  "550ml": { price: 599, mrp: 999 }, // ₹599 sale price, ₹999 MRP shown struck through
  "50ml": { price: 119, mrp: 199},
};

// Optional per-mixer overrides, e.g. { "spicy-mango": { "550ml": { price: 549, mrp: 649 } } }
export const FALLBACK_PRICES_BY_MIXER = {};

const toAmount = (value) => {
  const amount = Number(String(value ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(amount) && amount > 0 ? amount : null;
};

// Price for one size of a mixer: the API's value first, then the fallbacks
export function resolvePrice({ slug, size, variant }) {
  const apiPrice = toAmount(variant?.price ?? variant?.salePrice);
  const apiMrp = toAmount(variant?.mrp ?? variant?.comparePrice);
  const fallback = FALLBACK_PRICES_BY_MIXER[slug]?.[size] || FALLBACK_PRICES[size] || {};

  const price = apiPrice ?? fallback.price ?? null;
  const mrp = apiPrice ? apiMrp : fallback.mrp ?? null;

  return {
    price,
    mrp: mrp && price && mrp > price ? mrp : null,
    fromApi: Boolean(apiPrice),
  };
}

const RUPEES = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatPrice = (amount) => RUPEES.format(amount || 0);

export const discountPercent = (price, mrp) =>
  mrp && price && mrp > price ? Math.round((1 - price / mrp) * 100) : 0;

// Most of one size a visitor can put in the cart
export const MAX_QTY = 10;

// Free delivery threshold and flat fee shown in the cart and checkout
export const FREE_SHIPPING_FROM = 999;
export const SHIPPING_FEE = 79;

export const shippingFor = (subtotal) =>
  subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;

// Sizes shown on the site but not on sale yet. They can't be added to the
// cart or bought; cards show "Coming soon" instead. Remove a size from this
// list when it goes on sale.
const COMING_SOON_SIZES = ["50ml"];
export const isComingSoon = (size = "") =>
  COMING_SOON_SIZES.includes(String(size).replace(/\s+/g, "").toLowerCase());
