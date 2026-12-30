"use client";

import OtpInput from "@/components/auth/OtpInput";
import { OTP_LENGTH, isMobileNumber, tenDigits, useOtp } from "@/components/auth/useOtp";
import { verifyCheckoutOtp } from "@/lib/store";

const BUTTON =
  "h-[48px] shrink-0 cursor-pointer border border-brand-yellow px-5 text-[13px] font-bold uppercase tracking-wider text-brand-yellow transition hover:bg-brand-yellow hover:text-black disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-brand-yellow";
const LINK =
  "cursor-pointer text-[13px] font-semibold text-brand-yellow underline-offset-2 hover:underline disabled:cursor-default disabled:text-white/50 disabled:no-underline";

// "Verify number" under the mobile field in guest checkout.
// verified: is the number in the field already verified; onVerified({ phone, token })
export default function PhoneVerify({ mobile, verified, onVerified }) {
  const otp = useOtp("checkout");
  const phone = tenDigits(mobile);

  if (verified) {
    return (
      <p role="status" className="flex items-center gap-2 text-[14px] font-semibold text-[#25D366]">
        <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M5 12.5L10 17L20 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        +91 {phone} verified
      </p>
    );
  }

  const error = otp.error && (
    <p role="alert" id="checkout-otp-error" className="mt-[6px] text-[13px] text-red-300">
      {otp.error}
    </p>
  );

  // Not sent yet, or they edited the number after we sent the code
  if (otp.sentTo !== phone || !phone) {
    return (
      <div>
        <button
          type="button"
          className={BUTTON}
          disabled={Boolean(otp.busy) || !isMobileNumber(mobile)}
          onClick={() => otp.send(mobile)}
        >
          {otp.busy === "send" ? "Sending OTP…" : "Verify number"}
        </button>
        {error || (
          <p className="mt-[6px] text-[12px] text-white/50">We&apos;ll send a one-time code by SMS.</p>
        )}
      </div>
    );
  }

  const verify = () => {
    if (otp.otp.length !== OTP_LENGTH) return;
    otp.verify(async (code) => {
      const result = await verifyCheckoutOtp(code);
      otp.reset();
      onVerified({ phone: code.phone, token: result.phoneVerificationToken });
    });
  };

  return (
    <div>
      <label htmlFor="checkout-otp" className="mb-[6px] block text-[13px] font-semibold text-white/80">
        Enter the {OTP_LENGTH}-digit OTP sent to +91 {otp.sentTo}
      </label>
      <div className="flex gap-3">
        <OtpInput
          id="checkout-otp"
          value={otp.otp}
          onChange={otp.setOtp}
          onEnter={verify}
          disabled={otp.busy === "verify"}
          error={otp.error}
        />
        <button
          type="button"
          className={BUTTON}
          disabled={Boolean(otp.busy) || otp.otp.length !== OTP_LENGTH}
          onClick={verify}
        >
          {otp.busy === "verify" ? "Verifying…" : "Verify"}
        </button>
      </div>
      {error}
      <button
        type="button"
        className={`${LINK} mt-2`}
        disabled={Boolean(otp.busy) || otp.wait > 0}
        onClick={otp.resend}
      >
        {otp.busy === "resend" ? "Sending…" : otp.wait > 0 ? `Resend OTP in ${otp.wait}s` : "Resend OTP"}
      </button>
    </div>
  );
}
