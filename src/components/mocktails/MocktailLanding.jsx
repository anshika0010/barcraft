"use client";

import { useEffect, useRef, useState } from "react";
import PourHero from "@/components/mocktails/PourHero";
import MoodMatcher from "@/components/mocktails/MoodMatcher";
import RecipeClub from "@/components/mocktails/RecipeClub";
import MixLab from "@/components/mocktails/MixLab";
import FlavorShop from "@/components/mocktails/FlavorShop";
import SipAndFlex from "@/components/mocktails/SipAndFlex";

// The /mocktail-mixers page. Holds the state sections share: the recipe
// filter, the recipe a visitor jumped to, and the open lab hack.
export default function MocktailLanding({ mocktails, mixers }) {
  const [filter, setFilter] = useState("All");
  const [highlight, setHighlight] = useState(null);
  const [openHack, setOpenHack] = useState(null);
  const highlightTimer = useRef(null);

  useEffect(() => () => clearTimeout(highlightTimer.current), []);

  // Show every recipe, scroll to this one and flash it
  const viewRecipe = (slug) => {
    setFilter("All");
    setHighlight(slug);
    clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(() => setHighlight(null), 2400);
    requestAnimationFrame(() => {
      document.getElementById(`mocktail-${slug}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  return (
    <main className="overflow-x-clip bg-white">
      <PourHero />
      {mocktails.length > 0 && (
        <MoodMatcher mocktails={mocktails} onViewRecipe={viewRecipe} onOpenHack={setOpenHack} />
      )}
      {/* The shop shows even before any mocktail recipes are added in the admin */}
      {mixers.length > 0 && <FlavorShop mixers={mixers} />}
      {mocktails.length > 0 && (
        <>
          <RecipeClub
            mocktails={mocktails}
            mixers={mixers}
            filter={filter}
            onFilter={setFilter}
            highlight={highlight}
            onViewRecipe={viewRecipe}
            onOpenHack={setOpenHack}
          />
        </>
      )}
      <MixLab mixers={mixers} openHack={openHack} onOpenHack={setOpenHack} onCloseHack={() => setOpenHack(null)} />
      {mocktails.length > 0 && <SipAndFlex mocktails={mocktails} />}
    </main>
  );
}
