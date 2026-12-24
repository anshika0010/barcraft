// Prices used until the product API sends `price` (and optionally `mrp`) on each
// variant. Once the API has a price for a size, that price is used instead.
// PLACEHOLDER VALUES: replace with the real prices before going live.
export const FALLBACK_PRICES = {
  "550ml": { price: 599, mrp: 999 }, // ₹599 sale price, ₹999 MRP shown struck through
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

// Same rules as the store backend (controllers/paymentController.js), so the
// totals shown match what Razorpay charges. Change them there and here together.
// Prepaid orders: free delivery. Cash on delivery: a ₹49 COD fee, and 20% of
// the total is paid online now as an advance; the rest is paid on delivery.
export const COD_FEE = 49;
export const COD_ADVANCE_PERCENT = 20;

const round2 = (amount) => Math.round(amount * 100) / 100;

// method: "Razorpay" (pay online) or "COD"
export function orderTotals(subtotal, method = "Razorpay") {
  const cod = method === "COD";
  const delivery = cod ? COD_FEE : 0;
  const total = subtotal + delivery;
  const payNow = cod ? round2((total * COD_ADVANCE_PERCENT) / 100) : total;
  return { subtotal, delivery, total, payNow, payOnDelivery: round2(total - payNow) };
}

// Sizes BarCraft doesn't sell (there is no 50ml bottle). They are never shown,
// and items saved with them earlier (cart, wishlist, Buy now) are dropped.
const REMOVED_SIZES = ["50ml"];
export const isRemovedSize = (size = "") =>
  REMOVED_SIZES.includes(String(size).replace(/\s+/g, "").toLowerCase());

// A size can be bought unless the API says it has no stock
export const inStock = (size) => !size || size.stock == null || size.stock > 0;
