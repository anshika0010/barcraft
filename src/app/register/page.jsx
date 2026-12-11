import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/home/Footer";
import AuthForm from "@/components/auth/AuthForm";

// Account pages aren't useful search results
export const metadata = {
  title: "Create account",
  robots: { index: false, follow: true },
};

export default function RegisterPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-black px-4 pb-20 pt-[110px] sm:px-6 lg:px-[28px] lg:pt-[140px]">
        {/* AuthForm reads ?next= from the URL */}
        <Suspense fallback={null}>
          <AuthForm mode="register" />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
