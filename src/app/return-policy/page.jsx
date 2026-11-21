import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import { buildMetadata, LOGO_IMAGE } from "@/lib/seo";

export const metadata = buildMetadata({
  title: { absolute: "BarCraft Return & Exchange Policy | Returns, Exchanges & Refunds" },
  description:
    "BarCraft return and exchange policy: the 7-day return window, which mixers can be returned, damaged or incorrect items, exchanges and how refunds work.",
  path: "/return-policy",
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
    title: "Return window",
    body: [
      "You have 7 days to return an item from the date you received it. If 7 days have gone by since your delivery, unfortunately, we cannot offer you a refund or exchange.",
    ],
  },
  {
    title: "Eligibility for returns",
    body: [
      "Because our mixers are food and beverage products, health and safety rules mean we have strict guidelines for returned items:",
    ],
    list: [
      <>
        <strong>Unopened and sealed.</strong> Your item must be unused,
        unopened and in the exact same condition that you received it. The
        original safety seal must be intact.
      </>,
      <>
        <strong>Original packaging.</strong> The item must be in its original
        packaging.
      </>,
      <>
        <strong>Proof of purchase.</strong> Your item needs to have the receipt
        or proof of purchase (order number or confirmation email).
      </>,
    ],
  },
  {
    title: "Non-returnable items",
    body: [
      "For health and safety reasons, the following items cannot be returned or exchanged:",
    ],
    list: [
      "Products that have been opened, unsealed or used.",
      "Items marked as “Final Sale” or “Clearance”.",
      "Gift cards.",
    ],
  },
  {
    title: "Defective, damaged or incorrect items",
    list: [
      "If you received a defective, damaged or incorrect item (for example, the wrong flavour or bottle size), please contact us within 3 days of delivery.",
      "We will gladly replace the item or provide a full refund at no additional cost to you.",
      <>
        Please email us at {contactLink} with your order number and photos of
        the damaged or incorrect product so we can resolve the issue
        immediately.
      </>,
    ],
  },
  {
    title: "Exchanges",
    body: [
      "We only replace items if they are defective, damaged, or if you received the wrong product.",
      "If you accidentally ordered the wrong item and wish to exchange it for a different product, you must return the unopened, original item (following the return process below) and place a new order for the item you want.",
    ],
  },
  {
    title: "How to initiate a return",
    body: ["To start a return, please follow these steps:"],
    list: [
      <>
        <strong>Contact us.</strong> Email our support team at {contactLink}{" "}
        with your order number and the reason for the return.
      </>,
      <>
        <strong>Approval.</strong> If your return is approved, we will provide
        you with a Return Merchandise Authorization (RMA) number and
        instructions on where to send your package.
      </>,
      <>
        <strong>Pack and ship.</strong> Securely pack the unopened items and
        clearly write the RMA number on the outside of the package.
      </>,
    ],
    after: [
      "Important: you are responsible for paying your own shipping costs for returning your item, unless the return is due to our error. Shipping costs are non-refundable. We highly recommend using a trackable shipping service or purchasing shipping insurance, as we cannot guarantee that we will receive your returned item.",
    ],
  },
  {
    title: "Refunds",
    list: [
      "Once we receive your returned item, our team will inspect it to make sure it meets our return criteria (unopened and sealed).",
      "We will notify you of the status of your refund straight after inspecting the item.",
      "If your return is approved, we will initiate a refund to your original method of payment.",
      "You will receive the credit within 5 to 10 business days, depending on your bank or card issuer's policies.",
    ],
    after: [
      "Please note: original shipping fees are non-refundable and will be deducted from your total refund amount.",
    ],
  },
  {
    title: "Need help?",
    body: [
      <>
        If you have any questions about returning an item, email our customer
        support team at {contactLink}. For delivery times and tracking, see our{" "}
        <Link href="/shipping-policy" className={linkClass}>
          Shipping &amp; Returns policy
        </Link>
        .
      </>,
    ],
  },
];

export default function ReturnPolicyPage() {
  return (
    <LegalPage
      title="Return & Exchange Policy."
      intro="We're committed to bringing you crafted cocktail and mocktail mixers you'll love. If you're not entirely satisfied with your purchase, we're here to help. Please read this policy to understand your options for returns, exchanges and refunds."
      lastUpdated={LAST_UPDATED}
      sections={SECTIONS}
    />
  );
}
