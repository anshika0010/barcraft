// Where some mixers can also be bought online. Product cards show a
// "Buy from Blinkit" button for the mixers listed here.
const BLINKIT_LINKS = {
  "cuba-libre": "https://blinkit.com/prn/barcraft-cuba-libre-flavoured-cocktail-mix/prid/1490983",
  "pina-colada": "https://blinkit.com/prn/barcraft-pina-colada-cocktail-mix/prid/1475456",
  "sex-on-the-beach": "https://blinkit.com/prn/barcraft-sex-on-the-beach-cocktail-mix/prid/1483887",
};

// Matched by slug, or by name for slugs the admin spelled differently
// (e.g. "bacraft-cuba-libre")
export function blinkitLinkFor(slug = "", name = "") {
  const haystack = `${slug} ${name}`
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const key = Object.keys(BLINKIT_LINKS).find((item) => slug === item || haystack.includes(item));
  return key ? BLINKIT_LINKS[key] : null;
}
