"use client";

import Image from "next/image";
import Link from "next/link";
import { cloneElement, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useShop } from "@/components/shop/ShopProvider";
import { QuantityStepper } from "@/components/shop/ui";
import { COD_ADVANCE_PERCENT, COD_FEE, formatPrice, orderTotals } from "@/lib/pricing";
import { clampQty, clearBuyNow, loadBuyNow, saveBuyNow } from "@/lib/buyNow";
import {
  createAddress,
  getAddresses,
  resolveLines,
  startBuyNowPayment,
  startCartPayment,
  syncServerCart,
  verifyPayment,
} from "@/lib/store";
import { payWithRazorpay } from "@/lib/razorpay";
import PhoneVerify from "@/components/shop/PhoneVerify";
import { tenDigits } from "@/components/auth/useOtp";
import PaymentSuccess from "@/components/shop/PaymentSuccess";
import PaymentVerifying from "@/components/shop/PaymentVerify";
import { TrashIcon } from "lucide-react";

// Checkout on the store backend, signed in or as a guest. One page:
//   Delivery address first, payment method below it, then one Pay button.
//   Signed-in customers pick a saved address or add one (/api/address).
//   Guests type an address and verify their mobile number by OTP; the token
//   from that goes with the order. Changing the number means verifying again.
// "Buy now" on a product page opens /checkout?buy=now with just that item; the
// cart is left as it is and isn't part of that order.

// Old checkout form, remembered on this device: used to prefill a first address
const DETAILS_KEY = "barcraft-checkout-details";

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const EMPTY_ADDRESS = {
  fullName: "",
  mobile: "",
  addressLine1: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  addressType: "Home",
};

const savedDetails = (customer) => {
  let old = {};
  try {
    old = JSON.parse(window.localStorage.getItem(DETAILS_KEY) || "{}");
  } catch {
    // Nothing saved
  }
  return {
    ...EMPTY_ADDRESS,
    fullName: old.name || customer?.name || "",
    mobile: old.phone || customer?.phone || "",
    addressLine1: old.address || "",
    landmark: old.landmark || "",
    city: old.city || "",
    state: old.state || "",
    pincode: old.pincode || "",
  };
};

// Same checks as the backend (controllers/addressController.js)
function validateAddress(values) {
  const errors = {};
  if (values.fullName.trim().length < 2) errors.fullName = "Enter your full name.";
  if (!/^[6-9]\d{9}$/.test(tenDigits(values.mobile))) errors.mobile = "Enter a 10-digit mobile number.";
  if (values.addressLine1.trim().length < 6) errors.addressLine1 = "Enter your house number and street.";
  if (!values.city.trim()) errors.city = "Enter your city.";
  if (!values.state) errors.state = "Choose your state.";
  if (!/^\d{6}$/.test(values.pincode.trim())) errors.pincode = "Enter a 6-digit PIN code.";
  return errors;
}

const addressText = (address) =>
  [address.addressLine1, address.addressLine2, address.landmark, address.city, `${address.state} ${address.pincode}`]
    .filter((part) => part && String(part).trim())
    .join(", ");

const PAYMENT_METHODS = [
  {
    id: "Razorpay",
    title: "Pay online",
    note: "UPI, cards, netbanking or wallets. Free delivery.",
  },
  {
    id: "COD",
    title: "Cash on delivery",
    note: `${formatPrice(COD_FEE)} COD fee. Pay ${COD_ADVANCE_PERCENT}% online now to confirm, the rest in cash on delivery.`,
  },
];

