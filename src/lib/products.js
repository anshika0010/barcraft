import { apiUrl, productsApiUrl } from "@/lib/api";
import { slugify } from "@/lib/slugify";
import { isRemovedSize, resolvePrice } from "@/lib/pricing";
import { photosFor } from "@/lib/productPhotos";
import { blinkitLinkFor } from "@/lib/retailers";

const PRODUCTS_API = productsApiUrl("products?limit=100");
// The products API doesn't link recipes to products, so they are matched from here
const RECIPES_API = apiUrl("recipe?limit=100");

// Same on every label, so it isn't stored per product in the admin
const SERVE_ML = 25;

const text = (value) => String(value ?? "").trim();
const capitalize = (value) => {
  const clean = text(value);
  return clean.charAt(0).toUpperCase() + clean.slice(1);
};
const list = (values) => capitalize((values || []).map(text).filter(Boolean).join(", "));

// "BarCraft Piña Colada Mixer" → "pina-colada", to match the /mixers/mojito style.
// Built from the name because the admin turns "ñ" into "-" ("barcraft-pi-a-colada-mixer").
export const toMixerSlug = (name = "") =>
  slugify(name).replace(/^barcraft-/, "").replace(/-mixer$/, "");

// "BarCraft Cosmopolitan Mixer" → "Cosmopolitan"
// Also drops the admin's "Bacraft" typo, once or twice ("BarCraft Bacraft Cuba Libre")
const toDrinkName = (name = "") =>
  text(name).replace(/^((barcraft|bacraft)\s+)+/i, "").replace(/\s+mixer$/i, "");

// "550 ml" → "550ml"
const toSize = (name = "") => text(name).replace(/\s+/g, "").toLowerCase();

const findColor = (colors, name) =>
  (colors || []).find((color) => text(color.name).toLowerCase() === name)?.hex;

// Dark shade of the accent, used behind text on the accent colour
const darken = (hex = "", amount = 0.28) => {
  const match = /^#?([0-9a-f]{6})$/i.exec(text(hex));
  if (!match) return "#1B1B1B";
  const value = parseInt(match[1], 16);
  const channel = (shift) => Math.round(((value >> shift) & 255) * amount);
  return `#${[16, 8, 0].map((shift) => channel(shift).toString(16).padStart(2, "0")).join("")}`;
};

// The admin doesn't store the "100ml | Vodka | Highball glass" line for these
// recipes, so it is worked out from the ingredients and first step
function recipeDetails(ingredients, steps) {
  if (ingredients[0]?.includes("|")) return ingredients.shift();

  const pours = ingredients
    .map((item) => /^(?:about\s+)?(\d+)\s*ml\s+(.+)$/i.exec(item))
    .filter(Boolean);
  const total = pours.reduce((sum, [, ml]) => sum + Number(ml), 0);
  const spirit = pours
    .map(([, , name]) => name)
    .find((name) => !/barcraft|soda|water|tonic|juice|ginger ale|lemonade/i.test(name));
  // "Fill a rocks glass with ice." → "Rocks glass", "Fill a jug with ice." → "Jug"
  const glass = /fill an?\s+(.+?)\s+with\b/i.exec(steps[0] || "")?.[1];

  return [total ? `${total}ml` : "", spirit || "No spirit", capitalize(glass)].join(" | ");
}

function toRecipe(recipe) {
  const ingredients = (recipe.ingredient || []).map(text).filter(Boolean);
  const steps = (recipe.makingstep || []).map(text).filter(Boolean);

  return {
    id: recipe._id,
    name: text(recipe.name),
    slug: recipe.slug,
    image: recipe.image,
    details: recipeDetails(ingredients, steps),
    ingredients,
  };
}

