// Product photos kept in the site itself (public/products), made from the
// originals in "public/product images". Mixers with a full set have four
// shots, in order:
//   1. the 550ml bottle on white (used on cards, in the cart and first in the gallery)
//   2. styled shot with the flavour name
//   3. "Just 25ml" serve shot
//   4. how-to-mix steps
// Others only have the bottle shot so far. When a mixer has photos here they
// replace the admin's 550ml images.
// key -> number of photos (files are /products/<key>-1.webp, -2.webp, ...)
const PHOTOS = {
  cosmopolitan: 4,
  "cuba-libre": 4,
  "jamun-mojito": 4,
  "lemon-jeera-mojito": 4,
  "pina-colada": 4,
  "sex-on-the-beach": 4,
  appletini: 1,
  mojito: 1,
  screwdriver: 1,
  "spicy-mango": 1,
};

const toPaths = (key) =>
  Array.from({ length: PHOTOS[key] }, (_, index) => `/products/${key}-${index + 1}.webp`);

// Longest keys are tried first so "jamun-mojito" never falls back to plain "mojito"
const KEYS_LONGEST_FIRST = Object.keys(PHOTOS).sort((a, b) => b.length - a.length);

// Matched by slug, or by name for slugs the admin spelled differently
// (e.g. "bacraft-cuba-libre")
export function photosFor(slug = "", name = "") {
  if (PHOTOS[slug]) return toPaths(slug);
  const haystack = `-${slug}-${name}-`
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // "Piña" -> "Pina"
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const key = KEYS_LONGEST_FIRST.find((item) => haystack.includes(`-${item}-`));
  return key ? toPaths(key) : [];
}
