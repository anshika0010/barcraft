"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useShop } from "@/components/shop/ShopProvider";
import { HeartIcon, QuantityStepper } from "@/components/shop/ui";
import { formatPrice, inStock } from "@/lib/pricing";
import { saveBuyNow } from "@/lib/buyNow";
import { Truck, AlertCircle, Loader2, Zap, ShoppingBag } from "lucide-react";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-yellow";

const subscribe = () => () => {};


function StickyBuyBar({ targetRef, price, mrp, qty, onAddToCart, onBuyNow }) {
  // Portals need the browser, so render nothing on the server
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  // Start hidden so the bar doesn't flash on page load
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    // Hide the bar only while the main buttons are fully on screen
    const observer = new IntersectionObserver(
      ([entry]) => setHidden(entry.intersectionRatio >= 0.99),
      { threshold: [0, 0.99] }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [targetRef]);

  if (!inBrowser) return null;


  return createPortal(
    
<div className="font-sf-pro md:hidden">
  {/* Bottom spacing */}
  <div
    aria-hidden="true"
    className="h-[calc(112px+env(safe-area-inset-bottom))]"
  />

  {/* Sticky Bottom Bar */}
  <div
    className={`fixed inset-x-0 bottom-0 z-40 text-white transition-all duration-300 motion-reduce:transition-none ${
      hidden
        ? "invisible translate-y-full"
        : "visible translate-y-0"
    }`}
  >
    <div className="rounded-t-[24px] border-t border-white/10 bg-[#111111]/95 px-5 pt-4 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,0.25)] backdrop-blur-xl">

      {/* Price Section */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="mb-1 text-[11px] font-medium uppercase tracking-[1.5px] text-white/45">
            Total price
          </p>

          <div className="flex items-center gap-2">
            <span className="text-[23px] font-extrabold tracking-tight">
              {formatPrice(price * qty)}
            </span>

            {mrp > price && (
              <span className="text-[13px] font-medium text-white/40 line-through">
                {formatPrice(mrp * qty)}
              </span>
            )}

            {mrp > price && (
              <span className="rounded-full bg-green-500/15 px-2 py-1 text-[10px] font-bold text-green-400">
                {Math.round(((mrp - price) / mrp) * 100)}% OFF
              </span>
            )}
          </div>
        </div>

        {/* Quantity */}
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2">
          <span className="text-[11px] text-white/50">Qty</span>
          <span className="text-sm font-bold">{qty}</span>
        </div>
      </div>

      {/* Add to Cart Button */}
      <button
        type="button"
        onClick={onAddToCart}
        className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-yellow text-[15px] font-extrabold text-black shadow-[0_4px_20px_rgba(255,210,0,0.12)] transition-all duration-200 hover:brightness-105 active:scale-[0.98]"
      >
        Add to Cart
        <span className="text-lg">→</span>
      </button>

    </div>
  </div>
</div>,
    document.body
  );
}

// Quantity, "Add to cart", "Buy now" and wishlist on the product page.
// `option` is the selected size: { size, price, mrp, image }
export default function ProductBuyBox({ slug, name, option, fallbackImage }) {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const wishlisted = isWishlisted(slug);
  const actionsRef = useRef(null);

  const [pinCode, setPinCode] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [pinResult, setPinResult] = useState(null);
  const [pinError, setPinError] = useState("");

  const checkPinCode = async () => {
    if (pinLoading) return;
    setPinError("");
    setPinResult(null);

    if (!/^[1-9][0-9]{5}$/.test(pinCode)) {
      setPinError("Enter a valid 6-digit Indian PIN code.");
      return;
    }

    try {
      setPinLoading(true);

      const response = await fetch(
        `https://api.postalpincode.in/pincode/${pinCode}`
      );
      if (!response.ok) throw new Error("Request failed");

      const data = await response.json();
      const postOffice = data?.[0]?.PostOffice?.[0];

      if (data?.[0]?.Status !== "Success" || !postOffice) {
        setPinError("We couldn't find that PIN code. Check the digits and try again.");
        return;
      }

      const eta = new Date();
      eta.setDate(eta.getDate() + 6);

      setPinResult({
        city:
          postOffice.Block && postOffice.Block !== "NA"
            ? postOffice.Block
            : postOffice.Name,
        state: postOffice.State,
        deliveryDate: eta.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "long",
        }),
      });
    } catch {
      setPinError("Couldn't check the PIN code. Please try again.");
    } finally {
      setPinLoading(false);
    }
  };

  if (!option?.price) {
    return (
      <p className="mt-[22px] font-sf-pro text-[15px] font-semibold text-white/80">
        Price coming soon.
      </p>
    );
  }

  if (!inStock(option)) {
    return (
      <div className="mt-[22px] w-full max-w-[605px] font-sf-pro">
        <button
          type="button"
          disabled
          className="h-[52px] w-full cursor-not-allowed rounded-full border border-dashed border-white/40 bg-white/5 text-[15px] font-bold text-white/70"
        >
          Out of stock
        </button>
        <p className="mt-[10px] text-center text-[13px] text-white/75">
          This mixer is sold out right now. Check back soon.
        </p>
      </div>
    );
  }

  const item = {
    slug,
    name,
    size: option.size,
    price: option.price,
    mrp: option.mrp,
    image: option.image || fallbackImage,
  };

  const buyNow = () => {
    // Check out just this product; the cart is left as it is. If the
    // browser blocks storage, fall back to adding it to the cart.
    if (saveBuyNow({ ...item, key: `buy-now:${slug}:${option.size}`, qty })) {
      router.push("/checkout?buy=now");
    } else {
      addToCart(item, qty, { open: false });
      router.push("/checkout");
    }
  };

  // Same width as the size selector and product details above and below it
  return (
    <div className="mt-[22px] w-full max-w-[605px] font-sf-pro">
      {/* The sticky bar hides while these buttons are on screen */}
      <div ref={actionsRef}>
        <div className="flex items-stretch gap-2 sm:gap-3">
          <QuantityStepper
            value={qty}
            onChange={setQty}
            className="h-[52px] overflow-hidden rounded-full bg-black/30"
          />

          <button
            type="button"
            onClick={() => addToCart(item, qty)}
            className={`flex h-[52px] min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-white text-[15px] font-bold text-black transition hover:bg-white/85 active:scale-[0.98] ${focusRing}`}
          >
            <ShoppingBag className="hidden h-[18px] w-[18px] sm:block" />
            Add to cart
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(item)}
            aria-pressed={wishlisted}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={`flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-full border transition active:scale-90 ${focusRing} ${
              wishlisted
                ? "border-brand-yellow bg-brand-yellow/15 text-brand-yellow"
                : "border-white/50 bg-black/30 text-white hover:border-brand-yellow hover:text-brand-yellow"
            }`}
          >
            <HeartIcon filled={wishlisted} className="h-6 w-6" />
          </button>
        </div>

        <button
          type="button"
          onClick={buyNow}
          className={`mt-3 flex h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-yellow text-[16px] font-extrabold text-black transition hover:bg-white active:scale-[0.99] ${focusRing}`}
        >
          <Zap className="h-5 w-5 fill-current" />
          Buy now for {formatPrice(option.price * qty)}
        </button>
      </div>

      <p className="mt-3 flex items-center justify-center gap-2 text-[13px] text-white/80">
        <Truck className="h-4 w-4 text-brand-yellow" />
        Free delivery on prepaid orders
      </p>

      <div className="mt-5 rounded-3xl border border-white/20 bg-black/35 p-4 backdrop-blur-md sm:p-5">
        <label htmlFor="pin-code" className="block text-[15px] font-bold text-white">
          When will it reach you?
        </label>

        <div className="mt-3 flex h-12 items-center rounded-full border border-white/25 bg-white/10 p-1 transition focus-within:border-brand-yellow">
          <input
            id="pin-code"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            value={pinCode}
            disabled={pinLoading}
            onChange={(e) => {
              setPinCode(e.target.value.replace(/\D/g, "").slice(0, 6));
              setPinResult(null);
              setPinError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") checkPinCode();
            }}
            placeholder="Enter PIN code"
            className="min-w-0 flex-1 bg-transparent px-4 text-[16px] tracking-wider text-white outline-none placeholder:tracking-normal placeholder:text-white/50"
          />
          <button
            type="button"
            onClick={checkPinCode}
            disabled={pinLoading || pinCode.length !== 6}
            className={`flex h-full w-24 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-[13px] font-bold text-black transition hover:bg-brand-yellow disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/50 ${focusRing}`}
          >
            {pinLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-label="Checking" />
            ) : (
              "Check"
            )}
          </button>
        </div>

        <div aria-live="polite">
          {pinError && (
            <p className="mt-3 flex items-start gap-2 text-[13px] text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {pinError}
            </p>
          )}

          {pinResult && (
            <div className="mt-4">
              {/* Route from today to the arrival date */}
              <div className="flex items-center gap-3" aria-hidden="true">
                <span className="h-3 w-3 shrink-0 rounded-full border-2 border-brand-yellow" />
                <span className="flex-1 border-t-2 border-dashed border-brand-yellow/60" />
                <Truck className="h-6 w-6 text-brand-yellow" />
                <span className="flex-1 border-t-2 border-dashed border-brand-yellow/60" />
                <span className="h-3 w-3 shrink-0 rounded-full bg-brand-yellow" />
              </div>

              <div className="mt-2 flex items-start justify-between gap-4">
                <p className="text-[13px] text-white/70">Today</p>
                <div className="text-right">
                  <p className="text-[18px] font-extrabold text-white">
                    {pinResult.deliveryDate}
                  </p>
                  <p className="text-[13px] text-white/70">
                    Estimated, to {pinResult.city}, {pinResult.state}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <StickyBuyBar
        targetRef={actionsRef}
        price={option.price}
        mrp={option.mrp}
        qty={qty}
        onAddToCart={() => addToCart(item, qty)}
        onBuyNow={buyNow}
      />
    </div>
  );
}