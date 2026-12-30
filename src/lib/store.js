// Browser client for the store backend (accounts, addresses, cart, orders,
// payments). Every call goes through the /backend proxy on this site, and
// signed-in calls send the customer's token as "Authorization: Bearer <token>".
import { STORE_PROXY } from "@/lib/api";
import { toMixerSlug } from "@/lib/products";

export class StoreError extends Error {
  constructor(message, status = 0, code) {
    super(message);
    this.status = status;
    this.code = code; // set by the backend for errors the page handles, e.g. "PHONE_NOT_VERIFIED"
  }
}

export async function storeRequest(path, { method = "GET", body, token } = {}) {
  let response;
  try {
    response = await fetch(`${STORE_PROXY}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new StoreError("Couldn't reach BarCraft. Check your connection and try again.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    const fallback =
      response.status === 429
        ? "Too many attempts. Please wait a minute and try again."
        : "Something went wrong. Please try again.";
    throw new StoreError(data.message || fallback, response.status, data.code);
  }
  return data;
}

// ---------- Accounts ----------

export const fetchProfile = (token) => storeRequest("/auth/profile", { token });

export const logoutUser = (token) =>
  storeRequest("/auth/logout", { method: "POST", token }).catch(() => null);

// ---------- Phone OTP ----------
// purpose: "login" | "signup" | "checkout" (guest). phone: 10 digits.

export const sendOtp = ({ phone, purpose }) =>
  storeRequest("/auth/send-otp", { method: "POST", body: { phone, purpose } });

export const resendOtp = ({ phone, purpose }) =>
  storeRequest("/auth/resend-otp", { method: "POST", body: { phone, purpose } });

// login / signup: { token, user }
export const verifyAccountOtp = ({ phone, otp, purpose, name, email }) =>
  storeRequest("/auth/verify-otp", { method: "POST", body: { phone, otp, purpose, name, email } });

// Guest checkout: { phoneVerificationToken }, sent with the order. Valid for 30 minutes.
export const verifyCheckoutOtp = ({ phone, otp }) =>
  storeRequest("/auth/verify-otp", { method: "POST", body: { phone, otp, purpose: "checkout" } });

// ---------- Addresses ----------

export const getAddresses = async (token) => {
  const data = await storeRequest("/address", { token });
  return data.addresses || data.address || data.data || [];
};

export const createAddress = async (token, address) => {
  const data = await storeRequest("/address", { method: "POST", body: address, token });
  return data.address || data.data;
};

export const deleteAddress = (token, id) =>
  storeRequest(`/address/${id}`, { method: "DELETE", token });

// ---------- Matching our cart lines to the backend's product and variant ids ----------

const sizeOf = (variant) =>
  String(variant.name || variant.flavour || "").replace(/\s+/g, "").toLowerCase();

// Live products, so ids, prices and stock are current at checkout
async function fetchLiveProducts() {
  const data = await storeRequest("/products?limit=100");
  return data.products || [];
}

// lines: [{ slug, size, qty, name }] -> [{ ...line, productId, variantId, stock }]
// Throws a readable error if a mixer is gone or doesn't have enough stock.
export async function resolveLines(lines) {
  const products = await fetchLiveProducts();
  return lines.map((line) => {
    const product = products.find((item) => toMixerSlug(item.name) === line.slug);
    const variant = product?.variants?.find((item) => sizeOf(item) === line.size);
    if (!product || !variant) {
      throw new StoreError(`${line.name} (${line.size}) isn't available any more. Remove it to continue.`);
    }
    const stock = Number(variant.stockQuantity);
    if (Number.isFinite(stock) && stock < line.qty) {
      throw new StoreError(
        stock > 0
          ? `Only ${stock} of ${line.name} (${line.size}) left. Lower the quantity to continue.`
          : `${line.name} (${line.size}) is out of stock. Remove it to continue.`,
        409
      );
    }
    return { ...line, productId: product.id, variantId: variant.id, stock };
  });
}

// The backend takes payment for the cart it stores, so copy this browser's
// cart there first: empty it, then add each line.
export async function syncServerCart(token, resolvedLines) {
  await storeRequest("/cart", { method: "DELETE", token }).catch((err) => {
    if (err.status !== 404) throw err; // 404: no cart yet, nothing to clear
  });
  for (const line of resolvedLines) {
    await storeRequest("/cart", {
      method: "POST",
      token,
      body: { product: line.productId, variantId: line.variantId, quantity: line.qty },
    });
  }
}

// ---------- Payments ----------
// paymentMethod: "Razorpay" (pay the full amount online) or "COD" (pay an
// advance online now, the rest on delivery). Both return a Razorpay order to pay.
// Signed in: addressId. Guest (no token): guestAddress and phoneVerificationToken.

export const startCartPayment = (token, { addressId, guestAddress, phoneVerificationToken, paymentMethod }) =>
  storeRequest("/payment/create-order", {
    method: "POST",
    token,
    body: { addressId, guestAddress, phoneVerificationToken, paymentMethod },
  });

export const startBuyNowPayment = (
  token,
  { productId, variantId, quantity, addressId, guestAddress, phoneVerificationToken, paymentMethod }
) =>
  storeRequest("/payment/buy-now", {
    method: "POST",
    token,
    body: {
      productId,
      variantId,
      quantity,
      addressId,
      guestAddress,
      phoneVerificationToken,
      paymentMethod,
    },
  });

// response: { razorpay_order_id, razorpay_payment_id, razorpay_signature } from Razorpay
export const verifyPayment = (token, response) =>
  storeRequest("/payment/verify", {
    method: "POST",
    token,
    body: {
      razorpay_order_id: response.razorpay_order_id,
      razorpay_payment_id: response.razorpay_payment_id,
      razorpay_signature: response.razorpay_signature,
    },
  });

// ---------- Orders ----------

export const getOrders = (token, { page = 1, limit = 10 } = {}) =>
  storeRequest(`/orders?page=${page}&limit=${limit}`, { token });

export const getOrder = async (token, id) => {
  const data = await storeRequest(`/orders/${encodeURIComponent(id)}`, { token });
  return data.order;
};

export const cancelOrder = (token, id) =>
  storeRequest(`/orders/${encodeURIComponent(id)}/cancel`, { method: "PUT", token });
