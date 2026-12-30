"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { FOOTER_LINKS, POLICY_LINKS } from "@/lib/navigation";

const CONTACT_EMAIL = "barcraft_social@tcc-international.com";

// Shared by every footer column heading so they always match
const COLUMN_HEADING = "font-movault text-[45px] uppercase leading-none text-brand-yellow";

// Same side spacing as the header, so every footer row lines up with it on both sides
const SIDE_PADDING = "px-4 sm:px-6 lg:px-[28px]";


const SOCIAL_LINKS = [
  {
    label: "Pinterest",
    href: "https://in.pinterest.com/barcraft_official/",
    Icon: PinterestIcon,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/barcraft_official/",
    Icon: InstagramIcon,
  },
 
  {
    label: "YouTube",
    href: "https://www.youtube.com/@barcraft_official",
    Icon: YoutubeIcon,
  },
];


export default function Footer() {
  return (
    <footer
      className="
        relative
        w-full
        overflow-hidden
        bg-black
      "
    >
      {/* =====================================================
          TOP FOOTER AREA: about | explore | policies | follow us
          On desktop the link columns are as wide as their links and spread
          out evenly, so the last one ends at the right margin like the
          header does, rather than leaving empty space on the right.
      ====================================================== */}
      <div
        className={`
          relative z-20
          grid grid-cols-2 gap-x-6 gap-y-10
          pt-12
          lg:grid-cols-[minmax(0,420px)_auto_auto_auto] lg:justify-between lg:gap-x-10 lg:pt-[64px]
          ${SIDE_PADDING}
        `}
      >
        {/* ABOUT BARCRAFT */}
        <div className="col-span-2 lg:col-span-1">
          <Link href="/" aria-label="BarCraft home" className="inline-block">
            <Image
              src="/nav/nav-logo.png"
              alt="BarCraft"
              width={100}
              height={100}
              className="h-auto w-[150px] md:w-[210px] object-contain"
            />
          </Link>
          <p className="mt-2 max-w-[420px] font-sf-pro text-[14px] leading-[1.6] text-white/60">
            BarCraft crafts bartender-inspired cocktail and mocktail mixers for
            the home bar. Pour 25ml over ice, add your favourite spirit for a
            classic cocktail or top it with soda for a zero-proof serve. Bar-quality
            drinks in seconds, no bartender needed.
          </p>
      
        </div>

        <FooterColumn title="Explore" links={FOOTER_LINKS} />
        <FooterColumn title="Policies" links={POLICY_LINKS} />

        {/* SOCIAL MEDIA */}
        <nav aria-label="Follow us">
          <h2 className={COLUMN_HEADING}>Follow Us</h2>
          <ul className="mt-3 flex flex-col gap-[8px]">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-3 font-sf-pro text-[14px] leading-[18px] text-white/60 transition-colors duration-200 hover:text-white"
                >
                  <span className="flex h-[22px] w-[22px] items-center justify-center text-white/55 transition-colors group-hover:text-brand-yellow">
                    <Icon />
                  </span>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

 
      </div>

      {/* =====================================================
          DIVIDER
      ====================================================== */}
      <div className={`relative z-20 mt-8 md:mt-[60px] ${SIDE_PADDING}`}>
        <div className="h-px bg-white/35" />
      </div>

      {/* =====================================================
          COPYRIGHT
      ====================================================== */}
      <div
        className={`
          relative z-20
          flex items-center justify-between gap-4
          py-3
          md:min-h-[80px] md:py-0
          ${SIDE_PADDING}
        `}
      >
        <p
          className="
            font-sf-pro text-[11px] font-normal leading-[1.4]
            text-white/40
            sm:text-[12px]
          "
        >
          © 2026 Nutri Next. All rights reserved.
          <span className="block sm:inline">
            <span className="hidden sm:inline"> · </span>
            BarCraft Mixers is a brand of NUTRI NEXT.
          </span>
        </p>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="
            group flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center
            rounded-full border border-white/35
            text-white/55 transition-colors duration-200
            hover:border-white hover:text-white
          "
        >
          <ArrowUp
            size={20}
            strokeWidth={1.8}
            className="transition-transform duration-200 group-hover:-translate-y-0.5"
          />
        </button>

      </div>

   
      <div
        className="
          pointer-events-none
          relative z-10 mt-1
          aspect-[7658/1740]
          w-full
        "
      >
        <Image
          src="/home/footer.png"
          alt=""
          fill
          sizes="100vw"
          className="object-contain object-bottom"
        />
      </div>
    </footer>
  );
}



function FooterColumn({ title, links }) {
  return (
    <nav aria-label={title}>
      <h2 className={COLUMN_HEADING}>{title}</h2>
      <ul className="mt-3 flex flex-col gap-[8px]">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="font-sf-pro text-[14px] leading-[18px] text-white/60 transition-colors duration-200 hover:text-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PinterestIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-3.65 19.31c-.08-1.64-.01-3.61.41-5.48l1.06-4.49s-.27-.54-.27-1.34c0-1.25.73-2.18 1.64-2.18.77 0 1.14.58 1.14 1.27 0 .78-.5 1.95-.76 3.03-.22.9.45 1.63 1.34 1.63 1.61 0 2.85-1.7 2.85-4.15 0-2.17-1.56-3.69-3.78-3.69-2.57 0-4.08 1.93-4.08 3.92 0 .78.3 1.62.67 2.08.07.08.08.15.06.28l-.25 1.03c-.04.17-.14.21-.32.13-1.19-.55-1.93-2.28-1.93-3.68 0-3 2.18-5.76 6.28-5.76 3.3 0 5.87 2.35 5.87 5.49 0 3.28-2.07 5.92-4.94 5.92-.96 0-1.86-.5-2.17-1.1l-.59 2.25c-.21.83-.78 1.87-1.16 2.5.87.27 1.78.41 2.73.41A10 10 0 1 0 12 2Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] fill-none stroke-current" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" aria-hidden="true">
      <path
        d="M21 7.2a2.8 2.8 0 0 0-2-2C17.2 4.7 12 4.7 12 4.7s-5.2 0-7 .5a2.8 2.8 0 0 0-2 2C2.5 9 2.5 12 2.5 12s0 3 .5 4.8a2.8 2.8 0 0 0 2 2c1.8.5 7 .5 7 .5s5.2 0 7-.5a2.8 2.8 0 0 0 2-2c.5-1.8.5-4.8.5-4.8s0-3-.5-4.8Z"
        fill="currentColor"
      />
      <path d="M10 9l5 3-5 3V9Z" fill="black" />
    </svg>
  );
}
