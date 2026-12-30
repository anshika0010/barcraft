import { useEffect, useState } from "react";
import { resendOtp, sendOtp } from "@/lib/store";

export const OTP_LENGTH = 6;
const RESEND_AFTER = 30; // seconds

export const tenDigits = (value) => String(value || "").replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
export const isMobileNumber = (value) => /^[6-9]\d{9}$/.test(tenDigits(value));

// Send / resend / verify state for a phone OTP, shared by sign in, sign up and guest checkout.
// purpose: "login" | "signup" | "checkout". send() can switch it, e.g. from "login"
// to "signup" when the number has no account yet.
export function useOtp(initialPurpose) {
  const [purpose, setPurpose] = useState(initialPurpose);
  const [sentTo, setSentTo] = useState(""); // the number the current code went to, "" before sending
  const [otp, setOtpValue] = useState("");
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(""); // "send" | "resend" | "verify" while a request runs
  const [error, setError] = useState("");

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  // Returns { ok: true }, or { ok: false, status } with the HTTP status of the failure
  const run = async (name, task, { quiet = () => false } = {}) => {
    if (busy) return { ok: false, status: 0 };
    setBusy(name);
    setError("");
    try {
      await task();
      return { ok: true };
    } catch (err) {
      // quiet(err): failures the caller handles itself, so no error message is shown
      if (!quiet(err)) setError(err.message);
      return { ok: false, status: err.status ?? 0 };
    } finally {
      setBusy("");
    }
  };

  return {
    purpose,
    sentTo,
    otp,
    wait,
    busy,
    error,
    setError,
    setOtp: (value) => {
      setOtpValue(value.replace(/\D/g, "").slice(0, OTP_LENGTH));
      setError("");
    },
    // options.purpose: send for a different purpose; options.quiet(err): see run()
    send: (value, { purpose: nextPurpose = purpose, quiet } = {}) =>
      run(
        "send",
        async () => {
          const phone = tenDigits(value);
          await sendOtp({ phone, purpose: nextPurpose });
          setPurpose(nextPurpose);
          setOtpValue("");
          setSentTo(phone);
          setWait(RESEND_AFTER);
        },
        { quiet }
      ),
    resend: () =>
      run("resend", async () => {
        await resendOtp({ phone: sentTo, purpose });
        setOtpValue("");
        setWait(RESEND_AFTER);
      }),
    verify: (task) => run("verify", () => task({ phone: sentTo, otp, purpose })),
    // Back to entering the number
    reset: () => {
      setPurpose(initialPurpose);
      setSentTo("");
      setOtpValue("");
      setWait(0);
      setError("");
    },
  };
}
