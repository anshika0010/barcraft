"use client";

import Image from "next/image";
import Link from "next/link";
import { useShop } from "@/components/shop/ShopProvider";
import { HeartIcon, PriceTag } from "@/components/shop/ui";
import { isComingSoon } from "@/lib/pricing";

export default function WishlistView() {
  const { hydrated, wishlist, toggleWishlist, addToCart } = useShop();

  return (
    <div className="mx-auto max-w-[1380px] text-white">
      <h1 className="font-movault text-[48px] uppercase leading-none text-brand-yellow sm:text-[64px] lg:text-[80px]">
        Wishlist
      </h1>

      {/* Saved items load in the browser; avoid flashing "empty" first */}
      {!hydrated ? null : wishlist.length === 0 ? (
        <div className="mt-10 flex flex-col items-start gap-4 font-sf-pro">
          <p className="text-[17px] text-white/70">
            Nothing saved yet. Tap the <HeartIcon className="inline h-4 w-4 align-[-2px]" /> on any
            mixer to keep it here.
          </p>
          <Link
            href="/mixers"
            className="border border-brand-yellow bg-brand-yellow px-6 py-3 text-[14px] font-semibold uppercase tracking-wider text-black transition hover:bg-transparent hover:text-brand-yellow"
          >
            Shop mixers
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-3 font-sf-pro text-[15px] text-white/60">
            {wishlist.length} {wishlist.length === 1 ? "mixer" : "mixers"} saved
          </p>

          <ul className="mt-8 grid grid-cols-2 gap-x-[6px] gap-y-10 lg:grid-cols-4">
            {wishlist.map((item) => (
              <li key={item.slug} className="min-w-0 font-sf-pro">
                <Link
                  href={`/mixers/${item.slug}`}
                  className="relative block aspect-square w-full overflow-hidden bg-white/5"
                >
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-contain transition-transform duration-500 hover:scale-[1.03]"
                    />
                  )}
                </Link>

                <Link
                  href={`/mixers/${item.slug}`}
                  className="mt-3 block text-[14px] font-semibold hover:text-brand-yellow sm:mt-4 sm:text-[16px]"
                >
                  {item.name}
                </Link>
                {item.size && <p className="text-[13px] text-white/60">{item.size}</p>}
                <PriceTag price={item.price} mrp={item.mrp} className="mt-2" />

                <div className="mt-3 flex gap-[7px]">
                  <button
                    type="button"
                    disabled={!item.price || !item.size || isComingSoon(item.size)}
                    onClick={() => {
                      addToCart(item);
                      toggleWishlist(item);
                    }}
                    className="h-[38px] min-w-0 flex-1 cursor-pointer border border-white bg-white text-[12px] font-bold uppercase tracking-normal text-black sm:h-[42px] sm:text-[14px] sm:tracking-wider transition hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isComingSoon(item.size) ? "Coming soon" : "Move to cart"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(item)}
                    aria-label={`Remove ${item.name} from wishlist`}
                    className="flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center border border-brand-yellow sm:h-[42px] sm:w-[42px] text-brand-yellow transition hover:bg-brand-yellow hover:text-black"
                  >
                    <HeartIcon filled />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
