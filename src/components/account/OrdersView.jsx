"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { formatPrice } from "@/lib/pricing";
import { toMixerSlug } from "@/lib/products";
import { cancelOrder, getOrder, getOrders } from "@/lib/store";

// "My orders" (list) and one order's page, from the store backend (/api/orders)

const STAGES = {
  pending: { label: "Payment pending", tone: "text-white/70 border-white/30" },
  placed: { label: "Placed", tone: "text-brand-yellow border-brand-yellow/60" },
  confirmed: { label: "Confirmed", tone: "text-brand-yellow border-brand-yellow/60" },
  ready_to_ship: { label: "Ready to ship", tone: "text-brand-yellow border-brand-yellow/60" },
  on_the_way: { label: "On the way", tone: "text-sky-300 border-sky-300/60" },
  delivered: { label: "Delivered", tone: "text-green-300 border-green-300/60" },
  cancelled: { label: "Cancelled", tone: "text-red-300 border-red-300/60" },
};

const PAYMENT_STATUS = {
  pending: "Not paid",
  paid: "Paid",
  partial_paid: "Advance paid",
  failed: "Payment failed",
  refunded: "Refunded",
};

const STEPS = [
  ["Payment", "💳"],
  ["Placed", "🧾"],
  ["Confirmed", "👍"],
  ["Ready to ship", "📦"],
  ["On the way", "🚚"],
  ["Delivered", "🎉"],
];

const STATUS_STEP = {
  pending: 1, placed: 1, order_placed: 1, processing: 1,
  confirmed: 2, order_confirmed: 2,
  ready_to_ship: 3, packed: 3,
  shipped: 4, dispatched: 4, on_the_way: 4, out_for_delivery: 4,
  delivered: 5,
};

const CARD = "rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.01] shadow-[0_20px_50px_rgba(0,0,0,0.35)]";
const HEADING = "text-[13px] font-bold uppercase tracking-wider text-white/60";
const PILL = "inline-block rounded-full bg-brand-yellow px-6 py-3 text-[12px] font-bold uppercase tracking-wider text-black transition hover:bg-white";
const PAGER = "rounded-full border border-white/20 px-5 py-2.5 transition hover:border-brand-yellow hover:text-brand-yellow disabled:cursor-not-allowed disabled:opacity-30";
const SUCCESS = "mt-6 rounded-xl border border-green-300/40 bg-green-400/10 p-4 text-[15px] text-green-200";
const ERROR = "mt-6 rounded-xl border border-red-400/50 bg-red-500/10 p-4 text-[15px] text-red-200";

const amount = (value) => formatPrice(Number(value) || 0);
const date = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";
const stageOf = (order) => STAGES[order.displayStage] || STAGES[order.status] || STAGES.placed;
// An order started at checkout but never paid
const unpaid = (order) => order.status === "pending" && ["pending", "failed"].includes(order.paymentStatus);
const canCancel = (order) => ["pending", "confirmed"].includes(order.status);
// "BarCraft Mojito Mixer" -> "Mojito"
const itemName = (name = "") => name.replace(/^((barcraft|bacraft)\s+)+/i, "").replace(/\s+mixer$/i, "");

const normalizeStatus = (status = "") => String(status).toLowerCase().trim().replace(/[\s-]+/g, "_");
const isCancelled = (order) =>
  ["cancelled", "canceled"].includes(normalizeStatus(order.status || order.orderStatus));
const paymentTone = (status) =>
  ["paid", "partial_paid"].includes(status)
    ? "text-green-400"
    : status === "refunded"
      ? "text-sky-300"
      : "text-red-400";

const DELIVERY_DAYS = 5;

// Shown only while the order's status is "Confirmed": order date + 5 days
function EstimatedDelivery({ order, className = "" }) {
  const status = normalizeStatus(order.displayStage || order.status);
  if (!["confirmed", "order_confirmed"].includes(status) || unpaid(order) || !order.createdAt) return null;

  const eta = new Date(order.createdAt);
  eta.setDate(eta.getDate() + DELIVERY_DAYS);

  return (
    <p className={`text-[14px] text-white/70 ${className}`}>
      📅 Estimated delivery:{" "}
      <strong className="text-brand-yellow">
        {eta.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
      </strong>
    </p>
  );
}

function getOrderStage(order) {
  if (unpaid(order) || ["pending", "created", "initiated", "unpaid"].includes(normalizeStatus(order.paymentStatus))) {
    return 0;
  }
  const status = normalizeStatus(order.status || order.orderStatus || order.deliveryStatus);
  return STATUS_STEP[status] ?? 1;
}

// Signed-in pages: wait for the session, send signed-out visitors to sign in
function useSignedIn(next) {
  const { ready, customer, token, logout } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (ready && !customer) router.replace(`/login?next=${encodeURIComponent(next)}`);
  }, [ready, customer, next, router]);
  return { ready: ready && Boolean(customer), token, logout };
}

