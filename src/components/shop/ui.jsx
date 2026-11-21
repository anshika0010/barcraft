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
