// Razorpay Checkout (the payment popup), loaded only when someone pays
const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let loading;

export function loadRazorpay() {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser only"));
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = () =>
        window.Razorpay ? resolve(window.Razorpay) : reject(new Error("Razorpay didn't load"));
      script.onerror = () => {
        loading = undefined;
        script.remove();
        reject(new Error("Couldn't load the payment window. Check your connection and try again."));
      };
      document.body.appendChild(script);
    });
  }
  return loading;
}

// Opens the popup for an order from the backend ({ key, amount, currency, razorpayOrderId }).
// Resolves with Razorpay's response once paid. Rejects when the customer closes
// it: { dismissed: true }, with the last failure reason if an attempt failed
// (Razorpay keeps the popup open after a failure so they can try again).
export async function payWithRazorpay(order, { customer, address, description }) {
  const Razorpay = await loadRazorpay();

  return new Promise((resolve, reject) => {
    let lastFailure = "";
    const checkout = new Razorpay({
      key: order.key,
      amount: order.amount,
      currency: order.currency || "INR",
      order_id: order.razorpayOrderId,
      name: "BarCraft",
      description,
      image: `${window.location.origin}/nav/nav-logo.png`,
      prefill: {
        name: address?.fullName || customer?.name || "",
        email: customer?.email || address?.email || "",
        contact: address?.mobile || customer?.phone || "",
      },
      notes: { orderNumber: order.orderNumber },
      // See-through dark backdrop, so the popup sits over the checkout page
      // (Razorpay's default is solid white, which looks like a new page)
      theme: { color: "#FFD400", backdrop_color: "rgba(0, 0, 0, 0.7)" },
      handler: (response) => resolve(response),
      modal: {
        // Close only with the popup's own × (or Esc), not a stray click outside it
        backdropclose: false,
        escape: true,
        ondismiss: () =>
          reject(
            Object.assign(new Error(lastFailure || "Payment cancelled."), {
              dismissed: true,
              failed: Boolean(lastFailure),
            })
          ),
      },
    });

    checkout.on("payment.failed", (event) => {
      lastFailure = event?.error?.description || "Payment failed. Please try again.";
    });

    checkout.open();
  });
}
