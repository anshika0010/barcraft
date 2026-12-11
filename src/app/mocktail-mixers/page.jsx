import Navbar from "@/components/Navbar";
import Footer from "@/components/home/Footer";
import MocktailLanding from "@/components/mocktails/MocktailLanding";
import { buildMetadata, JsonLd, absoluteUrl } from "@/lib/seo";
import { getMocktailPageData } from "@/lib/mocktails";
import "./mocktails.css";

export const revalidate = 60;

export const metadata = buildMetadata({
  title: "Mocktail Mixers: 0% ABV Drinks in 30 Seconds",
  description:
    "Make zero-proof mocktails at home with BarCraft mixers: ice, 25ml mixer and chilled soda. Find a recipe for your mood, try drink hacks and shop mocktail mixers in India.",
  socialTitle: "BarCraft Mocktail Mixers | Pour Your Mood",
  socialDescription:
    "0% ABV mocktails in 30 seconds. Pick your vibe, get the recipe and shop BarCraft mocktail mixers.",
  path: "/mocktail-mixers",
});

export default async function MocktailMixersPage() {
  const { mocktails, mixers } = await getMocktailPageData();

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "BarCraft zero-proof mocktail recipes",
    itemListElement: mocktails.map((recipe, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: recipe.name,
      url: absoluteUrl(`/mocktail-mixers#mocktail-${recipe.slug}`),
    })),
  };

  return (
    <>
      {/* Black bar on this page only; every other page keeps the see-through one */}
      <Navbar solid />
      <MocktailLanding mocktails={mocktails} mixers={mixers} />
      <Footer />
      {mocktails.length > 0 && <JsonLd data={itemList} />}
    </>
  );
}
