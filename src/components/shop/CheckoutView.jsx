"use client";

import Image from "next/image";
import Link from "next/link";
import { cloneElement, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useShop } from "@/components/shop/ShopProvider";
import { QuantityStepper, WhatsAppIcon } from "@/components/shop/ui";
import { FREE_SHIPPING_FROM, formatPrice, shippingFor } from "@/lib/pricing";
import { WHATSAPP_DISPLAY, orderMessage, whatsappLink } from "@/lib/whatsapp";
import { clampQty, loadBuyNow, saveBuyNow } from "@/lib/buyNow";

// Two steps: delivery details, then review. Online payment isn't set up yet,
// so the order is sent to us on WhatsApp with the items and address filled in.
// "Buy now" on a product page opens /checkout?buy=now with just that item; the
// cart is left as it is and isn't part of that order.

const DETAILS_KEY = "barcraft-checkout-details";

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const EMPTY_DETAILS = {
  name: "",
  phone: "",
  email: "",
  address: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
};

// Remembered on this device so a returning visitor doesn't retype their address
const loadDetails = () => {
  try {
    return { ...EMPTY_DETAILS, ...JSON.parse(window.localStorage.getItem(DETAILS_KEY) || "{}") };
  } catch {
    return EMPTY_DETAILS;
  }
};

const saveDetails = (details) => {
  try {
    window.localStorage.setItem(DETAILS_KEY, JSON.stringify(details));
  } catch {
    // Not saved; checkout still works
  }
};

function WhatsAppOrderButton({ href, className = "" }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex h-[52px] w-full items-center justify-center gap-2 bg-[#25D366] px-4 text-[15px] font-bold uppercase tracking-wider text-black transition hover:bg-[#1EBE5A] ${className}`}
    >
      <WhatsAppIcon className="h-6 w-6 shrink-0" />
      Order on WhatsApp
    </a>
  );
}