const plain = (value = "") =>
  text(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Recipes that use this mixer: an ingredient line such as "25ml BarCraft Mojito
// Mixer" (or the "Bacraft" typo). "BarCraft Mojito" doesn't match "BarCraft Jamun Mojito".
function recipesFor(drink, allRecipes) {
  const pattern = new RegExp(`\\bbar?craft\\s+${escapeRegex(plain(drink))}\\b`);
  return allRecipes.filter((recipe) =>
    (recipe.ingredient || []).some((line) => pattern.test(plain(line)))
  );
}

// A product's "What are the ingredients?" FAQ answer, used when there's no ingredients field
const ingredientsFromFaq = (faqs = []) =>
  text(faqs.find((item) => /ingredients/i.test(item.question))?.answer).replace(/^(\\n|\s)+/, "");

// Live products send status "active"; the old API sent true
const isActive = (status) => status === true || text(status).toLowerCase() === "active";

// Variant size: "550ML" in `flavour` (products API) or "550 ml" in `name` (old API)
const variantName = (variant) => text(variant.name || variant.flavour);

// The products API sends the sale price as `price` and the MRP as
// `discountedPrice` (599 / 999), so the lower one is the price and the higher one the MRP
function variantPrice(variant) {
  const amounts = [variant.price, variant.discountedPrice, variant.mrp]
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value) && value > 0);
  if (!amounts.length) return {};
  return { price: Math.min(...amounts), mrp: Math.max(...amounts) };
}

// Maps an API product to the shape the mixer page components expect
function normalizeProduct(product, allRecipes = []) {
  const name = text(product.name);
  const slug = toMixerSlug(product.name);
  const drink = toDrinkName(name);
  const accent = findColor(product.colors, "head") || "#FFD400";
  const variants = (product.variants || [])
    .map((variant) => ({ ...variant, name: variantName(variant) }))
    // No 50ml bottle: skip it even if the API still lists one
    .filter((variant) => variant.name && !isRemovedSize(toSize(variant.name)));
  const main = variants[0];
  const featureImage = product.featureImage || product.featuredimg;
  const faqs = (product.faq || product.faqs || [])
    .filter((item) => text(item.question) && text(item.answer))
    // There is only the 550ml bottle: drop the "which size" FAQ and 50ml mentions
    .filter((item) => !/which bottle size/i.test(item.question))
    .map((item) => ({
      ...item,
      answer: text(item.answer).replace(/,?\s*and the 50\s?ml bottle makes \d+(\s+servings?)?/i, ""),
    }));
  const flavour = product.flavour || {};
  const steps = product.making?.steps || [];
  // The same recipe can be linked twice in the admin; show it once
  const seenRecipes = new Set();
  const linkedRecipes = product.recipe?.length ? product.recipe : recipesFor(drink, allRecipes);
  const recipes = linkedRecipes.filter((recipe) => {
    const key = text(recipe.name).toLowerCase();
    if (recipe.status === false || !key || seenRecipes.has(key)) return false;
    seenRecipes.add(key);
    return true;
  });
  const seo = product.seo || {};
  // Our own product photos (public/products), when this mixer has them
  const photos = photosFor(slug, name);
  const mainImage = photos[0] || main?.image;

  return {
    slug,
    seo: {
      title: text(seo.metaTitle) || undefined,
      description: text(seo.metaDescription) || undefined,
      open_graph: {
        title: text(seo.ogTitle) || undefined,
        description: text(seo.ogDescription) || undefined,
      },
    },
    product: {
      id: product.id ?? null,
      name,
      drink,
      category: text(product.category?.name || product.categoryId?.name),
      badge: "Bartender Inspired",
      tagline: text(flavour.name),
      description: text(product.description || product.shortDes),
      shortDescription: capitalize(flavour.des) || text(product.shortDes),
      facts: {
        ...(flavour.name && {
          Flavour: `${text(flavour.name)}: ${capitalize(flavour.des)}`,
        }),
        ...(product.serve && { Serve: text(product.serve) }),
        ...(product.spirits?.length && { Spirits: list(product.spirits) }),
        ...(product.pairs?.length && { "Pairs with": list(product.pairs) }),
      },
      image: {
        src: photos[0] || featureImage || main?.image,
        alt: `${name}: ${capitalize(flavour.des)}`,
      },
      cardImage: mainImage || featureImage,
      // The serve shot: card hover image and "served in a glass" in the gallery
      glassImage: photos[2] || product.image || product.images?.[0],
      photos,
      bg: main?.banners,
      wrapper: main?.label,
      bottleImage: product.bottleImage,
      accent,
      accent2: darken(accent),
      sizes: variants.map((variant, index) => {
        const size = toSize(variant.name);
        return {
          size,
          selected: index === 0,
          image: (variant === main && photos[0]) || variant.image || featureImage,
          banner: variant.banners,
          label: variant.label,
          // Backend ids, for checkout; stock is null when the API doesn't say
          variantId: variant.id ?? null,
          stock: Number.isFinite(Number(variant.stockQuantity)) ? Number(variant.stockQuantity) : null,
          ...resolvePrice({ slug, size, variant: variantPrice(variant) }),
        };
      }),
    },
    how_to_use: steps.length
      ? {
          title: `How to make a ${drink}`,
          description: text(product.making?.description),
          steps: steps.map((step) => text(step.description)),
          images: steps.map((step) => step.image),
        }
      : null,
    recipes: {
      title: `${drink} Mixer Recipes`,
      description: `${recipes.length} ways to enjoy ${name}.`,
      items: recipes.map(toRecipe),
    },
    product_information: {
      nutrition_per_100ml: Object.fromEntries(
        (product.nutrition || []).map((item) => [text(item.name), text(item.value)])
      ),
      serving_information: [
        `Serving size: ${SERVE_ML}ml.`,
        ...variants
          .map((variant) => toSize(variant.name))
          .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
          .map((size) => `Servings per ${size} bottle: ${Math.floor(parseInt(size, 10) / SERVE_ML)}.`),
      ].join(" "),
      ingredients: text(product.intgredient) || ingredientsFromFaq(faqs),
    },
    faq: faqs.map((item) => ({
      question: text(item.question),
      answer: text(item.answer),
    })),
  };
}

