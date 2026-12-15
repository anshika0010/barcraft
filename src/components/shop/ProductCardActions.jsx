"use client";

import { useShop } from "@/components/shop/ShopProvider";
import { HeartIcon, PriceTag } from "@/components/shop/ui";
import { isComingSoon } from "@/lib/pricing";

// Price, size buttons, "Add to cart" and wishlist heart under a product card.
// `product` is a product card from the API (slug, name, image, sizes[]).
export default function ProductCardActions({ product, selectedSize, onSizeChange }) {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const sizes = product.sizes || [];
  const current = sizes.find((item) => item.size === selectedSize) || sizes[0];
  const wishlisted = isWishlisted(product.slug);
  const name = `BarCraft ${product.name} Mixer`;

  if (!current) return null;
  const comingSoon = isComingSoon(current.size);

  return (
    <div className="mt-[13px]">
      <PriceTag price={current.price} mrp={current.mrp} />

      <div className="mt-[10px] flex gap-[6px] sm:gap-[7px]">
        {sizes.map((item) => (
          <button
            key={item.size}
            type="button"
            onClick={() => onSizeChange(item.size)}
            aria-pressed={item.size === current.size}
            className={`h-[32px] min-w-0 flex-1 cursor-pointer font-sf-pro text-[14px] font-semibold leading-none sm:h-[35px] sm:w-[113px] sm:flex-none sm:text-[17px] ${
              item.size === current.size
                ? "bg-brand-yellow text-black"
                : "border border-brand-yellow bg-transparent text-brand-yellow"
            }`}
          >
            {item.size}
          </button>
        ))}
      </div>

      <div className="mt-[10px] flex gap-[6px] sm:gap-[7px]">
        <button
          type="button"
          disabled={!current.price || comingSoon}
          onClick={() =>
            addToCart({
              slug: product.slug,
              name,
              size: current.size,
              price: current.price,
              mrp: current.mrp,
              image: current.image || product.image,
            })
          }
          className="h-[38px] min-w-0 flex-1 cursor-pointer border border-white bg-white font-sf-pro text-[12px] font-bold uppercase tracking-normal text-black sm:h-[42px] sm:text-[14px] sm:tracking-wider transition hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:max-w-[233px]"
        >
          {comingSoon ? "Coming soon" : "Add to cart"}
        </button>

        <button
          type="button"
          onClick={() =>
            toggleWishlist({
              slug: product.slug,
              name,
              size: current.size,
              price: current.price,
              mrp: current.mrp,
              image: current.image || product.image,
            })
          }
          aria-pressed={wishlisted}
          aria-label={wishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
          className={`flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center border transition sm:h-[42px] sm:w-[42px] ${
            wishlisted
              ? "border-brand-yellow text-brand-yellow"
              : "border-white/40 text-white hover:border-brand-yellow hover:text-brand-yellow"
          }`}
        >
          <HeartIcon filled={wishlisted} />
        </button>
      </div>
    </div>
  );
}
