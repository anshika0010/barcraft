import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import { buildMetadata, LOGO_IMAGE } from "@/lib/seo";

export const metadata = buildMetadata({
  title: { absolute: "BarCraft Shipping & Returns Policy | Delivery & Returns" },
  description:
    "BarCraft shipping and returns: order processing times, delivery estimates, tracking, international shipping, damaged parcels and how to return an order.",
  path: "/shipping-policy",
  image: LOGO_IMAGE,
  noIndex: true,
});

const LAST_UPDATED = "21 November 2026";
const CONTACT_EMAIL = "barcraft_social@tcc-international.com";

const linkClass =
  "text-brand-yellow underline underline-offset-4 hover:text-white";

const contactLink = (
  <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
    {CONTACT_EMAIL}
  </a>
);

const SECTIONS = [
  {
    title: "Order processing time",
    list: [
      "All orders are processed within 1 to 3 business days.",
      "Orders are not shipped or delivered on weekends or holidays.",
      "During periods of high order volume, shipments may be delayed by a few days. If your order faces a significant delay, we'll reach out by email or telephone.",
    ],
  },
  {
    title: "Shipping rates & delivery estimates",
    body: [
      "We pride ourselves on fast fulfilment so you can get your mixers without the wait.",
    ],
    list: [
      "Standard shipping time: 2 to 5 business days.",
      "Shipping costs are calculated and displayed at checkout, with free standard shipping on qualifying orders above the free-delivery threshold shown in your cart.",
      "Delivery can occasionally be delayed by weather, carrier issues or peak holiday seasons.",
    ],
  },
  {
    title: "Shipment confirmation & order tracking",
    body: [
      "You'll receive a shipment confirmation email as soon as your order ships, including your tracking number. Tracking numbers activate within 24 hours, so you can follow your package until it arrives.",
    ],
  },
  {
    title: "Damages & lost packages",
    body: [
      "BarCraft is not liable for products damaged or lost in transit, but we still want you to have a great experience.",
    ],
    list: [
      "If your order arrives damaged, contact the shipping carrier or our support team to file a claim.",
      "Please keep all packaging materials and damaged goods until your claim is resolved.",
      <>For assistance, reach us at {contactLink}.</>,
    ],
  },
  {
    title: "Incorrect shipping addresses",
    body: [
      "Customers are responsible for entering an accurate shipping address at checkout. BarCraft cannot be held responsible for packages sent to an incorrect address provided by the buyer.",
      "If a package is returned to us due to an incorrect address, the customer is responsible for any additional shipping fees to resend the order.",
    ],
  },
  {
    title: "International shipping",
    body: [
      "We ship internationally. Standard shipping times (2 to 5 business days) apply to domestic orders only; international shipments typically take 7 to 21 business days.",
      "Your order may be subject to import duties and taxes, including VAT, applied once it reaches your destination country. BarCraft is not responsible for these charges.",
    ],
  },
  {
    title: "How to initiate a return",
    list: [
      <>
        <strong>Contact us.</strong> Email {contactLink} with your order number
        and the reason for your return.
      </>,
      <>
        <strong>Get approved.</strong> Once approved, we&apos;ll send a Return
        Merchandise Authorization (RMA) number with instructions on where to
        send your package.
      </>,
      <>
        <strong>Pack and ship.</strong> Securely pack the unopened items and
        clearly write the RMA number on the outside of the package.
      </>,
    ],
    after: [
      "Please note: return shipping costs are the customer's responsibility unless the return is due to our error, and shipping costs are non-refundable. We recommend using a trackable service or shipping insurance, as we can't guarantee receipt of returned items.",
      <>
        For the return window, which items can be returned, exchanges and
        refunds, see our{" "}
        <Link href="/return-policy" className={linkClass}>
          Return &amp; Exchange Policy
        </Link>
        .
      </>,
    ],
  },
  {
    title: "Questions about your shipment?",
    body: [
      <>
        If you have any questions or concerns about your order&apos;s shipping
        status, our customer support team is happy to help. Email us at{" "}
        {contactLink}.
      </>,
    ],
  },
];

export default function ShippingPolicyPage() {
  return (
    <LegalPage
      title="Shipping & Returns."
      intro="Crafted cocktail mixers delivered securely to your door. Everything you need to know about processing times, tracking, international delivery and how to return an order."
      lastUpdated={LAST_UPDATED}
      sections={SECTIONS}
    />
  );
}
