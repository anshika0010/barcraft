"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useShop } from "@/components/shop/ShopProvider";

const CARD = "rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.01] shadow-[0_20px_50px_rgba(0,0,0,0.35)]";
const TILE = `${CARD} flex w-full cursor-pointer items-center gap-4 p-4 text-left transition hover:border-brand-yellow/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-yellow`;

function TileContent({ icon, title, note }) {
  return (
    <>
      <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-yellow/15 text-[20px]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-bold">{title}</span>
        <span className="block text-[13px] text-white/55">{note}</span>
      </span>
      <span aria-hidden="true" className="text-[22px] text-brand-yellow">›</span>
    </>
  );
}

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

  const details = [
    ["Email", customer.email],
    ["Mobile", customer.phone],
    ["Member since", since],
  ].filter(([, value]) => value);

  return (
    <div className="mx-auto max-w-[900px] px-4 pb-16 font-sf-pro text-white">
      <h1 className="font-movault text-[48px] uppercase leading-none text-brand-yellow sm:text-[64px] lg:text-[80px]">
        My account
      </h1>
      <p className="mt-3 text-[17px] text-white/70">
        Hi {customer.name.split(" ")[0] || "there"}, good to see you.
      </p>

      <div className="mt-8 grid grid-cols-1 items-start gap-5 md:grid-cols-[320px_minmax(0,1fr)]">
        <section className={`${CARD} p-5`}>
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-yellow text-[22px] font-bold uppercase text-black">
              {customer.name.trim().charAt(0) || "B"}
            </span>
            <h2 className="min-w-0 break-words text-[18px] font-bold">{customer.name}</h2>
          </div>
          <dl className="mt-5 divide-y divide-white/10 border-t border-white/10">
            {details.map(([label, value]) => (
              <div key={label} className="py-3">
                <dt className="text-[12px] text-white/50">{label}</dt>
                <dd className="break-all text-[15px] font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={() => {
              signingOut.current = true;
              logout();
              router.replace("/");
            }}
            className="mt-2 w-full cursor-pointer rounded-full border border-white/25 py-3 text-[13px] font-semibold uppercase tracking-wider transition hover:border-red-300 hover:text-red-300"
          >
            Sign out
          </button>
        </section>

        <div className="space-y-3">
          <Link href="/account/orders" className={TILE}>
            <TileContent icon="📦" title="My orders" note="Track and cancel" />
          </Link>
          <button type="button" onClick={openCart} className={TILE}>
            <TileContent icon="🛒" title="Cart" note={`${cartCount} ${cartCount === 1 ? "item" : "items"}`} />
          </button>
          <Link href="/wishlist" className={TILE}>
            <TileContent icon="❤️" title="Wishlist" note={`${wishlistCount} saved`} />
          </Link>
          <Link
            href="/mixers"
            className="flex h-[52px] items-center justify-center rounded-full bg-brand-yellow text-[14px] font-bold uppercase tracking-wider text-black transition hover:bg-white"
          >
            Shop mixers
          </Link>
        </div>
      </div>
    </div>
  );
}