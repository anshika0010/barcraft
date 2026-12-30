"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Field } from "@/components/auth/AuthForm";
import OtpInput from "@/components/auth/OtpInput";
import { OTP_LENGTH, isMobileNumber, tenDigits, useOtp } from "@/components/auth/useOtp";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BUTTON =
  "h-[52px] w-full cursor-pointer bg-brand-yellow text-[15px] font-bold uppercase tracking-wider text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60";
const LINK =
  "cursor-pointer text-[13px] font-semibold text-brand-yellow underline-offset-2 hover:underline disabled:cursor-default disabled:text-white/50 disabled:no-underline";

// One form for signing in and creating an account, with a one-time code by SMS:
//   1. Mobile number -> login OTP. If the number has no account (backend: 404),
//   2. ask for their name (and optional email) -> signup OTP.
//   3. Enter the OTP -> signed in (the account is created on a signup OTP).
// If a signup finds the number already has an account (409), it sends a login OTP instead.
// The backend's "No account found, please sign up" (a 404 from a missing route isn't one)
const isNewNumber = (err) => err.status === 404 && /no account/i.test(err.message);

export default function PhoneLogin() {
  const { verifyOtp } = useAuth();
  const otp = useOtp("login");
  const [values, setValues] = useState({ name: "", phone: "", email: "" });
  const [errors, setErrors] = useState({});
  // true once we know this number is new and need their details
  const [newCustomer, setNewCustomer] = useState(false);

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (otp.error) otp.setError("");
  };

  const showErrors = (found) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(`auth-${first}`)?.focus();
    return Boolean(first);
  };

  const sendLogin = async () => {
    let newNumber = false;
    await otp.send(values.phone, {
      purpose: "login",
      quiet: (err) => (newNumber = isNewNumber(err)),
    });
    if (newNumber) {
      setNewCustomer(true);
      setTimeout(() => document.getElementById("auth-name")?.focus(), 0);
    }
  };

  const sendSignup = async () => {
    const result = await otp.send(values.phone, { purpose: "signup", quiet: (err) => err.status === 409 });
    // Already has an account after all: sign them in instead
    if (result.status === 409) {
      setNewCustomer(false);
      await sendLogin();
    }
  };

  const submitDetails = () => {
    const found = {};
    if (!isMobileNumber(values.phone)) found.phone = "Enter a 10-digit mobile number.";
    if (newCustomer) {
      if (values.name.trim().length < 2) found.name = "Enter your full name.";
      if (values.email.trim() && !EMAIL_RE.test(values.email.trim())) found.email = "Enter a valid email address.";
    }
    if (showErrors(found)) return;
    if (newCustomer) sendSignup();
    else sendLogin();
  };

  // AuthForm redirects once the session is saved
  const verify = () => {
    if (otp.otp.length !== OTP_LENGTH) return;
    otp.verify((code) =>
      verifyOtp(
        code.purpose === "signup"
          ? { ...code, name: values.name.trim(), email: values.email.trim() || undefined }
          : code
      )
    );
  };

  const formError = otp.error && (
    <p role="alert" id="auth-otp-error" className="border border-red-400/60 bg-red-400/10 px-4 py-3 text-[14px] text-red-200">
      {otp.error}
    </p>
  );

  if (otp.sentTo) {
    const signingUp = otp.purpose === "signup";
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          verify();
        }}
        noValidate
        className="mt-8 space-y-5 font-sf-pro"
      >
        {formError}
        <div>
          <label htmlFor="auth-otp" className="mb-[6px] block text-[13px] font-semibold text-white/80">
            Enter the {OTP_LENGTH}-digit OTP sent to +91 {otp.sentTo}
          </label>
          <OtpInput id="auth-otp" value={otp.otp} onChange={otp.setOtp} disabled={otp.busy === "verify"} error={otp.error} />
        </div>
        <button type="submit" disabled={Boolean(otp.busy) || otp.otp.length !== OTP_LENGTH} className={BUTTON}>
          {otp.busy === "verify" ? "Verifying…" : signingUp ? "Verify & create account" : "Verify & continue"}
        </button>
        <div className="flex justify-between gap-3">
          <button
            type="button"
            className={LINK}
            disabled={Boolean(otp.busy)}
            onClick={() => {
              otp.reset();
              setNewCustomer(false);
            }}
          >
            Change number
          </button>
          <button type="button" className={LINK} disabled={Boolean(otp.busy) || otp.wait > 0} onClick={otp.resend}>
            {otp.busy === "resend" ? "Sending…" : otp.wait > 0 ? `Resend OTP in ${otp.wait}s` : "Resend OTP"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submitDetails();
      }}
      noValidate
      className="mt-8 space-y-5 font-sf-pro"
    >
      {formError}
      <Field
        id="phone"
        label="Mobile number"
        hint={newCustomer ? undefined : "We'll send a one-time code by SMS."}
        error={errors.phone}
        action={
          newCustomer && (
            <button
              type="button"
              className={LINK}
              onClick={() => {
                setNewCustomer(false);
                setErrors({});
                setTimeout(() => document.getElementById("auth-phone")?.focus(), 0);
              }}
            >
              Change
            </button>
          )
        }
      >
        <input
          id="auth-phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="10-digit number"
          value={values.phone}
          readOnly={newCustomer}
          onChange={update("phone")}
        />
      </Field>

      {newCustomer && (
        <>
          <p className="border border-brand-yellow/50 bg-brand-yellow/10 px-4 py-3 text-[14px] leading-[1.5] text-white/90">
            New to BarCraft? We&apos;ll create your account for +91 {tenDigits(values.phone)}. Just tell us your name.
          </p>
          <Field id="name" label="Full name" error={errors.name}>
            <input id="auth-name" autoComplete="name" value={values.name} onChange={update("name")} />
          </Field>
          <Field id="email" label="Email (optional)" hint="For order updates." error={errors.email}>
            <input id="auth-email" type="email" autoComplete="email" value={values.email} onChange={update("email")} />
          </Field>
        </>
      )}

      <button type="submit" disabled={Boolean(otp.busy)} className={BUTTON}>
        {otp.busy === "send" ? "Sending OTP…" : "Send OTP"}
      </button>
    </form>
  );
}
