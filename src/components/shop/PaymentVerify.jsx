"use client";

import { useEffect, useRef } from "react";
import { Loader2, ShieldCheck, Check } from "lucide-react";
import { formatPrice } from "@/lib/pricing";

// Full-screen overlay shown while the backend verifies a Razorpay payment.
export default function PaymentVerifying({ amount }) {
  const panel = useRef(null);

  useEffect(() => {
    // Keep keyboard focus and scrolling off the page behind
    panel.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Warn before a refresh or tab close interrupts verification
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);

    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("beforeunload", warn);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/85 p-5 font-sf-pro backdrop-blur-md">
      <div
        ref={panel}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="verifying-title"
        aria-describedby="verifying-note"
        tabIndex={-1}
        onKeyDown={(e) => e.key === "Tab" && e.preventDefault()}
        className="w-full max-w-[400px] rounded-3xl border border-brand-yellow/40 bg-black p-7 text-center text-white outline-none"
      >
        <div className="relative mx-auto h-24 w-24">
          <span className="absolute inset-0 rounded-full border-4 border-white/10" />
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-brand-yellow motion-reduce:animate-none" />
          <ShieldCheck className="absolute inset-0 m-auto h-10 w-10 text-brand-yellow" />
        </div>

        <h2 id="verifying-title" className="mt-6 text-[22px] font-extrabold">
          Verifying your payment
        </h2>
        {amount > 0 && (
          <p className="mt-1 text-[15px] text-white/70">{formatPrice(amount)}</p>
        )}

        <ul className="mt-6 space-y-3 rounded-2xl bg-white/5 p-4 text-left text-[14px]">
          <li className="flex items-center gap-3">
            <Check className="h-5 w-5 shrink-0 text-green-400" />
            Payment received from Razorpay
          </li>
          <li className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-brand-yellow motion-reduce:animate-none" />
            Confirming your order
          </li>
        </ul>

        <p id="verifying-note" className="mt-5 text-[13px] text-white/60">
          Please don&apos;t refresh, go back or close this page.
        </p>
      </div>
    </div>
  );
}