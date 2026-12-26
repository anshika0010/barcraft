"use client";

import Image from "next/image";
import { useState } from "react";

const FALLBACK_IMAGE = "/mixers/recipes/classic-screwdriver.webp";

export default function MixerRecipes({ data }) {
  const recipes = data?.recipes?.items || [];
  const accent = data?.product?.accent || "#FFD400";
  const accent2 = data?.product?.accent2 || "#1A120B";

  if (!recipes.length) return null;

  return (
    <section className="w-full overflow-hidden bg-black px-4 pb-6 pt-10 sm:px-6 lg:px-7 lg:pt-24">
      <div className="mx-auto max-w-[1380px]">
        <h2
          style={{ color: accent }}
          className="font-movault text-[clamp(46px,7vw,96px)] uppercase leading-[0.9] tracking-[1px]"
        >
          {data?.recipes?.title || "Mixer Recipes"}
        </h2>

        {data?.recipes?.description && (
          <p className="mt-5 max-w-[720px] font-sf-pro text-[16px] leading-normal text-white/75 md:text-[19px]">
            {data.recipes.description}
          </p>
        )}

        <div className="mt-10 grid grid-cols-1 gap-4 min-[641px]:grid-cols-2 min-[901px]:grid-cols-3 md:mt-14">
          {recipes.map((recipe, index) => (
            <RecipeCard
              key={recipe.id || recipe.slug || index}
              recipe={recipe}
              accent={accent}
              accent2={accent2}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function RecipeCard({ recipe, accent, accent2 }) {
  const [open, setOpen] = useState(false);

  // "100ml | Vodka | Highball glass"
  const details = (recipe.details || "")
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);

  const onMouse = (value) => (event) => {
    if (event.pointerType === "mouse") setOpen(value);
  };

  return (
    <article
      onPointerEnter={onMouse(true)}
      onPointerLeave={onMouse(false)}
      onClick={() =>
        setOpen((current) =>
          window.matchMedia("(hover: hover)").matches ? true : !current
        )
      }
      className="group relative aspect-[0.9] cursor-pointer overflow-hidden rounded-[20px] bg-[#100B08]"
    >
      <Image
        src={recipe.image || FALLBACK_IMAGE}
        alt={recipe.name}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 33vw"
        className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
      />

      {/* Name strip with wave */}
      <div className="absolute inset-x-0 bottom-0">
        <svg
          className="block h-9 w-full"
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 70 C150 10 320 0 500 40 C700 90 850 80 1000 20 V100 H0 Z"
            fill={accent}
          />
        </svg>
        <div style={{ background: accent }} className="-mt-px px-4 pb-3 pt-1 sm:px-6 sm:pb-5">
          <h3 className="font-sf-pro text-[16px] font-bold uppercase leading-tight text-black sm:text-[18px] lg:text-[22px]">
            {recipe.name}
          </h3>
        </div>
      </div>

      {/* Recipe panel */}
      <div
        style={{ background: accent2 }}
        className={`absolute inset-0 flex flex-col transition-all duration-500 ease-out motion-reduce:transition-none ${
          open ? "visible translate-y-0" : "invisible translate-y-full"
        }`}
      >
        <div style={{ background: accent }} className="py-5 pl-6 pr-16">
          <h3 className="font-sf-pro text-[16px] font-bold uppercase leading-tight text-black sm:text-[18px] lg:text-[22px]">
            {recipe.name}
          </h3>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 font-sf-pro text-white">
          {details.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {details.map((detail, i) => (
                <li
                  key={`${detail}-${i}`}
                  className="rounded-full border border-white/40 px-3 py-1 text-[13px]"
                >
                  {detail}
                </li>
              ))}
            </ul>
          )}

          <h4 className="mt-5 text-[16px] font-bold uppercase">Ingredients</h4>
          <ul className="mt-2 divide-y divide-white/15">
            {(recipe.ingredients || []).map((ingredient, i) => (
              <li key={`${ingredient}-${i}`} className="py-2 text-[15px] leading-snug">
                {ingredient}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Open / close button for touch and keyboard */}
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setOpen((current) => !current);
        }}
        aria-expanded={open}
        aria-label={`${open ? "Hide" : "Show"} recipe for ${recipe.name}`}
        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/75 text-[26px] leading-none text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
      >
        <span className={`transition-transform ${open ? "rotate-45" : ""}`}>+</span>
      </button>
    </article>
  );
}