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
    <span className={`inline-block border px-2 py-[3px] text-[11px] font-bold uppercase tracking-wider ${stage.tone}`}>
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

export function OrdersView() {
  const { ready, token, logout } = useSignedIn("/account/orders");
  const placed = useSearchParams().get("placed") === "1";
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready || !token) return;
    let cancelled = false;
    getOrders(token, { page, limit: 10 })
      .then((result) => !cancelled && setData(result))
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) logout();
        else setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, token, page, logout]);

  if (!ready) return null;

  const orders = data?.orders || [];

  return (
    <div className="mx-auto max-w-[900px] font-sf-pro text-white">
      <Link href="/account" className="text-[14px] text-white/60 hover:text-white">
        ← My account
      </Link>
      <div className="mt-3">
        <Title>My orders</Title>
      </div>

      {placed && (
        <p className="mt-6 border border-green-300/50 bg-green-400/10 p-4 text-[15px] text-green-200">
          Thank you! Your order has been placed.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-6 border border-red-400/60 bg-red-500/10 p-4 text-[15px] text-red-200">
          {error}
        </p>
      )}

      {!data && !error ? (
        <p className="mt-8 text-[15px] text-white/70">Loading your orders…</p>
      ) : data && orders.length === 0 ? (
        <div className="mt-8 flex flex-col items-start gap-4">
          <p className="text-[17px] text-white/70">You haven&apos;t placed any orders yet.</p>
          <Link
            href="/mixers"
            className="border border-brand-yellow bg-brand-yellow px-6 py-3 text-[14px] font-semibold uppercase tracking-wider text-black transition hover:bg-transparent hover:text-brand-yellow"
          >
            Shop mixers
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.id}`}
                className={`block border p-5 transition hover:border-brand-yellow ${
                  unpaid(order) ? "border-white/10 opacity-70" : "border-white/20"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[16px] font-semibold">Order {order.orderNumber}</p>
                    <p className="mt-1 text-[13px] text-white/60">{date(order.createdAt)}</p>
                  </div>
                  <StageBadge order={order} />
                </div>
                <p className="mt-3 text-[14px] text-white/80">
                  {(order.items || [])
                    .map((item) => `${itemName(item.productName)} (${item.size || ""}) × ${item.quantity}`)
                    .join(", ")}
                </p>
                <p className="mt-2 text-[15px] font-semibold">
                  {amount(order.totalAmount)}
                  <span className="ml-2 text-[13px] font-normal text-white/60">
                    {order.paymentMethod === "COD" ? "Cash on delivery" : "Paid online"} ·{" "}
                    {PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus}
                  </span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {data?.totalPages > 1 && (
        <div className="mt-8 flex items-center gap-4 text-[14px]">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="cursor-pointer border border-white/40 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-white/60">
            Page {data.page} of {data.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="cursor-pointer border border-white/40 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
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
    <div className="mx-auto max-w-[900px] font-sf-pro text-white">
      <Link href="/account/orders" className="text-[14px] text-white/60 hover:text-white">
        ← My orders
      </Link>

      {placed && order && !unpaid(order) && (
        <p className="mt-6 border border-green-300/50 bg-green-400/10 p-4 text-[15px] text-green-200">
          Thank you! Your order {order.orderNumber} has been placed.
        </p>
      )}
      {notice && (
        <p className="mt-6 border border-green-300/50 bg-green-400/10 p-4 text-[15px] text-green-200">{notice}</p>
      )}
      {error && (
        <p role="alert" className="mt-6 border border-red-400/60 bg-red-500/10 p-4 text-[15px] text-red-200">
          {error}
        </p>
      )}

      {!order ? (
        !error && <p className="mt-8 text-[15px] text-white/70">Loading your order…</p>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Title>Order</Title>
              <p className="mt-2 text-[16px] font-semibold">
                {order.orderNumber} <span className="font-normal text-white/60">· {date(order.createdAt)}</span>
              </p>
            </div>
            <StageBadge order={order} />
          </div>

          {(order.courierName || order.awbCode) && (
            <p className="mt-4 text-[14px] text-white/80">
              Shipped with {order.courierName || "our courier"}
              {order.awbCode && <> · Tracking number <strong>{order.awbCode}</strong></>}
            </p>
          )}

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_320px]">
            <section className="border border-white/15 p-5">
              <h2 className="text-[13px] font-bold uppercase tracking-wider text-white/60">Items</h2>
              <ul className="mt-3 divide-y divide-white/10">
                {(order.items || []).map((item) => (
                  <li key={item.id} className="flex gap-3 py-3">
                    <div className="relative h-[72px] w-[58px] shrink-0 overflow-hidden bg-white/5">
                      {(item.variant?.image || item.product?.featuredimg) && (
                        <Image
                          src={item.variant?.image || item.product.featuredimg}
                          alt={item.productName}
                          fill
                          sizes="58px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/mixers/${toMixerSlug(item.productName)}`}
                        className="block truncate text-[15px] font-semibold hover:text-brand-yellow"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-[13px] text-white/60">
                        {item.size} · {amount(item.priceAtPurchase)} × {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-[15px] font-semibold">
                      {amount(Number(item.priceAtPurchase) * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <div className="space-y-5">
              <section className="border border-white/15 p-5">
                <h2 className="text-[13px] font-bold uppercase tracking-wider text-white/60">Payment</h2>
                <dl className="mt-3 space-y-2 text-[14px]">
                  <Line label="Subtotal" value={amount(order.subtotal)} />
                  {Number(order.discountAmount) > 0 && (
                    <Line label={`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`} value={`−${amount(order.discountAmount)}`} />
                  )}
                  <Line
                    label={order.paymentMethod === "COD" ? "COD fee" : "Delivery"}
                    value={Number(order.shippingCost) ? amount(order.shippingCost) : "Free"}
                  />
                  <div className="flex justify-between border-t border-white/10 pt-2 text-[16px] font-bold">
                    <dt>Total</dt>
                    <dd>{amount(order.totalAmount)}</dd>
                  </div>
                  {order.paymentMethod === "COD" && (
                    <>
                      <Line label="Paid online (advance)" value={amount(order.advanceAmount)} />
                      <Line label="To pay on delivery" value={amount(order.remainingAmount)} />
                    </>
                  )}
                  <p className="pt-1 text-[13px] text-white/60">
                    {order.paymentMethod === "COD" ? "Cash on delivery" : "Paid online"} ·{" "}
                    {PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus}
                  </p>
                </dl>
              </section>

              <section className="border border-white/15 p-5">
                <h2 className="text-[13px] font-bold uppercase tracking-wider text-white/60">Delivery address</h2>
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
                  className="h-[48px] w-full cursor-pointer border border-white/40 text-[14px] font-semibold uppercase tracking-wider transition hover:border-red-300 hover:text-red-300 disabled:cursor-wait disabled:opacity-50"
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
