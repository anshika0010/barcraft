"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import MixerSearch from "@/components/MixerSearch";
import { NAV_ITEMS } from "@/lib/navigation";
import { useShop } from "@/components/shop/ShopProvider";
import { BagIcon, CountBadge, HeartIcon, UserIcon } from "@/components/shop/ui";
import { useAuth } from "@/components/auth/AuthProvider";

const navItems = NAV_ITEMS;

// solid: a plain black bar instead of the see-through one (used on /mocktail-mixers)
export default function Navbar({ solid = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const { cartCount, wishlistCount, openCart } = useShop();
  const { customer } = useAuth();
  const accountHref = customer ? "/account" : "/login";
  const onAccountPage = ["/account", "/login", "/register"].includes(pathname) || pathname.startsWith("/account/");

  return (
    <header className="fixed left-0 right-0 top-0 z-50">
      <nav className={`relative flex h-[64px] w-full items-center px-4 border-white/30
                    ${solid ? "bg-black" : "bg-white/[0.08] backdrop-blur-md"}
                    sm:px-6 md:h-[86px] lg:px-[28px]`}>
        {/* Navigation */}
        <div className="hidden items-center lg:flex lg:gap-10 xl:gap-14 2xl:gap-[76px]">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`
                font-sf-pro
                text-[15px]
                font-bold
                transition-colors
                duration-300
                
                ${
                  item.href === pathname
                    ? "text-[#FFD400]"
                    : "text-white hover:text-[#FFD400]"
                }
              `}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => {
            setMenuOpen((open) => !open);
            setSearchOpen(false);
          }}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="flex h-10 w-10 items-center justify-center text-white lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {menuOpen ? (
              <path d="M6 6L18 18M18 6L6 18" />
            ) : (
              <path d="M4 7H20M4 12H20M4 17H20" />
            )}
          </svg>
        </button>

        {/* Logo */}
        <Link
          href="/"
          aria-label="BarCraft"
          className="
            absolute
            left-1/2
            top-1/2
            -translate-x-1/2
            -translate-y-1/2
          "
        >
          <Image
            src="/nav/nav-logo.png"
            alt="BarCraft"
            width={100}
            height={90}
            priority
            className="h-auto w-[90px] object-contain md:w-[100px]"
          />
        </Link>

{/* Search */}
        <div className="ml-auto flex items-center">
          <MixerSearch className="hidden lg:block lg:w-[240px] xl:w-[320px] 2xl:w-[372px]" />

          {/* Mobile search toggle */}
          <button
            type="button"
            onClick={() => {
              setSearchOpen((open) => !open);
              setMenuOpen(false);
            }}
            aria-label={searchOpen ? "Close search" : "Search mixers"}
            aria-expanded={searchOpen}
            className="flex h-10 w-10 items-center justify-center text-white lg:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {searchOpen ? (
                <path d="M6 6L18 18M18 6L6 18" />
              ) : (
                <>
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20L16.5 16.5" />
                </>
              )}
            </svg>
          </button>

          {/* Account: sign in, or the account page once signed in (desktop; phones use the menu) */}
          <Link
            href={accountHref}
            aria-label={customer ? "My account" : "Sign in"}
            title={customer ? "My account" : "Sign in"}
            className={`ml-4 hidden h-10 w-10 items-center justify-center transition hover:text-brand-yellow lg:flex ${
              onAccountPage ? "text-brand-yellow" : "text-white"
            }`}
          >
            <UserIcon className="h-6 w-6" />
          </Link>

          {/* Wishlist */}
          <Link
            href="/wishlist"
            aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} items` : ""}`}
            className={`relative ml-1 flex h-10 w-10 items-center justify-center transition hover:text-brand-yellow ${
              pathname === "/wishlist" ? "text-brand-yellow" : "text-white"
            }`}
          >
            <HeartIcon className="h-6 w-6" />
            <CountBadge count={wishlistCount} />
          </Link>

          {/* Cart */}
          <button
            type="button"
            onClick={() => {
              openCart();
              setMenuOpen(false);
              setSearchOpen(false);
            }}
            aria-label={`Cart${cartCount ? `, ${cartCount} items` : ""}`}
            className="relative flex h-10 w-10 items-center justify-center text-white transition hover:text-brand-yellow"
          >
            <BagIcon className="h-6 w-6" />
            <CountBadge count={cartCount} />
          </button>
        </div>
      </nav>

      {/* Mobile search */}
      {searchOpen && (
        <div className="border-t border-white/10 bg-black/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:hidden">
          <MixerSearch autoFocus onNavigate={() => setSearchOpen(false)} />
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="flex flex-col border-t border-white/10 bg-black/90 px-4 py-2 backdrop-blur-md sm:px-6 lg:hidden"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={`
                py-3
                font-sf-pro
                text-[16px]
                font-bold
                ${item.href === pathname ? "text-[#FFD400]" : "text-white"}
              `}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={accountHref}
            onClick={() => setMenuOpen(false)}
            className={`flex items-center gap-2 border-t border-white/10 py-3 font-sf-pro text-[16px] font-bold ${
              onAccountPage ? "text-[#FFD400]" : "text-white"
            }`}
          >
            <UserIcon className="h-5 w-5" />
            {customer ? "My account" : "Sign in / Register"}
          </Link>
        </div>
      )}
      
    </header>
  );
}