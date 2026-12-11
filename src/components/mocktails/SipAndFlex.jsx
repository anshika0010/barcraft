import Image from "next/image";
import { BUTTON } from "@/components/mocktails/bits";
import { styleFor } from "@/lib/mocktails";

const INSTAGRAM = "https://www.instagram.com/barcraft_official/";
const TILTS = ["-3deg", "2deg", "-1.5deg", "3deg", "-2.5deg", "1.5deg"];

// Polaroid strip of the zero-proof pours, then the gradient sign-off band
export default function SipAndFlex({ mocktails }) {
  return (
    <>
      <section className="relative overflow-hidden bg-white text-[#1E1E24]">
        <div className="mx-auto max-w-[1380px] px-4 pt-6 sm:px-6 lg:px-[28px]">
          <p className="font-sf-pro text-[15px] font-bold uppercase tracking-[0.18em] text-[#1E1E24]/70 sm:text-[16px]">
            Sip &amp; flex
          </p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-movault text-[48px] uppercase leading-[0.9] sm:text-[68px] lg:text-[88px]">
              Made one? Show it off.
            </h2>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className={`${BUTTON} bg-[#7B2CBF] text-white`}>
              Tag @barcraft_official
            </a>
          </div>
        </div>

        <ul className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-16 pt-4 sm:px-6 lg:px-[28px] [scrollbar-width:none]">
          {mocktails.map((recipe, index) => (
            <li
              key={recipe.slug}
              className="w-[210px] shrink-0 snap-start rounded-[6px] border-[3px] border-[#1E1E24] bg-white p-2.5 pb-4 shadow-[5px_5px_0_#1E1E24] transition-[rotate,translate] duration-200 hover:-translate-y-1 hover:rotate-0 sm:w-[250px]"
              style={{ rotate: TILTS[index % TILTS.length] }}
            >
              <a href={`#mocktail-${recipe.slug}`} className="block">
                <div
                  className="relative aspect-[4/5] overflow-hidden rounded-[4px]"
                  style={{ backgroundColor: styleFor(recipe.mixerSlug).tint }}
                >
                  <Image src={recipe.image} alt={recipe.name} fill sizes="250px" className="object-cover " />
                </div>
                <p className="mt-3 text-center  font-movault text-[36px] uppercase leading-3px">{recipe.name}</p>
                <p className="mt-1 text-center font-sf-pro text-[14px] font-semibold text-[#1E1E24]/60">#BarCraftPour</p>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="relative overflow-hidden bg-gradient-to-r from-[#FF3B6B] to-[#FF6B00] text-white">
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[-0.12em] select-none text-center font-movault text-[30vw] uppercase leading-none text-white/15"
        >
          BarCraft
        </p>
        <div className="relative mx-auto flex max-w-[1380px] flex-col items-start gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-[28px] lg:py-24">
          <div>
            <h2 className="font-movault text-[52px] uppercase leading-[0.9] sm:text-[76px] lg:text-[96px]">
              Get the secret recipes.
            </h2>
            <p className="mt-3 max-w-[520px] font-sf-pro text-[19px] font-medium leading-[1.5] text-white/90">
              New pours, wild hacks and flavour drops land on our Instagram first.
            </p>
          </div>
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BUTTON} shrink-0 bg-[#FFD600] px-8 py-4 text-[18px] text-[#1E1E24]`}
          >
            Follow for recipes ✨
          </a>
        </div>
      </section>
    </>
  );
}
