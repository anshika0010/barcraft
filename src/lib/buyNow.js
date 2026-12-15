import { MAX_QTY, isComingSoon } from "@/lib/pricing";

// "Buy now" keeps the chosen product for this tab only, separate from the cart,
// so checking out one product doesn't pull in everything already in the cart.
const KEY = "barcraft-buy-now";

export const clampQty = (qty) => Math.min(MAX_QTY, Math.max(1, Math.floor(Number(qty) || 1)));

export function saveBuyNow(item) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(item));
    return true;
  } catch {
    return false;
  }
}

export function loadBuyNow() {
  try {
    const item = JSON.parse(window.sessionStorage.getItem(KEY) || "null");
    return item?.slug && item.price > 0 && !isComingSoon(item.size)
      ? { ...item, qty: clampQty(item.qty) }
      : null;
  } catch {
    return null;
  }
}
