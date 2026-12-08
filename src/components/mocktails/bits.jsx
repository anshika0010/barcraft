// Small building blocks shared by the /mocktail-mixers sections

export const INK = "#1E1E24";

// Chunky button with a hard offset shadow that squishes when pressed
export const BUTTON =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-[3px] border-[#1E1E24] px-6 py-3 font-sf-pro text-[16px] font-bold uppercase tracking-wide shadow-[4px_4px_0_#1E1E24] transition-[translate,scale,box-shadow,background-color,color] duration-150 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#1E1E24] active:translate-y-0.5 active:scale-95 active:shadow-[1px_1px_0_#1E1E24] disabled:cursor-not-allowed disabled:opacity-50 sm:text-[17px]";

// Die-cut sticker that bobs, and wiggles on hover
export function Sticker({ children, color, textColor = "#1E1E24", tilt = "-6deg", className = "", delay = "0s" }) {
  return (
    <span
      aria-hidden="true"
      className={`mk-bob pointer-events-auto absolute z-10 inline-block select-none rounded-[14px] border-[3px] border-[#1E1E24] px-3 py-1.5 font-movault text-[20px] uppercase leading-none tracking-wide shadow-[3px_3px_0_#1E1E24] sm:text-[24px] ${className}`}
      style={{ backgroundColor: color, color: textColor, rotate: tilt, animationDelay: delay }}
    >
      {children}
    </span>
  );
}

// Wavy edge filled with the neighbouring section's colour, so the page flows
// like liquid instead of using flat borders. `position` is where it sits in
// the section it is drawn in.
export function Wave({ color, flip = false, position = "top" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className={`relative z-[1] block h-[36px] w-full sm:h-[56px] ${position === "top" ? "-mt-px rotate-180" : "-mb-px"} ${flip ? "-scale-x-100" : ""}`}
    >
      <path
        d="M0 46 C 120 10, 240 10, 360 40 S 600 78, 720 46 S 960 6, 1080 38 S 1320 76, 1440 40 L1440 80 L0 80 Z"
        style={{ fill: color, transition: "fill 500ms ease-in-out" }}
      />
    </svg>
  );
}

export function SectionHeading({ kicker, title, sub, align = "left", className = "" }) {
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-[760px] ${className}`}>
      {kicker && (
        <p className="font-sf-pro text-[15px] font-bold uppercase tracking-[0.18em] text-[#1E1E24]/70 sm:text-[16px]">
          {kicker}
        </p>
      )}
      <h2 className="mt-2 font-movault text-[48px] uppercase leading-[0.9] text-[#1E1E24] sm:text-[68px] lg:text-[88px]">
        {title}
      </h2>
      {sub && (
        <p className="mt-3 font-sf-pro text-[18px] font-medium leading-[1.5] text-[#1E1E24]/80 sm:text-[20px]">
          {sub}
        </p>
      )}
    </div>
  );
}

// Corner badge naming the mood or flavour that is currently driving the colours
export function ActiveVibe({ label, color, onColor = "#FFFFFF" }) {
  return (
    <p
      aria-live="polite"
      className="absolute right-4 top-4 z-20 flex items-center gap-2 rounded-full border-[3px] border-[#1E1E24] bg-white py-1 pl-1 pr-3 font-sf-pro text-[13px] font-bold uppercase tracking-wider text-[#1E1E24] shadow-[3px_3px_0_#1E1E24] sm:right-8 sm:top-8 sm:text-[14px]"
    >
      <span
        className="rounded-full px-2 py-0.5 transition-colors duration-500"
        style={{ backgroundColor: color, color: onColor }}
      >
        Active vibe
      </span>
      {label}
    </p>
  );
}

// Flavour chip, e.g. "Tangy"
export function Chip({ children, color }) {
  return (
    <span
      className="inline-block rounded-full border-2 border-[#1E1E24] px-2.5 py-0.5 font-sf-pro text-[13px] font-bold uppercase tracking-wider text-[#1E1E24]"
      style={{ backgroundColor: color }}
    >
      {children}
    </span>
  );
}
