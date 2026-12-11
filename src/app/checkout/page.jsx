import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/home/Footer";
import CheckoutView from "@/components/shop/CheckoutView";

// Personal to each visitor, so kept out of search results
export const metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-black px-4 pb-20 pt-[110px] sm:px-6 lg:px-[28px] lg:pt-[140px]">
        {/* CheckoutView reads ?buy=now from the URL */}
        <Suspense fallback={null}>
          <CheckoutView />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