// Recipes for matching to products; [] if the recipe API is down (pages still render)
async function getRawRecipes() {
  try {
    const response = await fetch(RECIPES_API, { next: { revalidate: 60 } });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.recipes) ? data.recipes : [];
  } catch (error) {
    console.error("RECIPES API ERROR:", error);
    return [];
  }
}

// Returns [] when the API can't be reached so pages still render
export async function getProducts() {
  try {
    const [response, allRecipes] = await Promise.all([
      fetch(PRODUCTS_API, { next: { revalidate: 60 } }),
      getRawRecipes(),
    ]);
    if (!response.ok) return [];

    const data = await response.json();
    const items = data.products || data.product;
    if (!data.success || !Array.isArray(items)) return [];

    return items
      .filter((product) => isActive(product.status) && product.slug && product.name)
      .map((product) => normalizeProduct(product, allRecipes));
  } catch (error) {
    console.error("PRODUCTS API ERROR:", error);
    return [];
  }
}

export async function getProductBySlug(slug) {
  if (!slug) return null;
  const products = await getProducts();
  return products.find((product) => product.slug === slugify(slug)) ?? null;
}

// The small, serialisable summary used by cards and search.
// Cards only ever use our own photos (public/products, from "public/product
// images"): the bottle shot, with the serve shot on hover. No admin images.
// A mixer without photos there shows its
// colour block instead.
export const toProductCard = ({ slug, product }) => {
  const photos = product.photos || [];
  const image = photos[0] || null;
  return {
    slug,
    name: product.drink,
    category: product.category,
    description: product.shortDescription,
    accent: product.accent,
    image,
    hoverImage: photos[2] || null,
    sizes: product.sizes.map((size) => ({ ...size, image })),
    blinkit: blinkitLinkFor(slug, product.name),
  };
};

export async function getProductCards() {
  return (await getProducts()).map(toProductCard);
}
