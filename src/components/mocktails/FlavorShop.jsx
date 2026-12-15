"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/components/shop/ShopProvider";
import { HeartIcon } from "@/components/shop/ui";
import BlinkitButton from "@/components/shop/BlinkitButton";
import ComingSoonOverlay from "@/components/shop/ComingSoonOverlay";
import { ActiveVibe, BUTTON, Chip, SectionHeading, Sticker, Wave } from "@/components/mocktails/bits";
import { PROFILES_BY_MIXER, styleFor } from "@/lib/mocktails";
import { formatPrice, isComingSoon } from "@/lib/pricing";

export default function FlavorShop({ mixers }) {
  // Selected by click/tap; hovering previews another flavour's colours on desktop
  const [selected, setSelected] = useState(mixers[0]?.slug);
  const [preview, setPreview] = useState(null);
  const activeSlug = preview || selected;
  const active = mixers.find((item) => item.slug === activeSlug) || mixers[0];
  const style = styleFor(active?.slug);

  if (!active) return null;

  return (
    <section
      id="shop"
      className="relative text-[#1E1E24] transition-colors duration-500 ease-in-out"
      style={{ backgroundColor: style.tint }}
    >
      <Wave color="#FFFFFF" flip />
      <ActiveVibe label={active.name} color={style.accent} onColor={style.onAccent} />

      <div className="relative mx-auto max-w-[1380px] px-4 pb-12 pt-12 sm:px-6 lg:px-[28px] lg:pb-16">
        <div className="relative">
          <SectionHeading
            kicker="The mixer shop"
            title="Pick your flavour drop."
            sub="Pocket-sized flavour bombs. Grab your favourites and stock the stash."
          />
          <Sticker color="#00C853" tilt="6deg" className="-top-2 right-0 hidden sm:inline-block lg:right-[20%]" delay="0.3s">
            50ml try size
          </Sticker>
        </div>

        <ul
          className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3"
          onMouseLeave={() => setPreview(null)}
        >
          {mixers.map((mixer, index) => (
            <ShopCard
              key={mixer.slug}
              mixer={mixer}
              active={mixer.slug === selected}
              tilt={index % 2 === 0 ? "hover:-rotate-[1.5deg]" : "hover:rotate-[1.5deg]"}
              onSelect={() => setSelected(mixer.slug)}
              onPreview={() => setPreview(mixer.slug)}
            />
          ))}
        </ul>
      </div>
      <Wave color="#FFFFFF" position="bottom" />
    </section>
  );
}

