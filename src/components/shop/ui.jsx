import { MAX_QTY, discountPercent, formatPrice } from "@/lib/pricing";

// Selling price, struck-through MRP and "% off"
export function PriceTag({ price, mrp, size = "md", className = "" }) {
  if (!price) return null;
  const off = discountPercent(price, mrp);
  const big = size === "lg";

  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 font-sf-pro ${className}`}>
      <span className={`font-bold text-white ${big ? "text-[28px] md:text-[32px]" : "text-[18px]"}`}>
        {formatPrice(price)}
      </span>
      {mrp > price && (
        <>
          <span className={`text-white/50 line-through ${big ? "text-[17px]" : "text-[14px]"}`}>
            {formatPrice(mrp)}
          </span>
          <span className={`font-semibold text-brand-yellow ${big ? "text-[16px]" : "text-[13px]"}`}>
            {off}% off
          </span>
        </>
      )}
    </div>
  );
}

export function QuantityStepper({ value, onChange, className = "", label = "Quantity" }) {
  const button =
    "flex h-full w-9 items-center justify-center text-[18px] text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <div
      role="group"
      aria-label={label}
      className={`flex h-[40px] items-center border border-white/40 font-sf-pro ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Decrease quantity"
        className={button}
      >
        −
      </button>
      <span className="w-8 text-center text-[15px] font-semibold text-white" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QTY}
        aria-label="Increase quantity"
        className={button}
      >
        +
      </button>
    </div>
  );
}

export function HeartIcon({ filled = false, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z" />
    </svg>
  );
}

export function BagIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 8h14l-1 12H6L5 8z" />
      <path d="M9 8V6a3 3 0 016 0v2" />
    </svg>
  );
}

export function CountBadge({ count }) {
  if (!count) return null;
  return (
    <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-yellow px-1 font-sf-pro text-[11px] font-bold leading-none text-black">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function WhatsAppIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.82 9.82 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.31-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.49-8.41" />
    </svg>
  );
}

export function UserIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
  );
}
