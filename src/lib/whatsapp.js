import { formatPrice } from "@/lib/pricing";

// Orders go through WhatsApp until online payment is set up
export const WHATSAPP_NUMBER = "919818754449";
export const WHATSAPP_DISPLAY = "+91 98187 54449";

// wa.me link that opens a chat with the message already typed
export const whatsappLink = (text) =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

// The WhatsApp message: items, totals and (once entered) the delivery address
export function orderMessage({ cart, subtotal, shipping, total, details }) {
  const lines = ["Hi BarCraft! I'd like to place an order:", ""];
  cart.forEach((line) => {
    lines.push(`• ${line.name} (${line.size}) x ${line.qty} = ${formatPrice(line.price * line.qty)}`);
  });
  lines.push("", `Subtotal: ${formatPrice(subtotal)}`);
  lines.push(`Delivery: ${shipping ? formatPrice(shipping) : "Free"}`);
  lines.push(`Total: ${formatPrice(total)}`);

  if (details) {
    const address = [details.address, details.landmark, details.city, `${details.state} ${details.pincode}`]
      .filter((part) => part && part.trim())
      .join(", ");
    lines.push("", "Deliver to:", details.name, address, `Phone: ${details.phone}`);
    if (details.email) lines.push(`Email: ${details.email}`);
  }
  return lines.join("\n");
}
