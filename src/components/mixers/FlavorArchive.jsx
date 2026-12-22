"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import BlinkitButton from "@/components/shop/BlinkitButton";
import ComingSoonOverlay from "@/components/shop/ComingSoonOverlay";
import ProductCardActions from "@/components/shop/ProductCardActions";
import { mergeCatalog } from "@/lib/catalog";
const POUR_STEPS = [
  { title: "Choose your base", image: "/home/how-to-mix/steps/2.png" },
  { title: "Pour the mixer", image: "/home/how-to-mix/steps/3.png" },
  { title: "Bypass the bartender", image: "/home/how-to-mix/steps/4.png" },
];
// `products` are the live mixers from the product API; only those link to a page
export default function FlavorArchive({ products = [] }) {
  const collections = mergeCatalog(products);

  return (
    <>
      <ArchiveHero collections={collections} />
      {collections.map((collection, index) => (
        <CollectionSection
          key={collection.id}
          collection={collection}
          number={index + 1}
        />
      ))}
      <PourSteps />
    </>
  );
}

/* =========================================================
   HERO
========================================================= */

function ArchiveHero({ collections }) {
  return (
    // Phones: 55% of the screen height; tablets and desktop: full screen as before
    <section className="relative min-h-[85svh] w-full overflow-hidden bg-black md:min-h-[100svh]">
      <Image
        src="/mixers/mixers.webp"
        alt="BarCraft cocktails on the bar"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
      <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-black to-transparent" />

      <div
        className="
          relative z-10
          flex min-h-[55svh] flex-col justify-center
          px-4 pb-8 pt-[325px]
          sm:px-6
          md:min-h-[100svh] md:pb-16 md:pt-[110px]
          lg:px-[28px] lg:pt-[130px]
        "
      >
        <h1 className="font-movault font-normal uppercase text-brand-yellow">
          <span className="block text-[clamp(40px,6.46vw,93px)] leading-[0.88]">
            The BarCraft
          </span>
          <span className="mt-[8px] block text-[clamp(64px,12.2vw,176px)] leading-[0.8]">
            Flavor Archive
          </span>
        </h1>

        <p
          className="
            mt-6 max-w-[560px]
            font-sf-pro text-[15px] font-medium leading-[20px] text-white
            sm:text-[17px]
            lg:mt-[38px] lg:text-[18.33px] lg:leading-[22px]
          "
        >
          Engineered to completely neutralize ethanol burn while delivering
          high-fidelity, complex profiles. Choose your base, pour the mixer,
          and bypass the bartender entirely.
        </p>

        {/* Collection jump links */}
        <nav
          aria-label="Collections"
          className="mt-8 flex flex-wrap gap-[7px] lg:mt-[48px]"
        >
          {collections.map((collection) => (
            <a
              key={collection.id}
              href={`#${collection.id}`}
              className="
                flex h-[35px] items-center
                border border-brand-yellow px-[14px]
                font-sf-pro text-[13px] font-semibold text-brand-yellow
                transition-colors duration-200
                hover:bg-brand-yellow hover:text-black
                sm:text-[14px]
              "
            >
              {collection.title.replace(/^The /, "")}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}

/* =========================================================
   COLLECTION
========================================================= */

function CollectionSection({ collection, number }) {
  return (
    <section
      id={collection.id}
      className="w-full scroll-mt-[64px] bg-black px-4 py-[6px] sm:px-6 md:scroll-mt-[86px] md:py-[80px] lg:px-[28px] lg:py-[100px]"
    >
      {/* Banner. Phones: the box is the image's own 16:9 shape (no empty space
          above or below it) and the text sits underneath. From sm up the text
          sits over the image as before. */}
      <div className="relative w-full">
        <div
          className="
            relative w-full overflow-hidden
            rounded-[20px]
            aspect-[16/9] sm:aspect-[10/9] lg:aspect-[21/8]
            sm:rounded-[28px] md:rounded-[55px]
          "
        >
          <Image
            src={collection.banner}
            alt=""
            fill
            sizes="100vw"
            className="object-contain"
            style={{ objectPosition: collection.bannerPosition ?? "center" }}
          />
        </div>

        <div className="pt-4 sm:absolute sm:inset-x-0 sm:bottom-0 sm:p-8 lg:p-[48px]">
          <span className="font-sf-pro text-[13px] font-bold uppercase tracking-[0.2em] text-white/65">
            Collection {String(number).padStart(2, "0")}
          </span>
          <h2
            className="
              mt-3 font-movault font-normal uppercase leading-[0.9]
              text-brand-yellow
              text-[40px] sm:text-[52px] lg:text-[70px]
            "
          >
            {collection.title}
          </h2>
          <p className="mt-3 max-w-[560px] font-sf-pro text-[14px] font-medium leading-[18px] text-white sm:text-[16px] sm:leading-[20px]">
            {collection.tagline}
          </p>
        </div>
      </div>

      {/* Flavors */}
      {/* Four-flavor collections use a 4-up row so no card is orphaned */}
      <div
        className={`
          mt-10 grid grid-cols-2 gap-x-[6px] gap-y-10
          sm:grid-cols-2
          lg:mt-[55px]
          ${collection.flavors.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}
        `}
      >
        {collection.flavors.map((flavor, index) => (
          <FlavorCard key={flavor.name} flavor={flavor} index={index} />
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   FLAVOR CARD
   Mirrors the home page MixerCard. Photos with a glass shot
   swap to it on hover, single photos zoom slightly; flavors
   without photography get a label card tinted with the
   flavor's accent colour.
========================================================= */


function FlavorCard({ flavor, index }) {
  const [selectedSize, setSelectedSize] = useState("550ml");
  const isAvailable = flavor.available;
  const selectedImage =
    selectedSize === "50ml" && flavor.image60
      ? flavor.image60=="NULL"?'/not-found.png':flavor.image60
      : flavor.image;

  const selectedHoverImage =
    selectedSize === "50ml"
      ? flavor.hoverImage60
      : flavor.hoverImage;

  return (
    // On desktop the card is as wide as its square photo (80% of the column),
    // so the name, buttons and sizes never stick out past the image
    <article className="relative min-w-0 lg:mx-auto lg:w-4/5">
      {/* Phones: Blinkit button on the photo's top-right corner (larger screens show it by the name) */}
      <BlinkitButton href={flavor.blinkit} className="absolute right-2 top-2 z-30 shadow-md sm:hidden" />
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
            <LabelArt flavor={flavor} index={index} />
          )}
        </AnimatePresence>
        {/* 50ml isn't on sale yet */}
        {selectedSize === "50ml" && <ComingSoonOverlay />}

      {/* this is newly added code  */}
      {/* Hover overlay */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/55 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        {isAvailable ? (
          <Link
            href={`/mixers/${flavor.slug}`}
            className="pointer-events-auto mx-3 border border-brand-yellow bg-brand-yellow px-3 py-2 text-center font-sf-pro text-[12px] font-semibold uppercase tracking-wider sm:px-6 sm:text-[15px] text-black transition hover:bg-transparent hover:text-brand-yellow"
          >
            Explore Our {flavor.name} Mixer
          </Link>
        ) : (
          <span className="font-sf-pro text-[15px] font-semibold uppercase tracking-[0.25em] text-white">
            Coming Soon
          </span>
        )}
      </div>



      {/* here it ends */}


      </div>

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

function LabelArt({ flavor, index }) {
  return (
    <div
      className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      style={{
        backgroundColor: "#0b0b0b",
        backgroundImage: `radial-gradient(120% 80% at 50% 100%, ${flavor.accent}cc 0%, ${flavor.accent}33 45%, transparent 75%)`,
      }}
    >
      {/* Oversized index number */}
      <span
        aria-hidden="true"
        className="absolute right-4 top-2 font-movault text-[120px] leading-none text-white/[0.06] sm:text-[150px]"
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="absolute left-1/2 top-[14%] h-[40px] w-[110px] -translate-x-1/2 opacity-80">
        <Image
          src="/nav/nav-logo.png"
          alt=""
          fill
          sizes="110px"
          className="object-contain"
        />
      </div>

      <div className="absolute inset-x-6 bottom-8 text-center">
        <div
          className="mx-auto mb-5 h-[3px] w-[48px]"
          style={{ backgroundColor: flavor.accent }}
        />
        <p className="font-movault text-[clamp(44px,7vw,72px)] uppercase leading-[0.9] text-white">
          {flavor.name}
        </p>
        <p className="mt-3 font-sf-pro text-[11px] font-bold uppercase tracking-[0.25em] text-white/70">
          Crafted Cocktail Mixer
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   POUR STEPS
========================================================= */

function PourSteps() {
  return (
    <section className="w-full bg-black px-4 pb-[80px] pt-[20px] sm:px-6 lg:px-[28px] lg:pb-[100px]">
      <h2 className="text-center font-movault font-normal uppercase leading-[0.9] text-brand-yellow text-[38px] sm:text-[52px] lg:text-[88px]">
        Three steps. No bartender.
      </h2>

      <ol className="mx-auto mt-10 grid max-w-[1000px] grid-cols-1 gap-4 sm:grid-cols-3 lg:mt-[55px]">
        {POUR_STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col items-center rounded-[15px] bg-[#121212] px-6 py-8 text-center"
          >
            <span className="flex h-[24px] w-[88px] items-center justify-center bg-brand-yellow font-sf-pro text-[13px] font-bold uppercase leading-none text-black">
              Step {index + 1}
            </span>
            <div className="relative mt-6 h-[110px] w-[110px]">
              <Image
                src={step.image}
                alt=""
                fill
                sizes="110px"
                className="object-contain"
              />
            </div>
            <h3 className="mt-5 font-sf-pro text-[20px] font-semibold leading-[23px] text-white">
              {step.title}
            </h3>
          </li>
        ))}
      </ol>
    </section>
  );
}