function StageBadge({ order }) {
  const stage = unpaid(order) ? { label: "Payment not completed", tone: "text-white/60 border-white/30" } : stageOf(order);
  return (
    <span className={`inline-block rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${stage.tone}`}>
      {stage.label}
    </span>
  );
}

function Title({ children }) {
  return (
    <h1 className="font-movault text-[48px] uppercase leading-none text-brand-yellow sm:text-[64px] lg:text-[80px]">
      {children}
    </h1>
  );
}


function Tracker({ order }) {
  if (isCancelled(order)) {
    return (
      <p className="rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-[13px] font-semibold text-red-300">
        This order was cancelled.
      </p>
    );
  }
  const current = getOrderStage(order);

  return (
    <ol className="flex items-start">
      {STEPS.map(([label, icon], i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className="relative flex min-w-0 flex-1 flex-col items-center gap-2 text-center"
          >
            {i < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-[calc(50%+16px)] top-[13px] h-[2px] w-[calc(100%-32px)] sm:left-[calc(50%+18px)] sm:top-[17px] sm:w-[calc(100%-36px)] ${done ? "bg-brand-yellow" : "bg-white/15"}`}
              />
            )}
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[12px] sm:h-9 sm:w-9 sm:text-[15px] ${
                done
                  ? "border-brand-yellow bg-brand-yellow font-bold text-black"
                  : active
                    ? "border-brand-yellow bg-brand-yellow/15 ring-2 ring-brand-yellow/20 sm:ring-4"
                    : "border-white/20 opacity-40 grayscale"
              }`}
            >
              {done ? "✓" : icon}
            </span>
            <span className={`text-[9px] font-semibold leading-tight min-[400px]:text-[10px] sm:text-[12px] ${active ? "text-brand-yellow" : done ? "text-white/80" : "text-white/45"}`}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function OrderCard({ order }) {
  return (
    <article className={`${CARD} transition hover:border-brand-yellow/50`}>
      <header className="flex flex-wrap items-start justify-between gap-4 p-5 sm:px-6">
        <div>
          <h2 className="text-[18px] font-bold">#{order.orderNumber}</h2>
          <p className="mb-2 text-[12px] text-white/50">Ordered {date(order.createdAt)}</p>
          <StageBadge order={order} />
        </div>
        <div className="text-right">
          <p className="text-[24px] font-bold text-brand-yellow">{amount(order.totalAmount)}</p>
          <p className="text-[12px] text-white/50">
            {order.paymentMethod === "COD" ? "Cash on Delivery" : "Online"}
            {" · "}
            <span className={`font-semibold ${paymentTone(order.paymentStatus)}`}>
              {PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus}
            </span>
          </p>
        </div>
      </header>

      <div className="mx-3 rounded-xl bg-black/30 px-1 py-4 sm:mx-6 sm:px-4 sm:py-5">
        <Tracker order={order} />
      </div>
      <EstimatedDelivery order={order} className="px-5 pt-4 sm:px-6" />

      <footer className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6">
        <ul className="flex min-w-0 flex-wrap gap-2">
          {(order.items || []).map((item, i) => (
            <li key={item.id || i} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[12px]">
              <span className="font-semibold">{itemName(item.productName)}</span>
              <span className="text-white/50">
                {item.size ? ` ${item.size}` : ""} × {item.quantity}
              </span>
            </li>
          ))}
        </ul>
        <Link href={`/account/orders/${order.id}`} className={PILL}>
          View details
        </Link>
      </footer>
    </article>
  );
}

export function OrdersView() {
  const { ready, token, logout } = useSignedIn("/account/orders");
  const placed = useSearchParams().get("placed") === "1";
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ready || !token) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    getOrders(token, { page, limit: 10 })
      .then((result) => !cancelled && setData(result))
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) logout();
        else setError(err.message);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [ready, token, page, logout]);

  if (!ready) return null;

  const orders = data?.orders || [];

  return (
    <div className="mx-auto max-w-[1050px] px-4 pb-16 font-sf-pro text-white sm:px-6">
      <Link href="/account" className="text-[13px] text-white/50 hover:text-white">
        ← My Account
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Title>My Orders</Title>
          <p className="mt-2 text-[14px] text-white/50">Track and manage all your BARCRAFT orders.</p>
        </div>
        <Link href="/mixers" className={PILL}>
          Continue shopping
        </Link>
      </div>

      {placed && <p className={SUCCESS}>🎉 Order placed successfully! Thank you for shopping with BARCRAFT.</p>}
      {error && <p role="alert" className={ERROR}>{error}</p>}

      {!data && loading ? (
        <div className="mt-9 space-y-4">
          {[1, 2].map((item) => (
            <div key={item} className="h-[260px] animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      ) : !data && !error ? (
        <p className="mt-8 text-[15px] text-white/70">Loading your orders…</p>
      ) : data && orders.length === 0 ? (
        <div className={`${CARD} mt-10 px-6 py-16 text-center`}>
          <p aria-hidden="true" className="text-[44px]">🍹</p>
          <h2 className="mt-4 text-xl font-semibold">No orders yet</h2>
          <p className="mb-7 mt-2 text-[14px] text-white/50">Your orders will appear here once you make a purchase.</p>
          <Link href="/mixers" className={PILL}>
            Shop mixers
          </Link>
        </div>
      ) : (
        <div className="mt-9 space-y-5">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}

      {data?.totalPages > 1 && (
        <div className="mt-9 flex flex-wrap items-center justify-center gap-5 text-[13px]">
          <button type="button" className={PAGER} disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>
            ← Previous
          </button>
          <span className="text-white/60">
            Page {data.page} of {data.totalPages}
          </span>
          <button type="button" className={PAGER} disabled={page >= data.totalPages || loading} onClick={() => setPage((p) => p + 1)}>
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

export function OrderDetailView() {
  const { id } = useParams();
  const { ready, token, logout } = useSignedIn(`/account/orders/${id}`);
  const placed = useSearchParams().get("placed") === "1";
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!ready || !token) return;
    let cancelled = false;
    getOrder(token, id)
      .then((result) => !cancelled && setOrder(result))
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) logout();
        else setError(err.status === 404 ? "We couldn't find this order." : err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, token, id, logout]);

  if (!ready) return null;

  const cancel = async () => {
    const paidOnline = ["paid", "partial_paid"].includes(order.paymentStatus);
    const question = paidOnline
      ? "Cancel this order? The amount you paid online will be refunded to your original payment method."
      : "Cancel this order?";
    if (!window.confirm(question)) return;
    setCancelling(true);
    setError("");
    try {
      const result = await cancelOrder(token, order.id);
      setOrder(await getOrder(token, order.id));
      setNotice(
        result.refund || paidOnline
          ? "Order cancelled. Your refund has been started and usually reaches you in 5–7 working days."
          : "Order cancelled."
      );
    } catch (err) {
      if (err.status === 401) logout();
      else setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-[900px] px-4 pb-16 font-sf-pro text-white">
      <Link href="/account/orders" className="text-[14px] text-white/60 hover:text-white">
        ← My orders
      </Link>

      {placed && order && !unpaid(order) && (
        <p className={SUCCESS}>Thank you! Your order {order.orderNumber} has been placed.</p>
      )}
      {notice && <p className={SUCCESS}>{notice}</p>}
      {error && <p role="alert" className={ERROR}>{error}</p>}

      {!order ? (
        !error && <p className="mt-8 text-[15px] text-white/70">Loading your order…</p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Title>Order</Title>
              <p className="mt-2 text-[16px] font-semibold">
                {order.orderNumber} <span className="font-normal text-white/60">· {date(order.createdAt)}</span>
              </p>
            </div>
            <StageBadge order={order} />
          </div>

          <div className={`${CARD} mt-6 px-2 py-4 sm:p-5`}>
            <Tracker order={order} />
            <EstimatedDelivery order={order} className="mt-5 px-2 sm:px-0" />
            {(order.courierName || order.awbCode) && (
              <p className="mt-5 border-t border-white/10 pt-4 text-[14px] text-white/80">
                🚚 Shipped with {order.courierName || "our courier"}
                {order.awbCode && <> · Tracking number <strong>{order.awbCode}</strong></>}
              </p>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_320px]">
            <section className={`${CARD} self-start p-5`}>
              <div className="flex items-center justify-between">
                <h2 className={HEADING}>Items</h2>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[12px] text-white/70">
                  Qty: {(order.items || []).reduce((sum, item) => sum + Number(item.quantity), 0)}
                </span>
              </div>
              <ul className="mt-4 space-y-3">
                {(order.items || []).map((item) => (
                  <li key={item.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-3">
                    <div className="relative h-[120px] w-[96px] shrink-0 overflow-hidden rounded-lg bg-white/5 sm:h-[150px] sm:w-[120px]">
                      {(item.variant?.image || item.product?.featuredimg) && (
                        <Image
                          src={item.variant?.image || item.product.featuredimg}
                          alt={item.productName}
                          fill
                          sizes="120px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/mixers/${toMixerSlug(item.productName)}`}
                        className="block text-[17px] font-bold hover:text-brand-yellow"
                      >
                        {item.productName}
                      </Link>
                      <p className="mt-1 text-[13px] text-white/60">Size: {item.size}</p>
                      <p className="text-[13px] text-white/60">
                        {amount(item.priceAtPurchase)} × {item.quantity}
                      </p>
                      <p className="mt-3 text-[20px] font-bold text-brand-yellow">
                        {amount(Number(item.priceAtPurchase) * item.quantity)}
                      </p>
                      <Link
                        href={`/mixers/${toMixerSlug(item.productName)}`}
                        className="mt-3 inline-block rounded-full border border-brand-yellow px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-brand-yellow transition hover:bg-brand-yellow hover:text-black"
                      >
                        View product
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <div className="space-y-5">
              <section className={`${CARD} p-5`}>
                <h2 className={HEADING}>Payment</h2>
                <dl className="mt-3 space-y-2 text-[14px]">
                  <Line label="Subtotal" value={amount(order.subtotal)} />
                  {Number(order.discountAmount) > 0 && (
                    <Line label={`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`} value={`−${amount(order.discountAmount)}`} />
                  )}
                  <Line
                    label={order.paymentMethod === "COD" ? "COD fee" : "Delivery"}
                    value={Number(order.shippingCost) ? amount(order.shippingCost) : "Free"}
                  />
                  <div className="flex justify-between border-t border-white/10 pt-3 text-[18px] font-bold text-brand-yellow">
                    <dt>Total</dt>
                    <dd>{amount(order.totalAmount)}</dd>
                  </div>
                  {order.paymentMethod === "COD" && (
                    <>
                      <Line label="Paid online (advance)" value={amount(order.advanceAmount)} />
                      <Line label="To pay on delivery" value={amount(order.remainingAmount)} />
                    </>
                  )}
                </dl>
                <p className="pt-3 text-[13px] text-white/60">
                  {order.paymentMethod === "COD" ? "Cash on delivery" : "Paid online"} ·{" "}
                  <span className={paymentTone(order.paymentStatus)}>
                    {PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus}
                  </span>
                </p>
              </section>

              <section className={`${CARD} p-5`}>
                <h2 className={HEADING}>Delivery address</h2>
                <p className="mt-3 text-[15px] font-semibold">{order.shippingFullName}</p>
                <p className="mt-1 text-[14px] leading-[1.45] text-white/80">
                  {[
                    order.shippingAddressLine1,
                    order.shippingAddressLine2,
                    order.shippingLandmark,
                    order.shippingCity,
                    `${order.shippingState || ""} ${order.shippingPincode || ""}`,
                  ]
                    .filter((part) => part && String(part).trim())
                    .join(", ")}
                  <br />
                  {order.shippingMobile}
                </p>
              </section>

              {canCancel(order) && (
                <button
                  type="button"
                  onClick={cancel}
                  disabled={cancelling}
                  className="h-[48px] w-full cursor-pointer rounded-full border border-white/40 text-[14px] font-semibold uppercase tracking-wider transition hover:border-red-300 hover:text-red-300 disabled:cursor-wait disabled:opacity-50"
                >
                  {cancelling ? "Cancelling…" : "Cancel order"}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Line({ label, value }) {
  return (
    <div className="flex justify-between">
      <dt className="text-white/70">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}