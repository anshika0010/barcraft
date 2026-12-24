// Content and data shaping for the /mocktail-mixers landing page.
// Recipes and products come from the live APIs; this file only adds the
// page's colours, flavour tags, moods and "lab" ideas on top.

import { getProductCards } from "@/lib/products";
import { getRecipes } from "@/lib/recipes";

// The bright palette this page uses (no dark backgrounds)
export const PALETTE = {
  ink: "#1E1E24",
  pink: "#FF3B6B",
  orange: "#FF6B00",
  lime: "#00C853",
  berry: "#7B2CBF",
  mango: "#FFD600",
};

// Each mixer's colour identity: `accent` for borders/buttons, `tint` for
// section backgrounds, `liquid` for the drink in the pour animation, and
// `onAccent` for text placed on the accent colour.
export const FLAVOR_STYLES = {
  "jamun-mojito": { accent: "#7B2CBF", tint: "#F2E6FF", liquid: "#8E3FD1", onAccent: "#FFFFFF" },
  "lemon-jeera-mojito": { accent: "#00C853", tint: "#E8FCEB", liquid: "#B9E36C", onAccent: "#1E1E24" },
  "spicy-mango": { accent: "#FF6B00", tint: "#FFF8D6", liquid: "#FF9F1C", onAccent: "#1E1E24" },
  cosmopolitan: { accent: "#FF3B6B", tint: "#FFE6EC", liquid: "#E8264F", onAccent: "#1E1E24" },
  "pina-colada": { accent: "#FFD600", tint: "#FFFCE0", liquid: "#FFE680", onAccent: "#1E1E24" },
  appletini: { accent: "#32CD32", tint: "#ECFFE6", liquid: "#9BE15D", onAccent: "#1E1E24" },
  mojito: { accent: "#00C853", tint: "#E6FBF0", liquid: "#C8F7A6", onAccent: "#1E1E24" },
  screwdriver: { accent: "#FF8A00", tint: "#FFF1E0", liquid: "#FFB547", onAccent: "#1E1E24" },
  "sex-on-the-beach": { accent: "#FF5E7E", tint: "#FFE9EC", liquid: "#FF7A59", onAccent: "#1E1E24" },
  // Cola and lime. The admin's slug is "bacraft-cuba-libre", so both spellings are listed
  "cuba-libre": { accent: "#6B3A1E", tint: "#F4EADF", liquid: "#5A2E14", onAccent: "#FFFFFF" },
  "bacraft-cuba-libre": { accent: "#6B3A1E", tint: "#F4EADF", liquid: "#5A2E14", onAccent: "#FFFFFF" },
};

const DEFAULT_STYLE = { accent: "#FF3B6B", tint: "#FFE6EC", liquid: "#FF7A59", onAccent: "#FFFFFF" };
export const styleFor = (slug) => FLAVOR_STYLES[slug] || DEFAULT_STYLE;

// Flavour filters for the recipe grid
export const PROFILES = ["Fruity", "Tangy", "Spicy", "Refreshing"];

export const PROFILES_BY_MIXER = {
  "jamun-mojito": ["Fruity", "Tangy"],
  "lemon-jeera-mojito": ["Tangy", "Refreshing"],
  "spicy-mango": ["Spicy", "Fruity"],
  cosmopolitan: ["Fruity", "Tangy"],
  "pina-colada": ["Fruity"],
  appletini: ["Tangy", "Fruity"],
  mojito: ["Refreshing"],
  screwdriver: ["Fruity", "Refreshing"],
  "sex-on-the-beach": ["Fruity"],
  "cuba-libre": ["Refreshing", "Tangy"],
  "bacraft-cuba-libre": ["Refreshing", "Tangy"],
};

// Shop and recipe order: the page's hero flavours first
const MIXER_ORDER = [
  "jamun-mojito",
  "lemon-jeera-mojito",
  "spicy-mango",
  "cosmopolitan",
  "pina-colada",
  "appletini",
  "mojito",
  "screwdriver",
  "sex-on-the-beach",
  "cuba-libre",
  "bacraft-cuba-libre",
];

