import Link from "next/link";

const COLORS = ["#f5d27a", "#fff3cf", "#ff5d8f", "#6fd3ff", "#b794ff"];

// Fixed values (not random) so server and client render the same markup.
const CONFETTI = Array.from({ length: 32 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  width: 4 + (i % 3) * 2,
  color: COLORS[i % COLORS.length],
  duration: `${8 + (i % 7)}s`,
  delay: `-${(i * 1.3) % 12}s`,
}));

const FIREWORKS = [
  { top: "14%", left: "12%", color: "#f5d27a", delay: "0s" },
  { top: "22%", left: "86%", color: "#ff5d8f", delay: "1.1s" },
  { top: "70%", left: "8%", color: "#6fd3ff", delay: "1.8s" },
  { top: "76%", left: "90%", color: "#b794ff", delay: "0.6s" },
];

// guest: no account, so there is no order page to link to
export default function PaymentSuccess({ order, guest = false }) {
  const orderNumber = order?.orderNumber || order?.id || "Confirmed";
  const orderId = order?.id;

  return (
    <div className="relative isolate flex min-h-[80vh] items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#2a1f63_0%,#110f33_45%,#05050f_100%)] px-4 py-16 font-sf-pro text-white">
      <style>{`
        @keyframes ny-confetti { from { transform: translateY(-10vh) rotate(0deg); } to { transform: translateY(110vh) rotate(720deg); } }
        @keyframes ny-burst { 0% { transform: scale(.1); opacity: 0; } 25% { opacity: 1; } 70%, 100% { transform: scale(1); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) {
          .ny-confetti, .ny-firework { display: none; }
        }
      `}</style>

      {/* Fireworks and confetti */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {FIREWORKS.map((fw, i) => (
          <div key={i} className="absolute" style={{ top: fw.top, left: fw.left }}>
            <div
              className="ny-firework relative"
              style={{ animation: `ny-burst 2.8s ease-out ${fw.delay} infinite both` }}
            >
              {Array.from({ length: 12 }, (_, ray) => (
                <span
                  key={ray}
                  className="absolute left-0 top-0 h-7 w-[2px] rounded-full"
                  style={{
                    background: `linear-gradient(to bottom, ${fw.color}, transparent)`,
                    transformOrigin: "50% 0",
                    transform: `rotate(${ray * 30}deg) translateY(36px)`,
                  }}
                />
              ))}
            </div>
          </div>
        ))}

        {CONFETTI.map((piece, i) => (
          <span
            key={i}
            className="ny-confetti absolute top-0 rounded-[1px] opacity-80"
            style={{
              left: piece.left,
              width: piece.width,
              height: piece.width * 1.8,
              background: piece.color,
              animation: `ny-confetti ${piece.duration} linear ${piece.delay} infinite`,
            }}
          />
        ))}
      </div>

      <div className="w-full max-w-[520px]">
        <div className="overflow-hidden rounded-[28px] border border-[#f5d27a]/40 bg-[#0d0b26]/90 text-center shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
          {/* Midnight header */}
          <div className="bg-[linear-gradient(160deg,#3b2a86_0%,#1a1450_100%)] px-6 pb-14 pt-10">
            <h1 className="font-movault text-[40px] uppercase leading-tight text-[#fff3cf] sm:text-[50px]">
              Happy New Year!
            </h1>
            <p className="font-movault text-[64px] leading-none text-[#f5d27a] sm:text-[80px]">
              2027
            </p>
            <p className="mt-3 text-[15px] font-semibold text-white">
              Your payment was successful
            </p>
          </div>

          {/* Check mark inside a clock ring */}
          <div className="relative mx-auto -mt-10 flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#f5d27a] bg-[#1a1450]">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="absolute h-1.5 w-[2px] bg-[#f5d27a]"
                style={{ transform: `rotate(${i * 30}deg) translateY(-31px)` }}
              />
            ))}
            <svg aria-hidden="true" className="h-10 w-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M5 12.5L10 17L20 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="px-6 pb-10 pt-6 sm:px-10">
            <p className="text-[15px] leading-7 text-white/75">
              Thank you! Your order is confirmed and we’re getting it ready.
              Here’s to new beginnings and a sparkling year ahead 🎉
            </p>

            {/* Party ticket with order details */}
            <dl className="mt-7 rounded-2xl border-2 border-dashed border-[#1a1450]/30 bg-[#fff3cf] p-5 text-left text-[#1a1450]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[13px] opacity-70">🎊 Order number</dt>
                <dd className="break-all text-[14px] font-semibold">#{orderNumber}</dd>
              </div>

              {order?.total != null && (
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#1a1450]/15 pt-4">
                  <dt className="text-[13px] opacity-70">Order total</dt>
                  <dd className="text-[18px] font-bold">
                    ₹{Number(order.total).toLocaleString("en-IN")}
                  </dd>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#1a1450]/15 pt-4">
                <dt className="text-[13px] opacity-70">Payment status</dt>
                <dd className="rounded-full bg-[#17643f] px-3 py-1 text-[12px] font-semibold text-white">
                  Successful
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-col gap-3">
              {orderId && !guest && (
                <Link
                  href={`/account/orders/${orderId}`}
                  className="flex h-[52px] items-center justify-center rounded-full bg-brand-yellow text-[14px] font-bold uppercase tracking-wider text-black transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  View your order
                </Link>
              )}

              <Link
                href="/mixers"
                className="flex h-[52px] items-center justify-center rounded-full border border-[#f5d27a]/60 text-[14px] font-bold uppercase tracking-wider transition hover:bg-[#f5d27a] hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Continue shopping
              </Link>
            </div>

            <p className="mt-7 text-[12px] text-white/55">
              New Year cheers from BARCRAFT™ 🥂
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}