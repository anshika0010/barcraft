"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { BUTTON, SectionHeading, Sticker, Wave } from "@/components/mocktails/bits";
import { HACKS } from "@/lib/mocktails";

const EMOJI = { popsicles: "🍡", water: "💧", "gym-shaker": "💪" };

export default function MixLab({ mixers, openHack, onOpenHack, onCloseHack }) {
  const hack = HACKS.find((item) => item.id === openHack) || null;

  return (
    <section id="lab" className="relative bg-[#FFF8D6] text-[#1E1E24]">
      <Wave color="#FFFFFF" />

      <div className="relative mx-auto max-w-[1380px] px-4 pb-16 pt-12 sm:px-6 lg:px-[28px] lg:pb-24">
        <div className="relative">
          <SectionHeading
            kicker="Not just mocktails • Experimental lab"
            title="Break the rules. Mix it wild."
            sub="Mocktails are just the warm-up. Freeze it, spike your water, or level up your gym shaker."
          />
          <Sticker color="#FF3B6B" tilt="-7deg" className="-top-4 right-0 hidden sm:inline-block lg:right-[18%]" delay="1s">
            Shake it up
          </Sticker>
        </div>

        <ul className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
          {HACKS.map((item) => (
            <li
              key={item.id}
              id={`lab-${item.id}`}
              className="relative rounded-[8px] border-[3px] border-[#1E1E24] bg-white p-5 pt-8 shadow-[6px_6px_0_#1E1E24] transition-[rotate,translate] duration-200 hover:-translate-y-1 hover:rotate-0"
              style={{ rotate: item.tilt }}
            >
              {/* Washi tape */}
              <span
                aria-hidden="true"
                className="absolute -top-4 left-1/2 h-8 w-28 -translate-x-1/2 -rotate-3 border-2 border-[#1E1E24]/20 opacity-90"
                style={{ backgroundColor: item.tint }}
              />
              <span
                className="inline-block -rotate-3 rounded-full border-[3px] border-[#1E1E24] px-3 py-1 font-sf-pro text-[13px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: item.color, color: item.color === "#00C853" ? "#1E1E24" : "#FFFFFF" }}
              >
                {item.badge}
              </span>
              <p aria-hidden="true" className="mt-4 text-[48px] leading-none">
                {EMOJI[item.id]}
              </p>
              <h3 className="mt-3 font-movault text-[36px] uppercase leading-[0.9]">{item.title}</h3>
              <p className="mt-2 font-sf-pro text-[17px] leading-[1.5] text-[#1E1E24]/80">{item.blurb}</p>
              <button
                type="button"
                onClick={() => onOpenHack(item.id)}
                className={`${BUTTON} mt-5 bg-[#1E1E24] px-5 py-2 text-white shadow-[4px_4px_0_#FFD600] hover:shadow-[6px_6px_0_#FFD600] active:shadow-[1px_1px_0_#FFD600]`}
              >
                Show me how
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Wave color="#FFFFFF" position="bottom" />
      <HackModal hack={hack} mixers={mixers} onClose={onCloseHack} />
    </section>
  );
}

// Uses the native <dialog> so focus, Escape and the backdrop come for free
function HackModal({ hack, mixers, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (hack && !dialog.open) dialog.showModal();
    if (!hack && dialog.open) dialog.close();
  }, [hack]);

  const used = hack ? mixers.filter((item) => hack.mixers.includes(item.slug)) : [];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      aria-labelledby="mk-hack-title"
      className="m-auto w-[min(560px,calc(100%-32px))] rounded-[28px] border-[3px] border-[#1E1E24] bg-white p-0 text-[#1E1E24] shadow-[8px_8px_0_#1E1E24] backdrop:bg-[#FFD600]/60 backdrop:backdrop-blur-sm"
    >
      {hack && (
        <div className="p-6 sm:p-8" style={{ backgroundColor: hack.tint }}>
          <div className="flex items-start justify-between gap-4">
            <span
              className="inline-block -rotate-3 rounded-full border-[3px] border-[#1E1E24] px-3 py-1 font-sf-pro text-[13px] font-bold uppercase tracking-wider"
              style={{ backgroundColor: hack.color, color: hack.color === "#00C853" ? "#1E1E24" : "#FFFFFF" }}
            >
              {hack.badge}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-[3px] border-[#1E1E24] bg-white text-[20px] font-bold transition-[scale] active:scale-90"
            >
              ✕
            </button>
          </div>

          <h3 id="mk-hack-title" className="mt-4 font-movault text-[44px] uppercase leading-[0.9]">
            {EMOJI[hack.id]} {hack.title}
          </h3>
          <p className="mt-2 font-sf-pro text-[17px] leading-[1.5] text-[#1E1E24]/80">{hack.blurb}</p>

          <ol className="mt-6 space-y-3 font-sf-pro text-[17px] leading-snug">
            {hack.steps.map((step, index) => (
              <li key={step} className="flex gap-3 rounded-[16px] border-[3px] border-[#1E1E24] bg-white p-3">
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#1E1E24] font-bold"
                  style={{ backgroundColor: hack.color, color: hack.color === "#00C853" ? "#1E1E24" : "#FFFFFF" }}
                >
                  {index + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>

          {used.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="font-sf-pro text-[14px] font-bold uppercase tracking-[0.16em]">Try it with</span>
              {used.map((mixer) => (
                <Link
                  key={mixer.slug}
                  href={`/mixers/${mixer.slug}`}
                  className={`${BUTTON} bg-white px-4 py-1.5 text-[14px] text-[#1E1E24] sm:text-[14px]`}
                >
                  {mixer.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
