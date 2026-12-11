// Small yellow "Buy from Blinkit" button that sits to the right of a product
// name on product cards. Only some mixers have a link (see src/lib/retailers.js);
// renders nothing when `href` is empty.
export default function BlinkitButton({ href, className = "" }) {
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full bg-[#F8CB46] px-2.5 py-1 font-sf-pro text-[11px] font-bold uppercase leading-none text-black transition hover:bg-white sm:px-3 sm:py-1.5 sm:text-[12px] ${className}`}
    >
      {/* Phones show just "Blinkit" so the product name keeps its room */}
      <span className="max-sm:hidden">Buy from</span> Blinkit
      <span aria-hidden="true">↗</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