function ShopCard({ mixer, active, tilt, onSelect, onPreview }) {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const style = styleFor(mixer.slug);
  const [sizeName, setSizeName] = useState("550ml");
  const size = mixer.sizes.find((item) => item.size === sizeName) || mixer.sizes[0];
  const name = `BarCraft ${mixer.name} Mixer`;
  const wishlisted = isWishlisted(mixer.slug);
  const item = size && {
    slug: mixer.slug,
    name,
    size: size.size,
    price: size.price,
    mrp: size.mrp,
    image: size.image || mixer.image,
  };
  const profiles = PROFILES_BY_MIXER[mixer.slug] || [];
  const comingSoon = isComingSoon(size?.size);

  return (
    <li
      onMouseEnter={onPreview}
      onFocus={onPreview}
      onClickCapture={onSelect}
      className={`relative flex min-w-0 flex-col rounded-[24px] border-[3px] border-[#1E1E24] bg-white p-2.5 transition-[rotate,translate,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[8px_8px_0_#1E1E24] sm:p-4 ${tilt} ${
        active ? "shadow-[6px_6px_0_#1E1E24]" : "shadow-[3px_3px_0_#1E1E24]"
      }`}
      style={active ? { outline: `4px solid ${style.accent}`, outlineOffset: "3px" } : undefined}
    >
      {/* Phones: Blinkit button on the photo's top-right corner (larger screens show it by the name) */}
      <BlinkitButton
        href={mixer.blinkit}
        className="absolute right-4 top-4 z-30 border-2 border-[#1E1E24] text-[#1E1E24] sm:hidden"
      />
      <Link
        href={`/mixers/${mixer.slug}`}
        className="relative block aspect-square overflow-hidden rounded-[18px] border-[3px] border-[#1E1E24]"
        style={{ backgroundColor: style.tint }}
      >
        {(size?.image || mixer.image) && (
          <Image
            src={size?.image || mixer.image}
            alt={name}
            fill
            sizes="(max-width: 1024px) 50vw, 33vw"
            className="object-contain transition-transform duration-500 hover:scale-105"
          />
        )}
        {/* 50ml isn't on sale yet */}
        {size?.size === "50ml" && <ComingSoonOverlay />}
      </Link>

      <div className="flex flex-1 flex-col pt-3">
        {/* Name on the left, Blinkit button (if sold there) on the right.
            Where the card is narrow (phones, and 3 columns at 1024-1279px)
            the button drops under the name so the name doesn't get squeezed. */}
        <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:justify-between sm:gap-2 lg:flex-col lg:gap-1.5 xl:flex-row xl:gap-2">
          <Link href={`/mixers/${mixer.slug}`} className="min-w-0 break-words font-movault text-[26px] uppercase leading-[0.9] tracking-normal sm:tracking-[0.06em] hover:underline min-[400px]:text-[30px] sm:text-[44px] lg:text-[48px]">
            {mixer.name}
          </Link>
          <BlinkitButton href={mixer.blinkit} className="border-2 border-[#1E1E24] text-[#1E1E24] max-sm:hidden sm:mt-0.5 lg:mt-0 xl:mt-0.5" />
        </div>
        {profiles.length > 0 && (
          <div className="mt-2 hidden flex-wrap gap-1 sm:flex">
            {profiles.map((profile) => (
              <Chip key={profile} color="#FFFFFF">{profile}</Chip>
            ))}
          </div>
        )}

        <p className="mt-2 font-sf-pro text-[20px] font-bold sm:text-[22px]">
          {size?.price ? formatPrice(size.price) : "Price soon"}
          {size?.mrp && (
            <span className="ml-2 text-[15px] font-medium text-[#1E1E24]/50 line-through">{formatPrice(size.mrp)}</span>
          )}
        </p>

        <div role="group" aria-label="Bottle size" className="mt-2 flex gap-1.5">
          {mixer.sizes.map((option) => (
            <button
              key={option.size}
              type="button"
              onClick={() => setSizeName(option.size)}
              aria-pressed={option.size === size?.size}
              className={`min-w-0 flex-1 cursor-pointer rounded-full border-2 border-[#1E1E24] py-1 font-sf-pro text-[14px] font-bold transition-[scale] active:scale-95 sm:text-[15px] ${
                option.size === size?.size ? "bg-[#1E1E24] text-white" : "bg-white"
              }`}
            >
              {option.size}
            </button>
          ))}
        </div>

        <div className="mt-auto pt-3">
        <div className="flex gap-1.5 sm:gap-2">
          <button
            type="button"
            disabled={!size?.price || comingSoon}
            onClick={() => addToCart(item)}
            className={`${BUTTON} min-w-0 flex-1 whitespace-nowrap px-1 py-2 text-[12px]! tracking-normal! min-[400px]:text-[13px]! sm:px-4 sm:text-[16px]! sm:tracking-wide!`}
            style={{ backgroundColor: style.accent, color: style.onAccent }}
          >
            {comingSoon ? (
              "Coming soon"
            ) : (
              <>
                {/* Very small phones only have room for "Add" */}
                <span className="max-[379px]:hidden">Add to cart</span>
                <span className="min-[380px]:hidden">Add</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(item)}
            aria-pressed={wishlisted}
            aria-label={wishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
            className={`flex h-[40px] w-[40px] shrink-0 sm:h-[44px] sm:w-[44px] cursor-pointer items-center justify-center rounded-full border-[3px] border-[#1E1E24] transition-[scale] active:scale-90 ${
              wishlisted ? "bg-[#FF3B6B] text-white" : "bg-white"
            }`}
          >
            <HeartIcon filled={wishlisted} />
          </button>
        </div>

        </div>
      </div>
    </li>
  );
}
