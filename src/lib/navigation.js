// Site pages shared by the navbar and the footer, so they stay in step
export const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Mixers", href: "/mixers" },
  { label: "Recipes", href: "/recipes" },
  { label: "Booking", href: "/booking" },
  { label: "Blog", href: "/blog" },
];

// The footer's page list: the navbar pages plus pages only linked from the footer
export const FOOTER_LINKS = [
  ...NAV_ITEMS.slice(0, 2),
  { label: "Mocktail Mixers", href: "/mocktail-mixers" },
  ...NAV_ITEMS.slice(2),
];

export const POLICY_LINKS = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Cookie Policy", href: "/cookie-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
  { label: "Shipping & Returns", href: "/shipping-policy" },
  { label: "Return Policy", href: "/return-policy" },
];
