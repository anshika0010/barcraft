"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useShop } from "@/components/shop/ShopProvider";
import { PriceTag, QuantityStepper, BagIcon, WhatsAppIcon } from "@/components/shop/ui";
import { FREE_SHIPPING_FROM, formatPrice, shippingFor } from "@/lib/pricing";
import { WHATSAPP_DISPLAY, orderMessage, whatsappLink } from "@/lib/whatsapp";

export default function CartDrawer() {
  const { cart, cartOpen, closeCart, subtotal, savings, updateQty, removeFromCart } = useShop();
  const pathname = usePathname();
  const panelRef = useRef(null);

  // Close on navigation and on Escape; lock page scroll while open
  useEffect(() => {
    closeCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (event) => event.key === "Escape" && closeCart();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, closeCart]);

  const toFreeShipping = Math.max(0, FREE_SHIPPING_FROM - subtotal);

  return (
    <div
      className={`fixed inset-0 z-[100] ${cartOpen ? "" : "pointer-events-none"}`}
      inert={!cartOpen}
    >
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className={`absolute inset-0 bg-black/70 transition-opacity duration-300 ${
          cartOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel */}
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col border-l border-white/15 bg-[#0b0b0b] text-white outline-none transition-transform duration-300 ${
          cartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="font-movault text-[32px] uppercase leading-none text-brand-yellow">
            Your Cart
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="flex h-10 w-10 items-center justify-center text-white hover:text-brand-yellow"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6L18 18M18 6L6 18" />
            </svg>
          </button>
        </header>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center font-sf-pro">
            <BagIcon className="h-12 w-12 text-white/30" />
            <p className="text-[16px] text-white/70">Your cart is empty.</p>
            <Link
              href="/mixers"
              className="border border-brand-yellow bg-brand-yellow px-6 py-3 text-[14px] font-semibold uppercase tracking-wider text-black transition hover:bg-transparent hover:text-brand-yellow"
            >
              Shop mixers
            </Link>
          </div>
        ) : (
          <>
            {/* Free delivery progress */}
            <div className="border-b border-white/10 px-5 py-3 font-sf-pro text-[13px] text-white/80">
              {toFreeShipping > 0 ? (
                <>Add <strong className="text-brand-yellow">{formatPrice(toFreeShipping)}</strong> more for free delivery</>
              ) : (
                <strong className="text-brand-yellow">You&apos;ve unlocked free delivery</strong>
              )}
              <div className="mt-2 h-[3px] w-full bg-white/10">
                <div
                  className="h-full bg-brand-yellow transition-all"
                  style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100)}%` }}
                />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-white/10 overflow-y-auto px-5">
              {cart.map((line) => (
                <li key={line.key} className="flex gap-4 py-4">
                  <Link
                    href={`/mixers/${line.slug}`}
                    className="relative h-[96px] w-[76px] shrink-0 overflow-hidden bg-white/5"
                  >
                    {line.image && (
                      <Image src={line.image} alt={line.name} fill sizes="76px" className="object-cover" />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col font-sf-pro">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/mixers/${line.slug}`}
                          className="block truncate text-[15px] font-semibold hover:text-brand-yellow"
                        >
                          {line.name}
                        </Link>
                        <p className="text-[13px] text-white/60">{line.size}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(line.key)}
                        className="shrink-0 text-[12px] text-white/50 underline-offset-2 hover:text-white hover:underline"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                      <QuantityStepper
                        value={line.qty}
                        onChange={(qty) => updateQty(line.key, qty)}
                        className="h-[34px]"
                      />
                      <PriceTag price={line.price * line.qty} mrp={line.mrp ? line.mrp * line.qty : null} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-white/10 px-5 py-4 font-sf-pro">
              <div className="flex items-center justify-between text-[16px]">
                <span className="text-white/80">Subtotal</span>
                <span className="text-[20px] font-bold">{formatPrice(subtotal)}</span>
              </div>
              {savings > 0 && (
                <p className="mt-1 text-right text-[13px] text-brand-yellow">
                  You save {formatPrice(savings)}
                </p>
              )}
              <p className="mt-1 text-[12px] text-white/50">
                Online payment is coming soon. Order on WhatsApp and we&apos;ll confirm delivery with you.
              </p>

              <a
                href={whatsappLink(
                  orderMessage({ cart, subtotal, shipping: shippingFor(subtotal), total: subtotal + shippingFor(subtotal) })
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex h-[56px] w-full items-center justify-center gap-3 bg-[#25D366] px-4 text-black transition hover:bg-[#1EBE5A]"
              >
                <WhatsAppIcon className="h-7 w-7 shrink-0" />
                <span className="flex flex-col items-start leading-tight">
                  <span className="text-[14px] font-bold uppercase tracking-wider">Order on WhatsApp</span>
                  {/* <span className="text-[13px] font-semibold">{WHATSAPP_DISPLAY}</span> */}
                </span>
              </a>
              <button
                type="button"
                onClick={closeCart}
                className="mt-2 h-[44px] w-full text-[14px] text-white/70 hover:text-white"
              >
                Continue shopping
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
