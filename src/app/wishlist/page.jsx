import Navbar from "@/components/Navbar";
import Footer from "@/components/home/Footer";
import WishlistView from "@/components/shop/WishlistView";

// Personal to each visitor, so kept out of search results
export const metadata = {
  title: "Wishlist",
  robots: { index: false, follow: true },
};

export default function WishlistPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-black px-4 pb-20 pt-[110px] sm:px-6 lg:px-[28px] lg:pt-[140px]">
        <WishlistView />
      </main>
      <Footer />
    </>
  );
}
