"use client";

import Image from "next/image";
import { useState } from "react";
import { ActiveVibe, BUTTON, SectionHeading, Sticker, Wave } from "@/components/mocktails/bits";
import { HACKS, MOODS } from "@/lib/mocktails";

// Fizz bubbles rising in the background: [left %, size px, duration s, delay s]
const FIZZ = [
  [6, 18, 9, 0], [14, 10, 7, 2], [23, 26, 11, 4], [35, 12, 8, 1], [47, 20, 10, 5],
  [58, 9, 7, 3], [66, 24, 12, 0.5], [75, 14, 9, 6], [84, 30, 13, 2.5], [93, 11, 8, 4.5],
];

export default function MoodMatcher({ mocktails, onViewRecipe, onOpenHack }) {
  const [moodId, setMoodId] = useState(MOODS[0].id);
  const mood = MOODS.find((item) => item.id === moodId);
  const picks = mood.recipes
    .map((slug) => mocktails.find((item) => item.slug === slug))
    .filter(Boolean);
  const hack = HACKS.find((item) => item.id === mood.hack);

  return (
    <section
      id="moods"
      className="relative overflow-hidden text-[#1E1E24] transition-colors duration-500 ease-in-out"
      style={{ backgroundColor: mood.tint }}
    >
      <Wave color="#FFFFFF" />

      {/* Rising fizz in the mood's colour */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {FIZZ.map(([left, size, duration, delay]) => (
          <span
            key={left}
            className="mk-rise absolute bottom-[-40px] rounded-full border-2 transition-colors duration-500"
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              borderColor: mood.accent,
              backgroundColor: `${mood.accent}22`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
            }}
          />
        ))}
      </div>

      <ActiveVibe label={`${mood.emoji} ${mood.label}`} color={mood.accent} onColor={mood.onAccent} />

      <div className="relative mx-auto max-w-[1380px] px-4 pb-16 pt-14 sm:px-6 lg:px-[28px] lg:pb-24 lg:pt-16">
        <SectionHeading
          kicker="Recipe for every mood"
          title="What's the vibe today?"
          sub="Tap a mood. We'll pour the match."
        />

        <div role="group" aria-label="Pick a mood" className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {MOODS.map((item) => {
            const active = item.id === mood.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMoodId(item.id)}
                aria-pressed={active}
                className={`group cursor-pointer rounded-[22px] border-[3px] border-[#1E1E24] p-3 text-left transition-[translate,scale,box-shadow,background-color] duration-200 active:scale-95 sm:p-5 ${
                  active ? "-translate-y-1 shadow-[6px_6px_0_#1E1E24]" : "bg-white shadow-[3px_3px_0_#1E1E24] hover:-translate-y-0.5"
                }`}
                style={active ? { backgroundColor: item.accent, color: item.onAccent } : undefined}
              >
                <span className="block font-movault text-[24px] uppercase leading-none sm:text-[32px]">
                  {item.label}
                </span>
                <span className={`mt-1 block font-sf-pro text-[14px] font-medium leading-snug sm:text-[16px] ${active ? "" : "text-[#1E1E24]/70"}`}>
                  {item.line}
                </span>
              </button>
            );
          })}
        </div>

        <div key={mood.id} className="mt-8 grid gap-4 md:grid-cols-2">
          {picks.map((recipe) => (
            <MatchCard
              key={recipe.slug}
              accent={mood.accent}
              onAccent={mood.onAccent}
              image={recipe.image}
              title={recipe.name}
              meta={`BarCraft ${recipe.mixerName} Mixer • 10 sec`}
              action="View recipe"
              onAction={() => onViewRecipe(recipe.slug)}
            />
          ))}
          {hack && (
            <MatchCard
              accent={mood.accent}
              onAccent={mood.onAccent}
              emoji="💪"
              title={hack.title}
              meta={`${hack.badge} • Experimental lab`}
              action="See the hack"
              onAction={() => onOpenHack(hack.id)}
            />
          )}
        </div>
      </div>

      <Sticker color="#FFD600" tilt="-8deg" className="bottom-20 right-6 hidden md:inline-block" delay="0.8s">
        0% ABV
      </Sticker>
      <Wave color="#FFFFFF" position="bottom" flip />
    </section>
  );
}

function MatchCard({ accent, onAccent, image, emoji, title, meta, action, onAction }) {
  return (
    <div
      className="flex items-center gap-4 rounded-[24px] border-[3px] bg-white p-3 transition-colors duration-500 sm:p-4"
      style={{ borderColor: accent, boxShadow: `5px 5px 0 #1E1E24, 0 0 0 4px ${accent}33` }}
    >
      <div
        className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-[18px] border-[3px] border-[#1E1E24] sm:h-[104px] sm:w-[104px]"
        style={{ backgroundColor: `${accent}22` }}
      >
        {image ? (
          <Image src={image} alt={title} fill sizes="104px" className="object-cover" />
        ) : (
          <span aria-hidden="true" className="flex h-full items-center justify-center text-[40px]">
            {emoji}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-movault text-[28px] uppercase leading-[0.95] sm:text-[34px]">{title}</p>
        <p className="mt-1 font-sf-pro text-[15px] font-medium text-[#1E1E24]/70">{meta}</p>
        <button
          type="button"
          onClick={onAction}
          className={`${BUTTON} mt-3 px-4 py-1.5 text-[14px] sm:text-[15px]`}
          style={{ backgroundColor: accent, color: onAccent }}
        >
          {action} <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}
