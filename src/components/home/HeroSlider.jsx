"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const AUTOPLAY_MS = 5000;

// Image sizes from the admin: desktop 2048x1152 (16:9), phone 850x904
const DESKTOP = { width: 2048, height: 1152 };
const MOBILE = { width: 850, height: 904 };

// One banner: <picture> so the browser downloads only the image for the current
// screen (phone image below 1024px, desktop image from 1024px, like Tailwind's `lg`)
function BannerImage({ banner, first }) {
  const common = {
    alt: banner.alt,
    sizes: "100vw",
    // The first slide is the page's main image; the rest can wait
    loading: first ? "eager" : "lazy",
    fetchPriority: first ? "high" : "auto",
  };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: banner.desktop, ...DESKTOP });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ ...common, src: banner.mobile, ...MOBILE });

  // Fills the banner area edge to edge (object-cover, centred). Desktop banners
  // made at 1920x600 fit it exactly; other shapes lose a little at the edges.
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={desktop} />
      <source srcSet={mobile} />
      <img
        {...rest}
        alt={banner.alt}
        draggable={false}
        className="block h-full w-full object-cover object-center"
      />
    </picture>
  );
}

// Image-only hero slider: auto-advances every 5s (paused while hovered,
// focused, or when the visitor prefers reduced motion), with arrows, dots and swipe.
export default function HeroSlider({ banners }) {
  const count = banners.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const swipeStart = useRef(null);
  const swiped = useRef(false);

  const go = useCallback((next) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Restarts on every slide change, so a banner picked by hand gets its full 5s
    const timer = setTimeout(() => setIndex((current) => (current + 1) % count), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [count, paused, index]);

  const onPointerDown = (event) => {
    swipeStart.current = event.clientX;
    swiped.current = false;
  };
  const onPointerUp = (event) => {
    if (swipeStart.current === null) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) > 40) {
      swiped.current = true;
      go(index + (distance < 0 ? 1 : -1));
    }
  };
  // A swipe shouldn't also open the banner's link
  const onClickCapture = (event) => {
    if (swiped.current) {
      event.preventDefault();
      swiped.current = false;
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="BarCraft offers"
      // The banner starts under the navbar so its top is never hidden
      className="relative w-full overflow-hidden bg-black pt-[64px] md:pt-[86px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Phones/tablets: the phone image's own shape (850x904).
          Desktop: full width, 600px tall. */}
      <div
        className="relative aspect-[850/904] w-full touch-pan-y select-none lg:aspect-auto lg:h-[600px]"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
        onClickCapture={onClickCapture}
      >
        <div
          className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {banners.map((banner, slide) => {
            const hidden = slide !== index;
            const image = <BannerImage banner={banner} first={slide === 0} />;
            return (
              <div
                key={banner.id || slide}
                role="group"
                aria-roledescription="slide"
                aria-label={`${slide + 1} of ${count}`}
                aria-hidden={hidden}
                className="h-full w-full shrink-0"
              >
                {banner.href ? (
                  <Link href={banner.href} tabIndex={hidden ? -1 : undefined} draggable={false} className="block h-full">
                    {image}
                  </Link>
                ) : (
                  image
                )}
              </div>
            );
          })}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous banner"
              className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70 lg:left-6 lg:h-12 lg:w-12"
            >
              <Chevron className="rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next banner"
              className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70 lg:right-6 lg:h-12 lg:w-12"
            >
              <Chevron />
            </button>

            <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-2 lg:bottom-6">
              {banners.map((banner, slide) => (
                <button
                  key={banner.id || slide}
                  type="button"
                  onClick={() => go(slide)}
                  aria-label={`Show banner ${slide + 1}`}
                  aria-current={slide === index}
                  className={`h-2.5 cursor-pointer rounded-full transition-all ${
                    slide === index ? "w-7 bg-brand-yellow" : "w-2.5 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Chevron({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}
