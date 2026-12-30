"use client";

import { cloneElement, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import PhoneLogin from "@/components/auth/PhoneLogin";
import { safeNext } from "@/lib/auth";

// Sign in and create account on one page, with mobile number + OTP (no passwords).
// /login and /register both show it. PhoneLogin works out whether the number is new.
export default function AuthForm() {
  const { ready, customer } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));

  // Already signed in (or just signed in): go on to where they were heading
  useEffect(() => {
    if (ready && customer) router.replace(next);
  }, [ready, customer, next, router]);

  return (
    <div className="mx-auto w-full max-w-[460px] text-white">
      <h1 className="font-movault text-[44px] uppercase leading-none text-brand-yellow sm:text-[60px]">
        Login or sign up
      </h1>
      <p className="mt-3 font-sf-pro text-[16px] leading-[1.5] text-white/70">
        Enter your mobile number. We&apos;ll sign you in, or create your BarCraft account if you&apos;re new.
      </p>

      <PhoneLogin />

      <p className="mt-6 font-sf-pro text-[13px] text-white/50">
        You can also shop without an account. Your cart is saved on this device.
      </p>
    </div>
  );
}

export function Field({ id, label, hint, error, action, children }) {
  const describedBy = [hint && `auth-${id}-hint`, error && `auth-${id}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <div className="mb-[6px] flex items-center justify-between">
        <label htmlFor={`auth-${id}`} className="block text-[13px] font-semibold text-white/80">
          {label}
        </label>
        {action}
      </div>
      {cloneElement(children, {
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy || undefined,
        className: `h-[48px] w-full border bg-black px-3 text-[16px] text-white outline-none transition placeholder:text-white/30 focus:border-brand-yellow ${
          error ? "border-red-400" : "border-white/40"
        }`,
      })}
      {hint && !error && (
        <p id={`auth-${id}-hint`} className="mt-[6px] text-[12px] text-white/50">
          {hint}
        </p>
      )}
      {error && (
        <p id={`auth-${id}-error`} className="mt-[6px] text-[13px] text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
