"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/components/shop/ShopProvider";
import { HeartIcon } from "@/components/shop/ui";
import { ActiveVibe, BUTTON, Chip, SectionHeading, Sticker, Wave } from "@/components/mocktails/bits";
import { PROFILES_BY_MIXER, styleFor } from "@/lib/mocktails";
import { formatPrice } from "@/lib/pricing";

const FLAVOR_TAGS = {
  "jamun-mojito": "Berry • Minty",
  "lemon-jeera-mojito": "Tangy • Desi",
  "spicy-mango": "Sweet heat",
  cosmopolitan: "Cranberry • Citrus",
  "pina-colada": "Tropical • Creamy",
  appletini: "Green apple",
  mojito: "Lime • Mint",
  screwdriver: "Sunny orange",
  "sex-on-the-beach": "Peach • Orange",
};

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

  return (
    <li
      onMouseEnter={onPreview}
      onFocus={onPreview}
      onClickCapture={onSelect}
      className={`flex min-w-0 flex-col rounded-[24px] border-[3px] border-[#1E1E24] bg-white p-2.5 transition-[rotate,translate,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[8px_8px_0_#1E1E24] sm:p-4 ${tilt} ${
        active ? "shadow-[6px_6px_0_#1E1E24]" : "shadow-[3px_3px_0_#1E1E24]"
      }`}
      style={active ? { outline: `4px solid ${style.accent}`, outlineOffset: "3px" } : undefined}
    >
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
            className="object-cover transition-transform duration-500 hover:scale-105"
          />
        )}
        <span
          className="absolute left-2 top-2 -rotate-3 rounded-full border-2 border-[#1E1E24] px-2 py-0.5 font-sf-pro text-[12px] font-bold uppercase tracking-wider sm:text-[13px]"
          style={{ backgroundColor: style.accent, color: style.onAccent }}
        >
          {FLAVOR_TAGS[mixer.slug] || "Zero-proof ready"}
        </span>
      </Link>

      <div className="flex flex-1 flex-col pt-3">
        <Link href={`/mixers/${mixer.slug}`} className="font-movault text-[32px] uppercase leading-[0.9] hover:underline sm:text-[44px] lg:text-[48px]">
          {mixer.name}
        </Link>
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

        <div className="mt-auto flex gap-1.5 pt-3 sm:gap-2">
          <button
            type="button"
            disabled={!size?.price}
            onClick={() => addToCart(item)}
            className={`${BUTTON} min-w-0 flex-1 whitespace-nowrap px-1 py-2 text-[13px]! tracking-normal! sm:px-4 sm:text-[16px]! sm:tracking-wide!`}
            style={{ backgroundColor: style.accent, color: style.onAccent }}
          >
            Add to cart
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
    </li>
  );
}