function validate(details) {
  const errors = {};
  if (details.name.trim().length < 2) errors.name = "Enter your full name.";
  if (!/^[6-9]\d{9}$/.test(details.phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")))
    errors.phone = "Enter a 10-digit mobile number.";
  if (details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim()))
    errors.email = "Enter a valid email address.";
  if (details.address.trim().length < 6) errors.address = "Enter your house number and street.";
  if (!details.city.trim()) errors.city = "Enter your city.";
  if (!details.state) errors.state = "Choose your state.";
  if (!/^\d{6}$/.test(details.pincode.trim())) errors.pincode = "Enter a 6-digit PIN code.";
  return errors;
}

export default function CheckoutView() {
  const shop = useShop();
  const { hydrated, cart } = shop;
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

  const updateQty = (key, qty) => {
    if (!buyingNow) return shop.updateQty(key, qty);
    const next = { ...buyItem, qty: clampQty(qty) };
    setBuyItem(next);
    saveBuyNow(next);
  };

  const [step, setStep] = useState("details");
  // Lazy initial state reads saved details once; the form is client-only below
  const [details, setDetails] = useState(() =>
    typeof window === "undefined" ? EMPTY_DETAILS : loadDetails()
  );
  const [errors, setErrors] = useState({});

  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  const update = (field) => (event) => {
    setDetails((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submitDetails = (event) => {
    event.preventDefault();
    const found = validate(details);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`checkout-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    saveDetails(details);
    setStep("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cart is read in the browser; render nothing until it's loaded
  if (!hydrated) return null;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-[1380px] text-white">
        <h1 className="font-movault text-[48px] uppercase leading-none text-brand-yellow sm:text-[64px] lg:text-[80px]">
          Checkout
        </h1>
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

  return (
    <div className="mx-auto max-w-[1380px] text-white">
      <h1 className="font-movault text-[48px] uppercase leading-none text-brand-yellow sm:text-[64px] lg:text-[80px]">
        Checkout
      </h1>

      {/* Steps */}
      <ol className="mt-6 flex items-center gap-3 font-sf-pro text-[13px] font-semibold uppercase tracking-wider">
        <li className={step === "details" ? "text-brand-yellow" : "text-white/60"}>1. Delivery details</li>
        <li aria-hidden="true" className="text-white/30">—</li>
        <li className={step === "review" ? "text-brand-yellow" : "text-white/60"}>2. Review &amp; order</li>
      </ol>

      {/* Make it clear what's in this order when it isn't the whole cart */}
      {buyingNow && (
        <div className="mt-6 flex flex-col gap-3 border border-brand-yellow/60 bg-brand-yellow/10 p-4 font-sf-pro sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] leading-[1.45]">
            <strong className="text-brand-yellow">Buying now:</strong> {buyItem.name} ({buyItem.size}) only.
            {cart.length > 0 && (
              <>
                {" "}The {itemCount(cart)} {itemCount(cart) === 1 ? "item" : "items"} in your cart{" "}
                {cart.length === 1 ? "isn't" : "aren't"} included and will stay there.
              </>
            )}
          </p>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setStep("details");
                router.replace("/checkout");
              }}
              className="shrink-0 cursor-pointer self-start border border-white/60 px-4 py-2 text-[13px] font-semibold uppercase tracking-wider transition hover:border-brand-yellow hover:text-brand-yellow sm:self-auto"
            >
              Check out cart instead
            </button>
          )}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
        {/* ============== LEFT: STEP CONTENT ============== */}
        <div className="font-sf-pro">
          {step === "details" ? (
            <form onSubmit={submitDetails} noValidate className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field id="name" label="Full name" error={errors.name} className="sm:col-span-2">
                <input id="checkout-name" autoComplete="name" value={details.name} onChange={update("name")} />
              </Field>
              <Field id="phone" label="Mobile number" error={errors.phone}>
                <input id="checkout-phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" value={details.phone} onChange={update("phone")} />
              </Field>
              <Field id="email" label="Email (optional)" error={errors.email}>
                <input id="checkout-email" type="email" autoComplete="email" value={details.email} onChange={update("email")} />
              </Field>
              <Field id="address" label="House no., building, street" error={errors.address} className="sm:col-span-2">
                <input id="checkout-address" autoComplete="street-address" value={details.address} onChange={update("address")} />
              </Field>
              <Field id="landmark" label="Landmark (optional)" className="sm:col-span-2">
                <input id="checkout-landmark" value={details.landmark} onChange={update("landmark")} />
              </Field>
              <Field id="city" label="City" error={errors.city}>
                <input id="checkout-city" autoComplete="address-level2" value={details.city} onChange={update("city")} />
              </Field>
              <Field id="pincode" label="PIN code" error={errors.pincode}>
                <input id="checkout-pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" value={details.pincode} onChange={update("pincode")} />
              </Field>
              <Field id="state" label="State" error={errors.state} className="sm:col-span-2">
                <select id="checkout-state" autoComplete="address-level1" value={details.state} onChange={update("state")}>
                  <option value="">Choose state</option>
                  {STATES.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </Field>

              <button
                type="submit"
                className="h-[52px] cursor-pointer bg-brand-yellow text-[15px] font-bold uppercase tracking-wider text-black transition hover:bg-white sm:col-span-2"
              >
                Continue to review
              </button>

              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-white/70 sm:col-span-2">
                <WhatsAppIcon className="h-5 w-5 shrink-0 text-[#25D366]" />
                Prefer to chat?
                <a
                  href={whatsappLink(orderMessage({ cart: lines, subtotal, shipping, total }))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#25D366] underline-offset-2 hover:underline"
                >
                  Send this order on WhatsApp
                </a>
              </p>
            </form>
          ) : (
            <div className="space-y-6">
              <section className="border border-white/15 p-5">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-[13px] font-bold uppercase tracking-wider text-white/60">Deliver to</h2>
                  <button
                    type="button"
                    onClick={() => setStep("details")}
                    className="text-[13px] font-semibold text-brand-yellow underline-offset-2 hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p className="mt-3 text-[16px] font-semibold">{details.name}</p>
                <p className="mt-1 text-[15px] leading-[1.45] text-white/80">
                  {details.address}
                  {details.landmark && <>, {details.landmark}</>}
                  <br />
                  {details.city}, {details.state} {details.pincode}
                  <br />
                  {details.phone}
                  {details.email && <> · {details.email}</>}
                </p>
              </section>

              <section className="border border-brand-yellow/60 p-5">
                <h2 className="text-[13px] font-bold uppercase tracking-wider text-brand-yellow">Place your order</h2>
                <p className="mt-3 text-[16px] font-semibold">Order on WhatsApp</p>
                <p className="mt-1 text-[14px] leading-[1.5] text-white/70">
                  Online payment is coming soon. For now, send us your order on WhatsApp at{" "}
                  <span className="whitespace-nowrap font-semibold text-white">{WHATSAPP_DISPLAY}</span>: your items and
                  address are already filled in, just tap send and we&apos;ll confirm payment and delivery with you.
                </p>
                <WhatsAppOrderButton
                  href={whatsappLink(orderMessage({ cart: lines, subtotal, shipping, total, details }))}
                  className="mt-5"
                />
              </section>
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
                  {step === "details" && (
                    <div className="mt-2 flex items-center gap-3">
                      <QuantityStepper value={line.qty} onChange={(qty) => updateQty(line.key, qty)} className="h-[30px]" />
                      {!buyingNow && (
                        <button
                          type="button"
                          onClick={() => shop.removeFromCart(line.key)}
                          className="text-[12px] text-white/50 hover:text-white hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  )}
                  {step === "review" && <p className="text-[12px] text-white/60">Qty {line.qty}</p>}
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-white/10 pt-4 text-[14px]">
            <div className="flex justify-between">
              <dt className="text-white/70">Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between text-brand-yellow">
                <dt>You save</dt>
                <dd>−{formatPrice(savings)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-white/70">Delivery</dt>
              <dd>{shipping ? formatPrice(shipping) : "Free"}</dd>
            </div>
            {shipping > 0 && (
              <p className="text-[12px] text-white/50">
                Free delivery on orders over {formatPrice(FREE_SHIPPING_FROM)}.
              </p>
            )}
            <div className="flex justify-between border-t border-white/10 pt-3 text-[18px] font-bold">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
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
    </div>
  );
}

// Label + control + error message, with consistent styling for inputs/selects
function Field({ id, label, error, className = "", children }) {
  const control = cloneElement(children, {
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `checkout-${id}-error` : undefined,
    className: `h-[48px] w-full border bg-black px-3 text-[16px] text-white outline-none transition placeholder:text-white/30 focus:border-brand-yellow ${
      error ? "border-red-400" : "border-white/40"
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
