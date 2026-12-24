import { storeApiUrl } from "@/lib/api";

// The store backend sends at most 50 recipes per page
const PAGE_SIZE = 50;
const MAX_PAGES = 20;

// Every published recipe from the store backend, as the API sends them.
// Throws if the API can't be reached.
export async function fetchAllRecipes({ revalidate = 60 } = {}) {
  const recipes = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const response = await fetch(storeApiUrl(`recipes?limit=${PAGE_SIZE}&page=${page}`), {
      next: { revalidate },
    });
    if (!response.ok) throw new Error(`Recipes API failed: ${response.status}`);
    const data = await response.json();
    if (!data.success || !Array.isArray(data.recipes)) throw new Error("Invalid recipes API response");
    recipes.push(...data.recipes);
    if (page >= (Number(data.totalPages) || 1) || data.recipes.length === 0) break;
  }
  return recipes;
}

// The admin stores "100ML | VODKA | HIGHBALL GLASS" as the first ingredient line
const parseDetails = (line = "") => {
  const [measure = "", spirit = "", glass = ""] = line
    .split("|")
    .map((part) => part.trim());
  return { measure, spirit, glass };
};

// Maps an API recipe to the shape the recipe cards expect
function normalizeRecipe(recipe) {
  const ingredients = (recipe.ingredient || [])
    .map((item) => String(item).trim())
    .filter(Boolean);

  const details = ingredients[0]?.includes("|")
    ? parseDetails(ingredients.shift())
    : { measure: "", spirit: "", glass: "" };

  return {
    id: recipe.id ?? recipe._id,
    slug: recipe.slug,
    name: recipe.name?.trim() || "",
    // Recipe category, e.g. "Cocktail Mixers" or "Mocktail Flavours"
    product: (recipe.category?.name || recipe.categoryId?.name || "").trim(),
    glassware: details.glass,
    spirit: details.spirit,
    image: recipe.image,
    details,
    ingredients,
    directions: (recipe.makingstep || [])
      .map((step) => String(step).trim())
      .filter(Boolean),
  };
}

// Returns null when the API can't be reached, or has no recipes yet, so the
// recipes page can show its built-in recipes instead
export async function getRecipes() {
  try {
    const recipes = (await fetchAllRecipes())
      .filter((recipe) => recipe.status !== false && recipe.name && recipe.image)
      .map(normalizeRecipe);
    return recipes.length ? recipes : null;
  } catch (error) {
    console.error("RECIPES API ERROR:", error);
    return null;
  }
}