export default function CheckoutView() {
  const shop = useShop();
  const { hydrated, cart } = shop;
  const auth = useAuth();
  const { customer, token } = auth;
  const router = useRouter();
  const buyNowMode = useSearchParams().get("buy") === "now";
  // The product picked with "Buy now"; client-only, like the cart
  const [buyItem, setBuyItem] = useState(() => (typeof window === "undefined" ? null : loadBuyNow()));
  const buyingNow = buyNowMode && Boolean(buyItem);

  // The items in this order: just the "Buy now" product, or the whole cart
  const lines = buyingNow ? [buyItem] : cart;
  const subtotal = buyingNow ? buyItem.price * buyItem.qty : shop.subtotal;
  const savings = buyingNow ? (buyItem.mrp ? (buyItem.mrp - buyItem.price) * buyItem.qty : 0) : shop.savings;
  const itemCount = (list) => list.reduce((sum, line) => sum + line.qty, 0);

  const [addresses, setAddresses] = useState(null); // null while loading
  const [addressId, setAddressId] = useState(null);
  const [addingAddress, setAddingAddress] = useState(false);
  // Guest checkout: { phone, token } once the number is verified
  const [verification, setVerification] = useState(null);
  const [method, setMethod] = useState("Razorpay");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [successOrder, setSuccessOrder] = useState(null);
  const [verifying, setVerifying] = useState(false);

  const totals = orderTotals(subtotal, method);
  const guest = !customer;
  // Saved address for signed-in customers; guests type theirs into the form
  const selectedAddress = guest
    ? null
    : addresses?.find((address) => address.id === addressId) || null;

  // Signed out (or session expired): carry on as a guest
  const handleAuthError = (err) => {
    if (err?.status === 401) {
      auth.logout();
      setError("Your session has expired. Please sign in again.");
      return true;
    }
    return false;
  };

  // Saved addresses, once signed in
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    getAddresses(token)
      .then((list) => {
        if (cancelled) return;
        setAddresses(list);
        const preferred = list.find((address) => address.isDefault) || list[0];
        setAddressId(preferred?.id ?? null);
        setAddingAddress(list.length === 0);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) auth.logout();
        setAddresses([]);
        setAddingAddress(true);
        if (err.status !== 401) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
    // auth.logout is stable; only reload when the account changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const updateQty = (key, qty) => {
    if (!buyingNow) return shop.updateQty(key, qty);
    const next = { ...buyItem, qty: clampQty(qty) };
    setBuyItem(next);
    saveBuyNow(next);
  };

  const pay = async (address) => {
    if (!address || busy) return;
    setBusy(true);
    setError("");
    try {
      // Current ids, stock and prices from the backend
      const resolved = await resolveLines(lines);
      const deliverTo = guest
        ? { guestAddress: address, phoneVerificationToken: verification.token }
        : { addressId: address.id };

      let order;
      if (buyingNow) {
        const [line] = resolved;
        order = await startBuyNowPayment(token, {
          productId: line.productId,
          variantId: line.variantId,
          quantity: line.qty,
          ...deliverTo,
          paymentMethod: method,
        });
      } else {
        await syncServerCart(token, resolved);
        order = await startCartPayment(token, { ...deliverTo, paymentMethod: method });
      }

      // Never charge more than what's shown (a coupon or offer can only make it lower)
      const shownPaise = Math.round(totals.payNow * 100);
      if (Number(order.amount) > shownPaise + 1) {
        throw new Error(
          `The price has changed: you'd pay ${formatPrice(Number(order.amount) / 100)} now, not ${formatPrice(totals.payNow)}. Please refresh the page and try again.`
        );
      }

      const payment = await payWithRazorpay(order, {
        customer,
        address,
        description:
          method === "COD" ? `Advance for order ${order.orderNumber}` : `Order ${order.orderNumber}`,
      });

      setVerifying(true);
      const { order: placedOrder } = await verifyPayment(token, payment);
      setVerifying(false);

      setSuccessOrder(placedOrder);
      if (buyingNow) clearBuyNow();
      else shop.clearCart();
      if (guest) return; // no account, so no order page to go to
      setTimeout(() => {
        router.replace(
          placedOrder?.id
            ? `/account/orders/${placedOrder.id}?placed=1`
            : "/account/orders?placed=1"
        );
      }, 5000);
    } catch (err) {
      setVerifying(false);
      setBusy(false);
      if (handleAuthError(err)) return;
      // The verification expired (30 minutes): verify the number again
      if (err.code === "PHONE_NOT_VERIFIED") setVerification(null);
      if (err.dismissed && !err.failed) {
        setError("Payment cancelled. You haven't been charged. You can try again.");
      } else {
        setError(err.message);
      }
    }
  };

  // Cart and session are read in the browser; render nothing until they're loaded
  if (!hydrated || !auth.ready) return null;

  if (successOrder) {
    return <PaymentSuccess order={successOrder} guest={guest} />;
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-[1380px] text-white">
        <Heading />
        <div className="mt-10 flex flex-col items-start gap-4 font-sf-pro">
          <p className="text-[17px] text-white/70">Your cart is empty.</p>
          <Link
            href="/mixers"
            className="border border-brand-yellow bg-brand-yellow px-6 py-3 text-[14px] font-semibold uppercase tracking-wider text-black transition hover:bg-transparent hover:text-brand-yellow"
          >
            Shop mixers
          </Link>
        </div>
      </div>
    );
  }

  const payLabel = busy
    ? "Processing…"
    : method === "COD"
      ? `Pay ${formatPrice(totals.payNow)} advance`
      : `Pay ${formatPrice(totals.payNow)}`;

  const paymentSection = (
    <div className="space-y-4">
      <fieldset className="space-y-3" disabled={busy}>
        <legend className="mb-3 text-[13px] font-bold uppercase tracking-wider text-white/60">
          Payment method
        </legend>
        {PAYMENT_METHODS.map((option) => (
          <label
            key={option.id}
            className={`flex cursor-pointer gap-3 border p-4 transition ${method === option.id
              ? "border-brand-yellow bg-brand-yellow/5"
              : "border-white/20 hover:border-white/50"
              }`}
          >
            <input
              type="radio"
              name="payment"
              checked={method === option.id}
              onChange={() => setMethod(option.id)}
              className="mt-1 accent-[#FFD400]"
            />
            <span>
              <span className="block text-[16px] font-semibold">{option.title}</span>
              <span className="mt-1 block text-[14px] leading-[1.45] text-white/70">{option.note}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <p className="text-[13px] leading-[1.5] text-white/60">
        Payments are processed securely by Razorpay. The amount shown in the Razorpay window is
        the amount you&apos;ll be charged.
      </p>

      {error && (
        <p role="alert" className="border border-red-400/60 bg-red-500/10 p-4 text-[15px] text-red-200">
          {error}
        </p>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1380px] text-white">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Heading />
        {!busy && (
          <Link
            href="/mixers"
            className="font-sf-pro text-[13px] text-white/50 underline-offset-4 transition hover:text-white hover:underline"
          >
            ← Continue shopping
          </Link>
        )}
      </div>

      {/* Make it clear what's in this order when it isn't the whole cart */}
      {buyingNow && (
        <div className="mt-6 flex flex-col gap-3 border border-brand-yellow/60 bg-brand-yellow/10 p-4 font-sf-pro sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] leading-[1.45]">
            <strong className="text-brand-yellow">Buying now:</strong> {buyItem.name} ({buyItem.size}) only.
            {cart.length > 0 && (
              <>
                {" "}The {itemCount(cart)} {itemCount(cart) === 1 ? "item" : "items"} in your cart{" "}
                {itemCount(cart) === 1 ? "isn't" : "aren't"} included and will stay there.
              </>
            )}
          </p>
          {cart.length > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => router.replace("/checkout")}
              className="shrink-0 cursor-pointer self-start border border-white/60 px-4 py-2 text-[13px] font-semibold uppercase tracking-wider transition hover:border-brand-yellow hover:text-brand-yellow disabled:opacity-40 sm:self-auto"
            >
              Check out cart instead
            </button>
          )}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
        {/* ============== LEFT: ADDRESS, THEN PAYMENT ============== */}
        <div className="font-sf-pro">
          {guest ? (
            <AddressForm
              title="Guest checkout"
              initial={savedDetails(null)}
              verification={verification}
              onVerification={setVerification}
              requireVerified
              submitLabel={payLabel}
              busy={busy}
              onSave={pay}
            >
              {paymentSection}
            </AddressForm>
          ) : addresses === null ? (
            <p className="text-[15px] text-white/70">Loading your addresses…</p>
          ) : (
            <div className="space-y-6">
              {addresses.length > 0 && (
                <fieldset className="space-y-3" disabled={busy}>
                  <legend className="mb-3 text-[13px] font-bold uppercase tracking-wider text-white/60">
                    Deliver to
                  </legend>
                  {addresses.map((address) => (
                    <label
                      key={address.id}
                      className={`flex cursor-pointer gap-3 border p-4 transition ${address.id === addressId && !addingAddress
                        ? "border-brand-yellow bg-brand-yellow/5"
                        : "border-white/20 hover:border-white/50"
                        }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        checked={address.id === addressId && !addingAddress}
                        onChange={() => {
                          setAddressId(address.id);
                          setAddingAddress(false);
                        }}
                        className="mt-1 accent-[#FFD400]"
                      />
                      <span className="min-w-0">
                        <span className="block text-[16px] font-semibold">
                          {address.fullName}
                          <span className="ml-2 text-[12px] font-semibold uppercase tracking-wider text-white/50">
                            {address.addressType}
                          </span>
                        </span>
                        <span className="mt-1 block text-[14px] leading-[1.45] text-white/75">
                          {addressText(address)}
                        </span>
                        <span className="mt-1 block text-[14px] text-white/75">{address.mobile}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              )}

              {addingAddress ? (
                <AddressForm
                  initial={savedDetails(customer)}
                  submitLabel="Save address"
                  onCancel={addresses.length ? () => setAddingAddress(false) : null}
                  onSave={async (values) => {
                    try {
                      const saved = await createAddress(token, values);
                      setAddresses((list) => [...(list || []), saved]);
                      setAddressId(saved.id);
                      setAddingAddress(false);
                    } catch (err) {
                      if (!handleAuthError(err)) throw err;
                    }
                  }}
                />
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setAddingAddress(true)}
                  className="cursor-pointer text-[14px] font-semibold text-brand-yellow underline-offset-2 hover:underline disabled:opacity-40"
                >
                  + Add a new address
                </button>
              )}

              {paymentSection}

              <button
                type="button"
                onClick={() => pay(selectedAddress)}
                disabled={busy || addingAddress || !selectedAddress}
                className="h-[56px] w-full cursor-pointer bg-brand-yellow text-[16px] font-bold uppercase tracking-wider text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {addingAddress ? "Save your address to pay" : payLabel}
              </button>
            </div>
          )}
        </div>

        {/* ============== RIGHT: ORDER SUMMARY ============== */}
        <aside className="h-fit border border-white/15 p-5 font-sf-pro lg:sticky lg:top-[110px]">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-white/60">
            {buyingNow ? "Buying now" : "Order summary"} · {itemCount(lines)} {itemCount(lines) === 1 ? "item" : "items"}
          </h2>

          <ul className="mt-4 divide-y divide-white/10">
            {lines.map((line) => (
              <li key={line.key} className="flex gap-3 py-3">
                <div className="relative h-[72px] w-[58px] shrink-0 overflow-hidden bg-white/5">
                  {line.image && <Image src={line.image} alt={line.name} fill sizes="58px" className="object-cover" />}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-2">
                    <p className="truncate text-[14px] font-semibold">{line.name}</p>
                    <p className="shrink-0 text-[14px] font-semibold">{formatPrice(line.price * line.qty)}</p>
                  </div>
                  <p className="text-[12px] text-white/60">{line.size} · {formatPrice(line.price)} each</p>
                  {!busy ? (
                    <div className="mt-2 flex items-center justify-between gap-3 cursor-pointer">
                      <QuantityStepper
                        value={line.qty}
                        onChange={(qty) => updateQty(line.key, qty)}
                        className="h-8"
                      />
                      {!buyingNow && (
                        <button
                          type="button"
                          onClick={() => shop.removeFromCart(line.key)}
                          aria-label="Remove from cart"
                          title="Remove from cart"
                          className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-md text-white/40 transition-colors hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/60 active:bg-red-500/20"
                        >
                          <TrashIcon className="h-4 w-4 cursor-pointer" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-[12px] text-white/60">Qty {line.qty}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-white/10 pt-4 text-[14px]">
            <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
            {savings > 0 && (
              <div className="flex justify-between text-brand-yellow">
                <dt>You save</dt>
                <dd>−{formatPrice(savings)}</dd>
              </div>
            )}
            <Row
              label={method === "COD" ? "COD fee" : "Delivery"}
              value={totals.delivery ? formatPrice(totals.delivery) : "Free"}
            />
            <div className="flex justify-between border-t border-white/10 pt-3 text-[18px] font-bold">
              <dt>Total</dt>
              <dd>{formatPrice(totals.total)}</dd>
            </div>
            {method === "COD" && (
              <>
                <Row label={`Pay now (${COD_ADVANCE_PERCENT}% advance)`} value={formatPrice(totals.payNow)} strong />
                <Row label="Pay on delivery" value={formatPrice(totals.payOnDelivery)} />
              </>
            )}
            <p className="text-[12px] text-white/50">
              Inclusive of all taxes. See our{" "}
              <Link href="/shipping-policy" className="underline underline-offset-2 hover:text-white">
                shipping
              </Link>{" "}
              and{" "}
              <Link href="/return-policy" className="underline underline-offset-2 hover:text-white">
                return
              </Link>{" "}
              policies.
            </p>
          </dl>
        </aside>
      </div>

      {verifying && <PaymentVerifying amount={totals.payNow} />}
    </div>
  );
}

function Heading() {
  return (
    <h1 className="font-movault text-[48px] uppercase leading-none text-brand-yellow sm:text-[64px] lg:text-[80px]">
      Checkout
    </h1>
  );
}

function Row({ label, value, strong = false }) {
  return (
    <div className={`flex justify-between ${strong ? "font-semibold text-brand-yellow" : ""}`}>
      <dt className={strong ? "" : "text-white/70"}>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

// requireVerified (guests): the mobile number must be verified by OTP before paying.
// verification is { phone, token } or null, kept by the parent.
// children (guests): the payment section, shown below the address fields.
function AddressForm({
  initial,
  onSave,
  onCancel,
  title = "New address",
  requireVerified = false,
  verification,
  onVerification,
  submitLabel,
  busy = false,
  children,
}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const verified = Boolean(verification && verification.phone === tenDigits(values.mobile));

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    // A different number has to be verified again
    if (field === "mobile" && verification && tenDigits(event.target.value) !== verification.phone) {
      onVerification(null);
    }
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (saving || busy || (requireVerified && !verified)) return;
    const found = validateAddress(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`checkout-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await onSave({
        fullName: values.fullName.trim(),
        mobile: tenDigits(values.mobile),
        addressLine1: values.addressLine1.trim(),
        landmark: values.landmark.trim() || undefined,
        city: values.city.trim(),
        state: values.state,
        country: "India",
        pincode: values.pincode.trim(),
        addressType: values.addressType,
      });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5 border border-white/15 p-5 sm:grid-cols-2">
      <h2 className="text-[13px] font-bold uppercase tracking-wider text-white/60 sm:col-span-2">{title}</h2>
      <Field id="fullName" label="Full name" error={errors.fullName} className="sm:col-span-2">
        <input id="checkout-fullName" autoComplete="name" value={values.fullName} onChange={update("fullName")} />
      </Field>
      <Field id="mobile" label="Mobile number" error={errors.mobile}>
        <input id="checkout-mobile" type="tel" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" value={values.mobile} onChange={update("mobile")} />
      </Field>
      {requireVerified && (
        <div className="self-end">
          <PhoneVerify mobile={values.mobile} verified={verified} onVerified={onVerification} />
        </div>
      )}
      <Field id="addressLine1" label="House no., building, street" error={errors.addressLine1} className="sm:col-span-2">
        <input id="checkout-addressLine1" autoComplete="street-address" value={values.addressLine1} onChange={update("addressLine1")} />
      </Field>
      <Field id="landmark" label="Landmark (optional)" className="sm:col-span-2">
        <input id="checkout-landmark" value={values.landmark} onChange={update("landmark")} />
      </Field>
      <Field id="city" label="City" error={errors.city}>
        <input id="checkout-city" autoComplete="address-level2" value={values.city} onChange={update("city")} />
      </Field>
      <Field id="pincode" label="PIN code" error={errors.pincode}>
        <input id="checkout-pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" value={values.pincode} onChange={update("pincode")} />
      </Field>
      <Field id="state" label="State" error={errors.state}>
        <select id="checkout-state" autoComplete="address-level1" value={values.state} onChange={update("state")}>
          <option value="">Choose state</option>
          {STATES.map((state) => (
            <option key={state} value={state}>{state}</option>
          ))}
        </select>
      </Field>
      <Field id="addressType" label="Address type">
        <select id="checkout-addressType" value={values.addressType} onChange={update("addressType")}>
          <option value="Home">Home</option>
          <option value="Work">Work</option>
          <option value="Other">Other</option>
        </select>
      </Field>

      {formError && (
        <p role="alert" className="text-[14px] text-red-300 sm:col-span-2">{formError}</p>
      )}

      {children && <div className="mt-2 border-t border-white/15 pt-5 sm:col-span-2">{children}</div>}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row">
        <button
          type="submit"
          disabled={saving || busy || (requireVerified && !verified)}
          className="h-[52px] cursor-pointer bg-brand-yellow text-[15px] font-bold uppercase tracking-wider text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 sm:flex-1"
        >
          {requireVerified && !verified
            ? "Verify your number to pay"
            : saving && !busy
              ? "Saving…"
              : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-[52px] cursor-pointer border border-white/40 px-6 text-[14px] font-semibold uppercase tracking-wider transition hover:border-white"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

// Label + control + error message, with consistent styling for inputs/selects
function Field({ id, label, error, className = "", children }) {
  const control = cloneElement(children, {
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `checkout-${id}-error` : undefined,
    className: `h-[48px] w-full border bg-black px-3 text-[16px] text-white outline-none transition placeholder:text-white/30 focus:border-brand-yellow ${error ? "border-red-400" : "border-white/40"
      }`,
  });

  return (
    <div className={className}>
      <label htmlFor={`checkout-${id}`} className="mb-[6px] block text-[13px] font-semibold text-white/80">
        {label}
      </label>
      {control}
      {error && (
        <p id={`checkout-${id}-error`} className="mt-[6px] text-[13px] text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}