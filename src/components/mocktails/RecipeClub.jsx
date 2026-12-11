"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useShop } from "@/components/shop/ShopProvider";
import { BUTTON, Chip, SectionHeading, Sticker } from "@/components/mocktails/bits";
import { HACKS, PROFILES, styleFor } from "@/lib/mocktails";
import { formatPrice } from "@/lib/pricing";

export default function RecipeClub({ mocktails, mixers, filter, onFilter, highlight, onViewRecipe, onOpenHack }) {
  const shown = filter === "All" ? mocktails : mocktails.filter((item) => item.profiles.includes(filter));

  return (
    <section id="recipes" className="relative bg-white text-[#1E1E24]">
      <div className="relative mx-auto max-w-[1380px] px-4 pb-12 pt-8 sm:px-6 lg:px-[28px] lg:pb-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:items-end">
          <div className="relative">
            <SectionHeading
              kicker="The recipe club"
              title="A pour for every mood."
              sub="Spicy, chill, hyped, or just thirsty: pick your flavour era."
            />
            <Sticker color="#7B2CBF" textColor="#FFFFFF" tilt="7deg" className="-top-6 right-2 sm:right-10" delay="0.4s">
              Ice cold
            </Sticker>
          </div>
          <SpinTheVibe mocktails={mocktails} onViewRecipe={onViewRecipe} onOpenHack={onOpenHack} />
        </div>

        <div role="group" aria-label="Filter by flavour" className="mt-10 flex flex-wrap gap-2.5">
          {["All", ...PROFILES].map((profile) => {
            const active = profile === filter;
            const count =
              profile === "All" ? mocktails.length : mocktails.filter((item) => item.profiles.includes(profile)).length;
            return (
              <button
                key={profile}
                type="button"
                onClick={() => onFilter(profile)}
                aria-pressed={active}
                className={`cursor-pointer rounded-full border-[3px] border-[#1E1E24] px-4 py-2 font-sf-pro text-[15px] font-bold uppercase tracking-wider transition-[translate,scale,background-color,box-shadow] duration-150 active:scale-95 sm:px-5 sm:text-[16px] ${
                  active
                    ? "-translate-y-0.5 bg-[#1E1E24] text-white shadow-[3px_3px_0_#FF3B6B]"
                    : "bg-white hover:bg-[#FFD600]"
                }`}
              >
                {profile} <span className="opacity-60">({count})</span>
              </button>
            );
          })}
        </div>

        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((recipe, index) => (
            <RecipeCard
              key={recipe.slug}
              recipe={recipe}
              mixer={mixers.find((item) => item.slug === recipe.mixerSlug)}
              tilt={index % 2 === 0 ? "hover:-rotate-[1.5deg]" : "hover:rotate-[1.5deg]"}
              highlighted={highlight === recipe.slug}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

function RecipeCard({ recipe, mixer, tilt, highlighted }) {
  const { addToCart } = useShop();
  const style = styleFor(recipe.mixerSlug);
  const size = mixer?.sizes?.find((item) => item.size === "550ml") || mixer?.sizes?.[0];

  const buy = () =>
    size &&
    addToCart({
      slug: mixer.slug,
      name: `BarCraft ${mixer.name} Mixer`,
      size: size.size,
      price: size.price,
      mrp: size.mrp,
      image: size.image || mixer.image,
    });

  return (
    <li
      id={`mocktail-${recipe.slug}`}
      className={`scroll-mt-28 flex flex-col overflow-hidden rounded-[28px] border-[3px] border-[#1E1E24] bg-white transition-[rotate,translate,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[8px_8px_0_#1E1E24] ${tilt} ${
        highlighted ? "mk-flash shadow-[8px_8px_0_#1E1E24]" : "shadow-[4px_4px_0_#1E1E24]"
      }`}
      style={highlighted ? { outline: `5px solid ${style.accent}`, outlineOffset: "4px" } : undefined}
    >
      <div className="relative aspect-[4/3] w-full border-b-[3px] border-[#1E1E24]" style={{ backgroundColor: recipe.imageBg || style.tint }}>
        <Image
          src={recipe.image}
          alt={recipe.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          // "contain" shows the whole photo (set per recipe in src/lib/mocktails.js)
          className={recipe.imageFit === "contain" ? "object-contain" : "object-cover"}
        />
        <span className="absolute left-3 top-3 -rotate-6 rounded-full border-[3px] border-[#1E1E24] bg-[#FFD600] px-3 py-1 font-movault text-[20px] uppercase leading-none shadow-[2px_2px_0_#1E1E24]">
          ⏱ 10 sec
        </span>
        <span className="absolute right-3 top-3 rotate-6 rounded-full border-[3px] border-[#1E1E24] bg-white px-3 py-1 font-sf-pro text-[13px] font-bold uppercase tracking-wider">
          0% ABV
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5" style={{ backgroundColor: `${style.tint}` }}>
        <h3 className="font-movault text-[44px] uppercase leading-[0.9] tracking-normal sm:tracking-[0.06em] lg:text-[48px]">{recipe.name}</h3>
        <p className="mt-1 font-sf-pro text-[15px] font-semibold text-[#1E1E24]/70">
          Made with BarCraft {recipe.mixerName} Mixer
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {recipe.profiles.map((profile) => (
            <Chip key={profile} color={style.accent}>
              <span style={{ color: style.onAccent }}>{profile}</span>
            </Chip>
          ))}
        </div>

        <h4 className="mt-5 font-sf-pro text-[14px] font-bold uppercase tracking-[0.16em]">You need</h4>
        <ul className="mt-2 space-y-1 font-sf-pro text-[16px] leading-snug">
          {recipe.ingredients.map((line) => (
            <li key={line} className="flex gap-2">
              <span aria-hidden="true" className="mt-[7px] h-2 w-2 shrink-0 rounded-full border-2 border-[#1E1E24]" style={{ backgroundColor: style.accent }} />
              {line}
            </li>
          ))}
        </ul>

        <h4 className="mt-5 font-sf-pro text-[14px] font-bold uppercase tracking-[0.16em]">Make it</h4>
        <ol className="mt-2 space-y-2 font-sf-pro text-[16px] leading-snug">
          {recipe.steps.map((step, index) => (
            <li key={step} className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#1E1E24] bg-white font-bold"
              >
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        {recipe.garnish && (
          <p className="mt-5 rounded-[16px] border-2 border-dashed border-[#1E1E24] bg-white px-3 py-2 font-sf-pro text-[15px] leading-snug">
            <span className="font-bold">🌿 Garnish tip:</span> {recipe.garnish}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
          <button
            type="button"
            onClick={buy}
            disabled={!size?.price}
            className={`${BUTTON} flex-1 px-4`}
            style={{ backgroundColor: style.accent, color: style.onAccent }}
          >
            Buy this mixer {size?.price ? `• ${formatPrice(size.price)}` : ""}
          </button>
          {mixer && (
            <Link
              href={`/mixers/${mixer.slug}`}
              className="font-sf-pro text-[15px] font-bold uppercase tracking-wider underline decoration-2 underline-offset-4 hover:text-[#FF3B6B]"
            >
              Details
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}

// "Can't decide? Spin for a pour": a slot-machine pick of a recipe and a lab hack
function SpinTheVibe({ mocktails, onViewRecipe, onOpenHack }) {
  const [spinning, setSpinning] = useState(false);
  const [reel, setReel] = useState(null);
  const [result, setResult] = useState(null);
  const timer = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);

  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

  const spin = () => {
    if (spinning || mocktails.length === 0) return;
    const land = () => {
      setResult({ recipe: pickOne(mocktails), hack: pickOne(HACKS) });
      setSpinning(false);
      setReel(null);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      land();
      return;
    }

    setSpinning(true);
    setResult(null);
    let ticks = 0;
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      ticks += 1;
      setReel(pickOne(mocktails).name);
      if (ticks >= 16) {
        clearInterval(timer.current);
        land();
      }
    }, 85);
  };

  const accent = result ? styleFor(result.recipe.mixerSlug) : null;

  return (
    <div className="relative rounded-[28px] border-[3px] border-[#1E1E24] bg-[#FFD600] p-5 shadow-[6px_6px_0_#1E1E24]">
      <p className="font-movault text-[30px] uppercase leading-none">Can&apos;t decide?</p>
      <p className="mt-1 font-sf-pro text-[16px] font-medium">Spin for a random pour plus a lab hack.</p>

      <div className="mt-4 flex h-[64px] items-center overflow-hidden rounded-[18px] border-[3px] border-[#1E1E24] bg-white px-4">
        <p aria-live="polite" className="w-full truncate text-center font-movault text-[28px] uppercase leading-none">
          {spinning ? (
            <span className="mk-slot inline-block">{reel || "…"}</span>
          ) : result ? (
            <span style={{ color: accent.accent === "#FFD600" ? "#1E1E24" : accent.accent }}>{result.recipe.name}</span>
          ) : (
            <span className="text-[#1E1E24]/40">🍹 🎰 🍋</span>
          )}
        </p>
      </div>

      {result && !spinning && (
        <div className="mt-3 flex flex-wrap gap-2 font-sf-pro text-[15px]">
          <button
            type="button"
            onClick={() => onViewRecipe(result.recipe.slug)}
            className="cursor-pointer rounded-full border-2 border-[#1E1E24] bg-white px-3 py-1 font-bold transition-[scale] active:scale-95"
          >
            View recipe →
          </button>
          <button
            type="button"
            onClick={() => onOpenHack(result.hack.id)}
            className="cursor-pointer rounded-full border-2 border-[#1E1E24] bg-white px-3 py-1 font-bold transition-[scale] active:scale-95"
          >
            + {result.hack.title}
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={spin}
        disabled={spinning}
        className={`${BUTTON} mt-4 w-full bg-[#FF3B6B] text-[#1E1E24]`}
      >
        {spinning ? "Spinning…" : "Spin for a pour 🎰"}
      </button>
    </div>
  );
}