// Shown in the shop even without a zero-proof recipe yet
const isShopExtra = (slug = "") => slug.includes("cuba-libre");

const orderOf = (slug) => {
  const index = MIXER_ORDER.indexOf(slug);
  return index === -1 ? MIXER_ORDER.length : index;
};

// "What's the vibe today?" moods. `recipes` are recipe slugs, `hack` a lab id.
export const MOODS = [
  {
    id: "spicy",
    emoji: "🔥",
    label: "Feeling Spicy",
    line: "Turn up the heat, zero regrets",
    tint: "#FFF0E0",
    accent: "#FF6B00",
    onAccent: "#1E1E24",
    recipes: ["virgin-spicy-mango"],
  },
  {
    id: "chill",
    emoji: "🧊",
    label: "Chill & Relax",
    line: "Main character wind-down mode",
    tint: "#E6FBF0",
    accent: "#00C853",
    onAccent: "#1E1E24",
    recipes: ["virgin-jeera-cooler"],
  },
  {
    id: "fun",
    emoji: "🎉",
    label: "Pure Fun",
    line: "House party energy in 30 secs",
    tint: "#F3E8FF",
    accent: "#7B2CBF",
    onAccent: "#FFFFFF",
    recipes: ["virgin-jamun-fizz", "virgin-pia-colada"],
  },
  {
    id: "energy",
    emoji: "⚡",
    label: "Full Energetic",
    line: "Instant hype, zero crash",
    tint: "#FFE8EE",
    accent: "#FF3B6B",
    onAccent: "#1E1E24",
    recipes: ["virgin-cranberry-fizz"],
    hack: "gym-shaker",
  },
];

// "Break the rules" ideas beyond the glass
export const HACKS = [
  {
    id: "popsicles",
    badge: "Summer Hit",
    title: "DIY Mocktail Popsicles",
    blurb: "Freeze your favourite mixer with fruit slices for ice pops that taste like a holiday.",
    mixers: ["jamun-mojito", "spicy-mango"],
    color: "#FF6B00",
    tint: "#FFF8D6",
    tilt: "-2deg",
    steps: [
      "Mix 25ml BarCraft Jamun Mojito or Spicy Mango Mixer with 75ml water or soda per mould.",
      "Drop in a few fruit slices: mango, jamun, lime or whatever is in the fridge.",
      "Freeze for 6 hours or overnight, then run the mould under warm water to pop them out.",
    ],
  },
  {
    id: "water",
    badge: "Hydration Era",
    title: "Emotional Support Water Upgrade",
    blurb: "A splash of mixer turns your plain water bottle into something you actually want to finish.",
    mixers: ["lemon-jeera-mojito", "cosmopolitan"],
    color: "#00C853",
    tint: "#E8FCEB",
    tilt: "1.5deg",
    steps: [
      "Fill your bottle with 500ml cold water and plenty of ice.",
      "Add 15–25ml BarCraft Lemon Jeera Mojito or Cosmopolitan Mixer.",
      "Shake, taste, and add a little more mixer if you want it bolder.",
    ],
  },
  {
    id: "gym-shaker",
    badge: "Gym Hack",
    title: "Gym Bro Supplement Hack",
    blurb: "Add a dash to unflavoured creatine, electrolytes or pre-workout so your shaker finally tastes good.",
    mixers: ["spicy-mango", "cosmopolitan"],
    color: "#7B2CBF",
    tint: "#F2E6FF",
    tilt: "-1deg",
    steps: [
      "Add your usual scoop of unflavoured creatine, electrolytes or pre-workout to 300ml cold water.",
      "Pour in 10–15ml of any BarCraft mixer.",
      "Shake hard for 10 seconds and drink it chilled.",
    ],
  },
];

