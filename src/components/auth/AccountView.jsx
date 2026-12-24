"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useShop } from "@/components/shop/ShopProvider";

export default function AccountView() {
  const { ready, customer, logout } = useAuth();
  const { cartCount, wishlistCount, openCart } = useShop();
  const router = useRouter();
  // Set when they press "Sign out", so they go home rather than to the sign-in page
  const signingOut = useRef(false);

  // Signed out: send them to sign in, then back here
  useEffect(() => {
    if (ready && !customer && !signingOut.current) router.replace("/login?next=/account");
  }, [ready, customer, router]);

  if (!ready || !customer) return null;

  const since = customer.createdAt
    ? new Date(customer.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
    : null;

  return (
    <div className="mx-auto max-w-[900px] text-white">
      <h1 className="font-movault text-[48px] uppercase leading-none text-brand-yellow sm:text-[64px] lg:text-[80px]">
        My account
      </h1>
      <p className="mt-3 font-sf-pro text-[17px] text-white/70">Hi {customer.name.split(" ")[0] || "there"}, good to see you.</p>

      <div className="mt-8 grid grid-cols-1 gap-5 font-sf-pro md:grid-cols-2">
        <section className="border border-white/15 p-5">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-white/60">Your details</h2>
          <dl className="mt-4 space-y-3 text-[15px]">
            <div>
              <dt className="text-[12px] text-white/50">Name</dt>
              <dd className="font-semibold">{customer.name}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-white/50">Email</dt>
              <dd className="break-all font-semibold">{customer.email}</dd>
            </div>
            {customer.phone && (
              <div>
                <dt className="text-[12px] text-white/50">Mobile</dt>
                <dd className="font-semibold">{customer.phone}</dd>
              </div>
            )}
            {since && (
              <div>
                <dt className="text-[12px] text-white/50">Member since</dt>
                <dd className="font-semibold">{since}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="flex flex-col border border-white/15 p-5">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-white/60">Shopping</h2>
          <div className="mt-4 flex flex-col gap-3">
            <button
              type="button"
              onClick={openCart}
              className="flex h-[48px] cursor-pointer items-center justify-between border border-white/40 px-4 text-[15px] font-semibold transition hover:border-brand-yellow hover:text-brand-yellow"
            >
              Cart <span className="text-white/60">{cartCount} {cartCount === 1 ? "item" : "items"}</span>
            </button>
            <Link
              href="/account/orders"
              className="flex h-[48px] items-center justify-between border border-white/40 px-4 text-[15px] font-semibold transition hover:border-brand-yellow hover:text-brand-yellow"
            >
              My orders <span className="text-white/60">Track &amp; cancel</span>
            </Link>
            <Link
              href="/wishlist"
              className="flex h-[48px] items-center justify-between border border-white/40 px-4 text-[15px] font-semibold transition hover:border-brand-yellow hover:text-brand-yellow"
            >
              Wishlist <span className="text-white/60">{wishlistCount} saved</span>
            </Link>
            <Link
              href="/mixers"
              className="flex h-[48px] items-center justify-center bg-brand-yellow text-[14px] font-bold uppercase tracking-wider text-black transition hover:bg-white"
            >
              Shop mixers
            </Link>
          </div>
        </section>
      </div>

      <button
        type="button"
        onClick={() => {
          signingOut.current = true;
          logout();
          router.replace("/");
        }}
        className="mt-8 cursor-pointer border border-white/40 px-6 py-3 font-sf-pro text-[14px] font-semibold uppercase tracking-wider transition hover:border-red-300 hover:text-red-300"
      >
        Sign out
      </button>
    </div>
  );
}
