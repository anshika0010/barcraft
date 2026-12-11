// Covers a product card photo with a "Coming soon" label. Used while the
// 50ml bottle isn't on sale yet.
export default function ComingSoonOverlay({ className = "" }) {
  return (
    <div className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/45 ${className}`}>
      <span className="-rotate-6 rounded-full bg-[#F8CB46] px-4 py-1.5 font-sf-pro text-[13px] font-bold uppercase tracking-wider text-black shadow-[3px_3px_0_#1E1E24] sm:px-5 sm:py-2 sm:text-[16px]">
        Coming soon
      </span>
    </div>
  );
}
