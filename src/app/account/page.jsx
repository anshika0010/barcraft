import Navbar from "@/components/Navbar";
import Footer from "@/components/home/Footer";
import AccountView from "@/components/auth/AccountView";

// Personal to each customer, so kept out of search results
export const metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-black px-4 pb-20 pt-[110px] sm:px-6 lg:px-[28px] lg:pt-[140px]">
        <AccountView />
      </main>
      <Footer />
    </>
  );
}
