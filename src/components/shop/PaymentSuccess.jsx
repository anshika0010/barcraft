import Link from "next/link";

// Fixed values (not random) so server and client render the same markup.
const SNOW = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: 2 + (i % 4),
  duration: `${9 + (i % 7)}s`,
  delay: `-${(i * 1.3) % 12}s`,
}));

const LIGHTS = ["#ff4d5e", "#ffd166", "#4ade80", "#7cc4ff"];

export default function PaymentSuccess({ order }) {
  const orderNumber = order?.orderNumber || order?.id || "Confirmed";
  const orderId = order?.id;

  return (
    <div className="relative isolate flex min-h-[80vh] items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#14563f_0%,#0a2e22_45%,#05150f_100%)] px-4 py-16 font-sf-pro text-white">
      <style>{`
        @keyframes xmas-snow { from { transform: translateY(-10vh); } to { transform: translateY(110vh) translateX(30px); } }
        @keyframes xmas-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
        @media (prefers-reduced-motion: reduce) {
          .xmas-snow { display: none; }
          .xmas-light { animation: none !important; }
        }
      `}</style>

      {/* Snowfall */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {SNOW.map((flake, i) => (
          <span
            key={i}
            className="xmas-snow absolute top-0 rounded-full bg-white/70"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              animation: `xmas-snow ${flake.duration} linear ${flake.delay} infinite`,
            }}
          />
        ))}
      </div>

      <div className="relative w-full max-w-[520px]">
        {/* String of lights */}
        <div aria-hidden="true" className="absolute inset-x-3 -top-2 z-10 flex justify-between border-t border-white/25">
          {Array.from({ length: 13 }, (_, i) => (
            <span
              key={i}
              className="xmas-light h-4 w-2.5 rounded-b-full rounded-t-sm"
              style={{
                background: LIGHTS[i % 4],
                boxShadow: `0 0 12px 2px ${LIGHTS[i % 4]}`,
                animation: `xmas-twinkle 2.4s ease-in-out ${(i % 4) * 0.6}s infinite`,
              }}
            />
          ))}
        </div>

        <div className="overflow-hidden rounded-[28px] border border-[#e9c46a]/40 bg-[#07211a]/90 text-center shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
          {/* Red gift-wrap header */}
          <div className="bg-[repeating-linear-gradient(45deg,#a4161a_0_18px,#8f1217_18px_36px)] px-6 pb-14 pt-12">
            <h1 className="font-movault text-[42px] uppercase leading-tight text-[#fff6e0] sm:text-[52px]">
              Merry Christmas!
            </h1>
            <p className="mt-2 text-[15px] font-semibold text-white">
              Your payment was successful
            </p>
          </div>

          {/* Bauble check mark */}
          <div className="relative mx-auto -mt-10 h-20 w-20">
            <span aria-hidden="true" className="absolute -top-2 left-1/2 h-4 w-6 -translate-x-1/2 rounded-sm bg-[#e9c46a]" />
            <div className="relative flex h-full w-full items-center justify-center rounded-full border-4 border-[#e9c46a] bg-[radial-gradient(circle_at_30%_30%,#2f9e6a,#0f5c3c)]">
              <svg aria-hidden="true" className="h-10 w-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M5 12.5L10 17L20 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          <div className="px-6 pb-10 pt-6 sm:px-10">
            <p className="text-[15px] leading-7 text-white/75">
              Thank you! Your order is confirmed and we’re getting it ready.
              Here’s to a cheerful holiday season 🎄
            </p>

            {/* Gift tag with order details */}
            <dl className="mt-7 rounded-2xl border-2 border-dashed border-[#a4161a]/50 bg-[#fff6e0] p-5 text-left text-[#17362a]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[13px] opacity-70">🎁 Order number</dt>
                <dd className="break-all text-[14px] font-semibold">#{orderNumber}</dd>
              </div>

              {order?.total != null && (
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#17362a]/15 pt-4">
                  <dt className="text-[13px] opacity-70">Order total</dt>
                  <dd className="text-[18px] font-bold text-[#a4161a]">
                    ₹{Number(order.total).toLocaleString("en-IN")}
                  </dd>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#17362a]/15 pt-4">
                <dt className="text-[13px] opacity-70">Payment status</dt>
                <dd className="rounded-full bg-[#17643f] px-3 py-1 text-[12px] font-semibold text-white">
                  Successful
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-col gap-3">
              {orderId && (
                <Link
                  href={`/account/orders/${orderId}`}
                  className="flex h-[52px] items-center justify-center rounded-full bg-brand-yellow text-[14px] font-bold uppercase tracking-wider text-black transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  View your order
                </Link>
              )}

              <Link
                href="/mixers"
                className="flex h-[52px] items-center justify-center rounded-full border border-[#e9c46a]/60 text-[14px] font-bold uppercase tracking-wider transition hover:border-[#a4161a] hover:bg-[#a4161a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Continue shopping
              </Link>
            </div>

            <p className="mt-7 text-[12px] text-white/55">
              Season’s cheers from BARCRAFT™ 🥂
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}