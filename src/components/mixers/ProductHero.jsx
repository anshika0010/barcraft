"use client";

import Link from "next/link";
// State resets per product because the page renders this with key={slug}
import { useState } from "react";
import ProductGallery from "@/components/mixers/ProductGallery";
import ProductBuyBox from "@/components/shop/ProductBuyBox";
import { PriceTag } from "@/components/shop/ui";
import { formatPrice } from "@/lib/pricing";

const MAX_IMAGES = 5;

// Gallery for the selected size: its bottle photo first, then the serve shot,
// the other size, the lifestyle banner and the label artwork
function galleryImages(product, option, sizes) {
  const name = product.name;

  // Mixers with our own photo set ("public/product images"): only those photos,
  // whichever bottle size is selected
  if (product.photos?.length) {
    const labels = ["bottle", "styled photo", "served in a glass", "how to mix"];
    return product.photos.map((src, index) => ({ src, alt: `${name} ${labels[index] || "photo"}` }));
  }

  const candidates = [
    option?.image && { src: option.image, alt: `${name} ${option.size} bottle` },
    product.glassImage && { src: product.glassImage, alt: `${name} served in a glass` },
    ...sizes
      .filter((item) => item !== option && item.image)
      .map((item) => ({ src: item.image, alt: `${name} ${item.size} bottle` })),
    option?.banner && { src: option.banner, alt: `${name} lifestyle photo` },
    option?.label && { src: option.label, alt: `${name} label with ingredients` },
  ].filter(Boolean);

  // The admin's feature image is usually the 550ml photo under another URL,
  // so it's only a backup when there are too few images
  if (candidates.length < 3 && product.image?.src) {
    candidates.push({ src: product.image.src, alt: product.image.alt || name });
  }

  const seen = new Set();
  return candidates
    .filter((image) => !seen.has(image.src) && seen.add(image.src))
    .slice(0, MAX_IMAGES);
}

