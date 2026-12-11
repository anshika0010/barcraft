"use client";

import Image from "next/image";
import { useRef, useState } from "react";

// Product photos: a large main image with arrows (and swipe on touch screens)
// plus thumbnails, which sit in a column on the left from `lg` up and in a row
// underneath on smaller screens.
// Photos are always shown whole (object-contain), so a bottle is never cut off
// at the top or bottom, whatever shape the photo is. The main image is sized
// to the screen height: on desktop it fits below the header, on tablets it
// takes about 60% of the screen so the product details start on the first view.
// images: [{ src, alt }]
export default function ProductGallery({ images }) {
  const [active, setActive] = useState(0);
  const touchStart = useRef(null);

  if (!images.length) return null;

  const count = images.length;
  const go = (index) => setActive((index + count) % count);
  const current = images[active] ?? images[0];

  const onTouchStart = (event) => {
    touchStart.current = event.touches[0].clientX;
  };
  const onTouchEnd = (event) => {
    if (touchStart.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(delta) > 40) go(active + (delta < 0 ? 1 : -1));
  };

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse lg:justify-end lg:gap-4">
      {/* MAIN IMAGE */}
      <div
        className="relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-[#111] md:w-[min(100%,calc(60svh*0.8))] md:self-center lg:w-[min(100%,calc((100svh-176px)*0.8))] lg:self-start"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        role="region"
        aria-roledescription="carousel"
        aria-label="Product images"
      >
        {images.map((image, index) => (
          <Image
            key={image.src}
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 60vw, 50vw"
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : undefined}
            aria-hidden={index !== active}
            className={`object-contain transition-opacity duration-300 ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}

        {count > 1 && (
          <>
            <GalleryArrow direction="previous" onClick={() => go(active - 1)} />
            <GalleryArrow direction="next" onClick={() => go(active + 1)} />
            <span className="absolute bottom-3 right-3 bg-black/60 px-2 py-1 font-sf-pro text-[12px] font-semibold text-white" aria-live="polite">
              {active + 1} / {count}
            </span>
          </>
        )}
        <span className="sr-only">{current.alt}</span>
      </div>

      {/* THUMBNAILS */}
      {count > 1 && (
        <ul className="flex max-w-full gap-2 overflow-x-auto md:self-center lg:w-[84px] lg:shrink-0 lg:flex-col lg:self-start lg:overflow-visible">
          {images.map((image, index) => (
            <li key={image.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show image ${index + 1} of ${count}`}
                aria-current={index === active}
                className={`relative block h-[84px] w-[68px] overflow-hidden border-2 bg-[#111] transition lg:h-[104px] lg:w-[84px] ${
                  index === active ? "border-brand-yellow" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="84px"
                  className="object-contain"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GalleryArrow({ direction, onClick }) {
  const previous = direction === "previous";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={previous ? "Previous image" : "Next image"}
      className={`absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-black/55 text-white transition hover:bg-brand-yellow hover:text-black ${
        previous ? "left-3" : "right-3"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={previous ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
      </svg>
    </button>
  );
}
