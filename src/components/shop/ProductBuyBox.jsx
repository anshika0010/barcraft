"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useShop } from "@/components/shop/ShopProvider";
import { HeartIcon, QuantityStepper } from "@/components/shop/ui";
import { FREE_SHIPPING_FROM, formatPrice, isComingSoon } from "@/lib/pricing";
import { saveBuyNow } from "@/lib/buyNow";

// Quantity, "Add to cart", "Buy now" and wishlist on the product page.
// `option` is the selected size: { size, price, mrp, image }
export default function ProductBuyBox({ slug, name, option, fallbackImage }) {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const wishlisted = isWishlisted(slug);

  if (!option?.price) {
    return (
      <p className="mt-[22px] font-sf-pro text-[15px] font-semibold text-white/80">
        Price coming soon.
      </p>
    );
  }

  // Not on sale yet (e.g. 50ml): no quantity, cart or Buy now
  if (isComingSoon(option.size)) {
    return (
      <div className="mt-[22px] w-full max-w-[605px] font-sf-pro">
        <button
          type="button"
          disabled
          className="h-[50px] w-full cursor-not-allowed border border-white/40 bg-white/10 text-[15px] font-bold uppercase tracking-wider text-white/80"
        >
          {option.size} coming soon
        </button>
        <p className="mt-[10px] text-[13px] text-white/75">
          The {option.size} bottle isn&apos;t on sale yet. Pick another size to order now.
        </p>
      </div>
    );
  }

  const item = {
    slug,
    name,
    size: option.size,
    price: option.price,
    mrp: option.mrp,
    image: option.image || fallbackImage,
  };

  // Same width as the size selector and product details above and below it
  return (
    <div className="mt-[22px] w-full max-w-[605px] font-sf-pro">
      <div className="flex items-stretch gap-[10px]">
        <QuantityStepper value={qty} onChange={setQty} className="h-[50px] bg-black/30" />

        <button
          type="button"
          onClick={() => addToCart(item, qty)}
          className="h-[50px] flex-1 cursor-pointer border border-white bg-white text-[15px] font-bold uppercase tracking-wider text-black transition hover:bg-transparent hover:text-white"
        >
          Add to cart
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(item)}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`flex h-[50px] w-[50px] shrink-0 cursor-pointer items-center justify-center border bg-black/30 transition ${
            wishlisted
              ? "border-brand-yellow text-brand-yellow"
              : "border-white/60 text-white hover:border-brand-yellow hover:text-brand-yellow"
          }`}
        >
          <HeartIcon filled={wishlisted} className="h-6 w-6" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          // Check out just this product; the cart is left as it is. If the
          // browser blocks storage, fall back to adding it to the cart.
          if (saveBuyNow({ ...item, key: `buy-now:${slug}:${option.size}`, qty })) {
            router.push("/checkout?buy=now");
          } else {
            addToCart(item, qty, { open: false });
            router.push("/checkout");
          }
        }}
        className="mt-[10px] h-[50px] w-full cursor-pointer bg-brand-yellow text-[15px] font-bold uppercase tracking-wider text-black transition hover:bg-white"
      >
        Buy now · {formatPrice(option.price * qty)}
      </button>

      <p className="mt-[10px] text-[13px] text-white/75">
        Free delivery on orders over {formatPrice(FREE_SHIPPING_FROM)}.
      </p>
    </div>
  );
}
