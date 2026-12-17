"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import Link from 'next/link' ;
import BlinkitButton from "@/components/shop/BlinkitButton";
import ComingSoonOverlay from "@/components/shop/ComingSoonOverlay";
import ProductCardActions from "@/components/shop/ProductCardActions";


// `products` are the live mixers from the product API
export default function MixersSection({ products = [] }) {
  // Mixers you can also buy on Blinkit come first (sort keeps the rest in order)
  const sorted = [...products].sort((a, b) => Number(Boolean(b.blinkit)) - Number(Boolean(a.blinkit)));

  return (
    <section className="w-full bg-black px-4 py-[40px] sm:px-6 md:py-[80px] lg:px-[28px] lg:py-[100px]">
      {/* Section heading */}

      <h2
        className="
          font-movault
          text-[40px]
          font-normal
          sm:text-[52px]
          lg:text-[70px]
          uppercase
          leading-none
          text-brand-yellow
        "
      >
        BarCraft Mixers
      </h2>

      {/* Products */}

      <div
        className="
          mt-8
          grid
          grid-cols-2
          gap-x-[6px]
          gap-y-10
          sm:grid-cols-2
          lg:mt-[55px]
          lg:grid-cols-3
        "
      >
        {sorted.map((product) => (
          <MixerCard
            key={product.slug}
            flavor={{ ...product, href: `/mixers/${product.slug}` }}
          />
        ))}
      </div>
    </section>
  );
}

function MixerCard({ flavor, index }) {
  const [selectedSize, setSelectedSize] = useState("550ml");

  const selectedImage =
    selectedSize === "50ml" && flavor.image60 ? flavor.image60 : flavor.image;

  const selectedHoverImage =
    selectedSize === "50ml" ? flavor.hoverImage60 : flavor.hoverImage;

  return (
    // On desktop the card is as wide as its square photo (80% of the column),
    // so the name, buttons and sizes never stick out past the image
    <article className="relative min-w-0 lg:mx-auto lg:w-4/5">
      {/* Phones: Blinkit button on the photo's top-right corner (larger screens show it by the name) */}
      <BlinkitButton href={flavor.blinkit} className="absolute right-2 top-2 z-30 shadow-md sm:hidden" />
      <Link href={`${flavor.href}`}>
      {/* Card keeps its shape; the photo shrinks to fit inside it so the whole bottle shows */}
      <div className="group relative aspect-square w-full overflow-hidden">
        <AnimatePresence mode="sync">
          {selectedImage ? (
            selectedHoverImage ? (
              <motion.div
                key={`${selectedSize}-hover`}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 0.45, ease: "easeInOut" },
                  scale: { duration: 0.6, ease: "easeOut" },
                }}
              >
                <Image
                  src={selectedImage}
                  alt={`BarCraft ${flavor.name} Mixer`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-contain"
                />

                <Image
                  src={selectedHoverImage}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  // Fills the card even when the photo isn't square (e.g. Appletini's);
                  // kept to the top so the "Just 25ml" badge stays in view
                  className="object-cover object-top opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
              </motion.div>
            ) : (
              <motion.div
                key={selectedSize}
                className="absolute inset-0"
                initial={{
                  opacity: 0,
                  scale: 1.04,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.98,
                }}
                transition={{
                  duration: 0.5,
                  ease: "easeInOut",
                }}
              >
                <Image
                  src={selectedImage}
                  alt={`BarCraft ${flavor.name} Mixer`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-contain"
                />
              </motion.div>
            )
          ) : (
            // No photo uploaded yet: show the mixer's colour instead
            <div
              className="absolute inset-0"
              style={{ backgroundColor: flavor.accent }}
            />
          )}
        </AnimatePresence>
        {/* 50ml isn't on sale yet */}
        {selectedSize === "50ml" && <ComingSoonOverlay />}
      </div>
    </Link>
      <div className="mt-3 sm:mt-4 lg:mt-5">
        {/* Name on the left, Blinkit button (if sold there) on the right.
            Where the card is narrow (phones, and 1024-1279px) the button
            drops under the name so the name isn't cut short. */}
        <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:justify-between sm:gap-2 lg:flex-col lg:gap-1.5 xl:flex-row xl:gap-2">
          <h3 className="line-clamp-2 min-h-[34px] w-full min-w-0 flex-1 font-sf-pro text-[14px] font-semibold leading-[17px] text-white sm:line-clamp-1 sm:min-h-0 sm:text-[16px] sm:leading-[19px]">
            BarCraft {flavor.name} Mixer
          </h3>
          <BlinkitButton href={flavor.blinkit} className="max-sm:hidden" />
        </div>

        <p className="mt-[6px] line-clamp-2 min-h-[32px] max-w-[430px] font-sf-pro text-[12px] font-normal leading-[16px] text-white/60 sm:min-h-[36px] sm:text-[14px] sm:leading-[18px]">
          {flavor.description}
        </p>

        <ProductCardActions
          product={flavor}
          selectedSize={selectedSize}
          onSizeChange={setSelectedSize}
        />
      </div>
    </article>
  );
}
