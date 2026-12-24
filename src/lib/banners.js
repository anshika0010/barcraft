import { productsApiUrl } from "@/lib/api";

// Store backend (STORE_API_BASE in .env)
const BANNERS_API = productsApiUrl("banners");

// Links to our own site become on-site paths ("https://www.barcraftmixer.com/mixers"
// -> "/mixers") so they open without a full page reload
const toHref = (link = "") => {
  const value = String(link).trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (/(^|\.)barcraftmixer\.com$/i.test(url.hostname)) {
      return `${url.pathname}${url.search}${url.hash}` || "/";
    }
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return value.startsWith("/") && !value.startsWith("//") ? value : null;
  }
};

// Home hero banners from the admin. Each has a wide desktop image and a
// separate phone image. Only active banners, in their admin order. Returns []
// when the API can't be reached so the page can show its built-in banner instead.
export async function getHomeBanners() {
  try {
    const response = await fetch(BANNERS_API, { next: { revalidate: 60 } });
    if (!response.ok) return [];

    const data = await response.json();
    if (!data.success || !Array.isArray(data.banners)) return [];

    return data.banners
      .filter((banner) => banner.isActive !== false && (banner.desktopImage || banner.mobileImage))
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
      .map((banner) => ({
        id: banner.id,
        alt: String(banner.title || "").trim() || "BarCraft cocktail mixers",
        desktop: banner.desktopImage || banner.mobileImage,
        mobile: banner.mobileImage || banner.desktopImage,
        href: toHref(banner.link),
      }));
  } catch (error) {
    console.error("BANNERS API ERROR:", error);
    return [];
  }
}