// Stops the API's typo'd duplicate slugs ("x-yx-y") showing as two recipes
const dedupeByName = (recipes) => {
  const seen = new Set();
  return recipes.filter((recipe) => {
    const key = recipe.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// "Garnish (optional): mint sprig" / "A mint sprig to garnish" → "Mint sprig"
const toGarnish = (line) => {
  const text = line
    .replace(/^garnish\s*(\(optional\))?\s*:?\s*/i, "")
    .replace(/\s+to garnish$/i, "")
    .replace(/^(an?|the)\s+/i, "")
    .trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// Brand words and "Mixer" removed, lower-case, so "Bacraft Cuba Libre" (the
// admin's product name) and "Barcraft cuba Libre" (a recipe line) both become "cuba libre"
const plainName = (text = "") =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(barcraft|bacraft)\b/g, " ")
    .replace(/\bmixer\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Product name without the admin's "Bacraft " typo, for "Made with BarCraft … Mixer"
const displayName = (name = "") => name.replace(/^\s*ba?r?craft\s+/i, "").trim();

// "25ml BarCraft Jamun Mojito Mixer" or "25ml Barcraft cuba Libre" → that product
const findMixer = (ingredients, products) => {
  for (const line of ingredients) {
    const match = line.match(/barcraft\s+(.+?)(?:\s+mixer\b|$)/i);
    if (!match) continue;
    const name = plainName(match[1]);
    const product = products.find((item) => plainName(item.name) === name);
    if (product) return product;
  }
  return null;
};

// Our own recipe photos (in public/), used instead of the admin's image.
// `fit: "contain"` shows the whole photo in the card (portrait photos would
// otherwise be cropped by the wide frame); `bg` fills the space around it.
const RECIPE_PHOTOS = {
  "virgin-cuba-libre": { src: "/Cuba%20Libre.webp", fit: "contain", bg: "#000000" },
};

function toMocktail(recipe, products) {
  const garnishLine = recipe.ingredients.find((line) => /garnish/i.test(line));
  const mixer = findMixer(recipe.ingredients, products);
  if (!mixer) return null;

  return {
    id: recipe.id,
    slug: recipe.slug,
    name: recipe.name,
    image: RECIPE_PHOTOS[recipe.slug]?.src || recipe.image,
    imageFit: RECIPE_PHOTOS[recipe.slug]?.fit || "cover",
    imageBg: RECIPE_PHOTOS[recipe.slug]?.bg,
    mixerSlug: mixer.slug,
    mixerName: displayName(mixer.name),
    profiles: PROFILES_BY_MIXER[mixer.slug] || ["Fruity"],
    ingredients: recipe.ingredients.filter((line) => line !== garnishLine),
    steps: recipe.directions,
    garnish: garnishLine ? toGarnish(garnishLine) : null,
  };
}

// Everything the page needs, from the live product and recipe APIs
export async function getMocktailPageData() {
  const [products, recipes] = await Promise.all([getProductCards(), getRecipes()]);

  const mocktails = dedupeByName(
    (recipes || []).filter((recipe) => /mocktail/i.test(recipe.product))
  )
    .map((recipe) => toMocktail(recipe, products))
    .filter(Boolean)
    .sort((a, b) => orderOf(a.mixerSlug) - orderOf(b.mixerSlug));

  // Mixers with at least one zero-proof recipe, plus Cuba Libre. With no
  // mocktail recipes in the admin yet, every mixer, so the shop isn't empty.
  const mocktailMixers = new Set(mocktails.map((item) => item.mixerSlug));
  const mixers = products
    .filter(
      (product) => !mocktails.length || mocktailMixers.has(product.slug) || isShopExtra(product.slug)
    )
    // Mixers also sold on Blinkit come first, then the usual order
    .sort(
      (a, b) =>
        Number(Boolean(b.blinkit)) - Number(Boolean(a.blinkit)) ||
        orderOf(a.slug) - orderOf(b.slug)
    );

  return { mocktails, mixers };
}
