
"use client";

import { useRouter } from "next/navigation";
import { useShop } from "@/components/shop/ShopProvider";
import { HeartIcon, PriceTag } from "@/components/shop/ui";
import { inStock } from "@/lib/pricing";
import { saveBuyNow } from "@/lib/buyNow";

const actionBase =
  "h-[40px] min-w-0 cursor-pointer whitespace-nowrap border font-sf-pro text-[12px] font-bold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-yellow sm:h-[42px] sm:text-[14px] sm:tracking-wider";

export default function ProductCardActions({
  product,
  selectedSize,
  onSizeChange,
}) {
  const router = useRouter();

  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useShop();

  const sizes = product.sizes || [];

  const current =
    sizes.find((item) => item.size === selectedSize) || sizes[0];

  if (!current) return null;

  const wishlisted = isWishlisted(product.slug);
  const name = `BarCraft ${product.name} Mixer`;
  const available = inStock(current);

  const item = {
    slug: product.slug,
    name,
    size: current.size,
    price: current.price,
    mrp: current.mrp,
    image: current.image || product.image,
  };

  // Same Buy Now functionality as ProductBuyBox
  const handleBuyNow = () => {
    const qty = 1;

    if (
      saveBuyNow({
        ...item,
        key: `buy-now:${product.slug}:${current.size}`,
        qty,
      })
    ) {
      router.push("/checkout?buy=now");
    } else {
      addToCart(item, qty, { open: false });
      router.push("/checkout");
    }
  };

  return (
    <div className="mt-[13px]">
      <PriceTag price={current.price} mrp={current.mrp} />

      <div className="sm:max-w-[320px]">
        <div className="mt-[10px] flex items-center gap-[8px]">
          {sizes.map((option) => {
            const selected = option.size === current.size;

            return (
              <button
                key={option.size}
                type="button"
                onClick={() => onSizeChange(option.size)}
                aria-pressed={selected}
                className={`h-[40px] min-w-0 flex-1 cursor-pointer border border-brand-yellow font-sf-pro text-[14px] font-semibold leading-none transition-colors sm:h-[42px] sm:text-[16px] ${
                  selected
                    ? "bg-brand-yellow text-black"
                    : "text-brand-yellow hover:bg-brand-yellow/10"
                }`}
              >
                {option.size}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => toggleWishlist(item)}
            aria-pressed={wishlisted}
            aria-label={
              wishlisted
                ? `Remove ${name} from wishlist`
                : `Add ${name} to wishlist`
            }
            className={`flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center border transition-colors sm:h-[42px] sm:w-[42px] ${
              wishlisted
                ? "border-brand-yellow text-brand-yellow"
                : "border-white/40 text-white hover:border-brand-yellow hover:text-brand-yellow"
            }`}
          >
            <HeartIcon filled={wishlisted} />
          </button>
        </div>

        <div className="mt-[8px] grid grid-cols-2 gap-[8px]">
          {available ? (
            <>
              <button
                type="button"
                disabled={!current.price}
                onClick={() => addToCart(item)}
                className={`${actionBase} border-white/60 text-white hover:border-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40`}
              >
                Add to cart
              </button>

              <button
                type="button"
                disabled={!current.price}
                onClick={handleBuyNow}
                className={`${actionBase} border-white bg-white text-black hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-40`}
              >
                Buy now
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled
              className={`${actionBase} col-span-2 cursor-not-allowed border-white/30 text-white/50`}
            >
              Out of stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
