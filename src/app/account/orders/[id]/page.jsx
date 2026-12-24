import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/home/Footer";
import { OrderDetailView } from "@/components/account/OrdersView";

// Personal to each customer, so kept out of search results
export const metadata = {
  title: "Order details",
  robots: { index: false, follow: false },
};

export default function OrderPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-black px-4 pb-20 pt-[110px] sm:px-6 lg:px-[28px] lg:pt-[140px]">
        {/* OrderDetailView reads the order id and ?placed=1 from the URL */}
        <Suspense fallback={null}>
          <OrderDetailView />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