export default function ProductHero({ data }) {
  const product = data?.product;
  const accent = product?.accent;
  const accent2 = product?.accent2;

  const details = Object.entries(product?.facts || {}).map(([title, content]) => ({
    title: title.toUpperCase(),
    content,
  }));

  const bottleSizes = product?.sizes || [];
  const [selectedSize, setSelectedSize] = useState(
    () => (bottleSizes.find((item) => item.selected) || bottleSizes[0])?.size || ""
  );
  const selectedOption =
    bottleSizes.find((item) => item.size === selectedSize) || bottleSizes[0];

  // Open FLAVOUR by default
  const [openItems, setOpenItems] = useState(() =>
    details.map((item) => item.title === "FLAVOUR")
  );
  const toggleItem = (index) =>
    setOpenItems((current) => current.map((open, i) => (i === index ? !open : open)));

  if (!product) return null;

  const images = galleryImages(product, selectedOption, bottleSizes);

  return (
    <section className="bg-black px-4 pb-16 pt-[88px] text-white sm:px-6 md:pt-[112px] lg:px-[28px] lg:pb-24">
      <div className="mx-auto max-w-[1380px]">
        {/* BREADCRUMB */}
        <nav aria-label="Breadcrumb" className="mb-5 font-sf-pro text-[13px] text-white/60">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/mixers" className="hover:text-white">Mixers</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-white">{product.drink || product.name}</li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
          {/* =================================================
              LEFT: IMAGES (stays in view while the details scroll)
          ================================================= */}
          <div className="lg:sticky lg:top-[110px] lg:self-start">
            {/* key: a new size starts the gallery on that size's bottle */}
            <ProductGallery key={selectedSize} images={images} />
          </div>

          {/* =================================================
              RIGHT: DETAILS
          ================================================= */}
          <div className="min-w-0">
            {product.badge && (
              <div style={{ background: accent }} className="mb-[16px] inline-flex items-center px-[12px] py-[6px]">
                <span
                  style={{ color: accent2 }}
                  className="font-movault text-[18px] uppercase leading-none tracking-wide md:text-[22px]"
                >
                  {product.badge}
                </span>
              </div>
            )}

            <h1 className="font-movault text-[44px] uppercase leading-[0.86] tracking-wide text-white sm:text-[56px] xl:text-[68px]">
              {product.name}
            </h1>

            {product.tagline && (
              <p className="mt-[10px] font-sf-pro text-[15px] font-semibold uppercase tracking-wider" style={{ color: accent }}>
                {product.tagline}
              </p>
            )}

            {/* PRICE (for the selected bottle size) */}
            {selectedOption?.price && (
              <div className="mt-[18px]">
                <PriceTag price={selectedOption.price} mrp={selectedOption.mrp} size="lg" />
                <p className="mt-[4px] font-sf-pro text-[12px] text-white/60">Inclusive of all taxes</p>
              </div>
            )}

            <p className="mt-[18px] max-w-[605px] font-sf-pro text-[16px] font-medium leading-[1.4] text-white/85 md:text-[17px]">
              {product.description}
            </p>

            {/* BOTTLE SIZE */}
            {bottleSizes.length > 0 && (
              <div className="mt-[24px] w-full max-w-[605px]">
                <div className="mb-[10px] font-sf-pro text-[13px] font-bold uppercase text-[#FFAB98]">
                  Bottle size
                </div>
                {/* One column per size, spanning the same width as the buy buttons and details below */}
                <div
                  className="grid gap-[10px]"
                  style={{ gridTemplateColumns: `repeat(${Math.min(bottleSizes.length, 3)}, minmax(0, 1fr))` }}
                >
                  {bottleSizes.map((item) => {
                    const selected = selectedOption?.size === item.size;
                    // One serve is 25ml: 550ml → 22 servings, 50ml → 2
                    const servings = Math.floor(parseInt(item.size, 10) / 25);

                    return (
                      <button
                        key={item.size}
                        type="button"
                        onClick={() => setSelectedSize(item.size)}
                        aria-pressed={selected}
                        className={`flex flex-col items-start border border-[#FFAB98] px-[14px] py-[9px] text-left font-sf-pro transition ${
                          selected ? "bg-[#FFAB98] text-black" : "text-white hover:bg-white/5"
                        }`}
                      >
                        <span className="text-[14px] font-bold uppercase">{item.size}</span>
                        {servings > 0 && (
                          <span className={`text-[12px] font-semibold ${selected ? "text-black/70" : "text-white/60"}`}>
                            {servings} {servings === 1 ? "serving" : "servings"}
                          </span>
                        )}
                        {item.price && (
                          <span className="mt-[2px] text-[13px] font-semibold">{formatPrice(item.price)}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* BUY */}
            <ProductBuyBox
              key={selectedSize}
              slug={data.slug}
              name={product.name}
              option={selectedOption}
              fallbackImage={product.image?.src}
            />

            {/* DETAILS */}
            {details.length > 0 && (
              <div className="mt-[32px] w-full max-w-[605px] border border-[#FFAB98]/80">
                {details.map((item, index) => {
                  const isOpen = openItems[index];

                  return (
                    <div key={item.title} className="border-b border-[#FFAB98]/80 last:border-b-0">
                      <button
                        type="button"
                        onClick={() => toggleItem(index)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between px-[13px] py-[10px] text-left"
                      >
                        <span className="font-movault text-[26px] uppercase leading-none tracking-wide text-white max-[640px]:text-[22px]">
                          {item.title}
                        </span>
                        <span className="font-sf-pro text-[28px] font-light leading-none text-white" aria-hidden="true">
                          {isOpen ? "×" : "+"}
                        </span>
                      </button>

                      <div
                        className={`grid transition-all duration-300 ease-in-out ${
                          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="border-t border-[#FFAB98]/80 px-[13px] py-[12px]">
                            <p className="font-sf-pro text-[15px] font-medium leading-[1.3] text-white">
                              {item.content}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
