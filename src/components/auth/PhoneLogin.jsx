"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";

const SEND_OTP_URL = "/api/auth/send-otp"; 
const VERIFY_OTP_URL = "/api/auth/verify-otp"; 

async function post(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong. Please try again.");
  return data;
}

const INPUT = "h-[52px] w-full rounded-xl border border-white/25 bg-black px-4 text-[18px] text-white outline-none placeholder:text-white/30 focus:border-brand-yellow";
const BUTTON = "h-[52px] w-full cursor-pointer rounded-full bg-brand-yellow text-[14px] font-bold uppercase tracking-wider text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40";
const LINK = "cursor-pointer text-[13px] text-white/60 underline-offset-4 hover:text-white hover:underline disabled:cursor-default disabled:no-underline disabled:opacity-50";

function LoginForm() {
  const auth = useAuth();
  const router = useRouter();
  const requested = useSearchParams().get("next");
  const next = requested && /^\/(?![/\\])/.test(requested) ? requested : "/account";

  const [step, setStep] = useState("mobile");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (auth.ready && auth.customer) router.replace(next);
  }, [auth.ready, auth.customer, next, router]);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const run = async (task) => {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const sendOtp = () =>
    run(async () => {
      await post(SEND_OTP_URL, { mobile });
      setOtp("");
      setStep("otp");
      setWait(30);
    });

  const verify = () =>
    run(async () => {
      const data = await post(VERIFY_OTP_URL, { mobile, otp });
      // CHANGE THIS to the method in your AuthProvider that saves the session
      await auth.setSession(data);
      router.replace(next);
    });

  const validMobile = /^[6-9]\d{9}$/.test(mobile);
  const isMobile = step === "mobile";

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12 font-sf-pro text-white">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (busy) return;
          if (isMobile && validMobile) sendOtp();
          if (!isMobile && otp.length === 6) verify();
        }}
        className="w-full max-w-[420px] rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8"
      >
        <h1 className="font-movault text-[48px] uppercase leading-none text-brand-yellow">Sign in</h1>
        <p className="mt-3 text-[15px] text-white/65">
          {isMobile ? "We’ll send a one-time code to your mobile." : `Enter the 6-digit code sent to +91 ${mobile}.`}
        </p>

        <label htmlFor={step} className="mb-2 mt-7 block text-[13px] font-semibold text-white/80">
          {isMobile ? "Mobile number" : "One-time code"}
        </label>

        {isMobile ? (
          <div className="flex gap-2">
            <span className="flex h-[52px] items-center rounded-xl border border-white/25 px-4 text-[16px] text-white/70">+91</span>
            <input
              key="mobile"
              id="mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              placeholder="10-digit number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
              className={INPUT}
              autoFocus
            />
          </div>
        ) : (
          <input
            key="otp"
            id="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="••••••"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className={`${INPUT} text-center tracking-[12px]`}
            autoFocus
          />
        )}

        {error && <p role="alert" className="mt-3 text-[14px] text-red-300">{error}</p>}

        <button type="submit" disabled={busy || (isMobile ? !validMobile : otp.length !== 6)} className={`${BUTTON} mt-6`}>
          {busy ? "Please wait…" : isMobile ? "Send code" : "Verify and sign in"}
        </button>

        {!isMobile && (
          <div className="mt-4 flex justify-between gap-3">
            <button type="button" className={LINK} disabled={busy} onClick={() => { setStep("mobile"); setError(""); }}>
              Change number
            </button>
            <button type="button" className={LINK} disabled={busy || wait > 0} onClick={sendOtp}>
              {wait > 0 ? `Resend in ${wait}s` : "Resend code"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}