"use client";

import Link from "next/link";
import { cloneElement, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { safeNext } from "@/lib/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Same checks as the backend, so most mistakes show up before the request
function validate(mode, values) {
  const errors = {};
  if (mode === "register" && values.name.trim().length < 2) errors.name = "Enter your full name.";
  if (!EMAIL_RE.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (mode === "register" && values.phone) {
    const digits = values.phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits)) errors.phone = "Enter a 10-digit mobile number.";
  }
  if (mode === "register") {
    if (values.password.length < 8) errors.password = "Use at least 8 characters.";
    else if (new TextEncoder().encode(values.password).length > 72) errors.password = "Use 72 characters or fewer.";
    if (values.confirm !== values.password) errors.confirm = "Passwords don't match.";
  } else if (!values.password) {
    errors.password = "Enter your password.";
  }
  return errors;
}

// mode: "login" | "register"
export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const { ready, customer, login, register } = useAuth();
  const router = useRouter();
  const nextParam = useSearchParams().get("next");
  const next = safeNext(nextParam);
  const [values, setValues] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Already signed in (or just signed in): go on to where they were heading
  useEffect(() => {
    if (ready && customer) router.replace(next);
  }, [ready, customer, next, router]);

  const update = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (formError) setFormError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(mode, values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`auth-${Object.keys(found)[0]}`)?.focus();
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      if (isRegister) {
        await register({
          name: values.name.trim(),
          email: values.email.trim(),
          // Phone is unique on the backend: send the 10 digits, or leave it out (never "")
          phone: values.phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "") || undefined,
          password: values.password,
        });
      } else {
        await login({ email: values.email.trim(), password: values.password });
      }
      // The effect above redirects once the session is saved
    } catch (err) {
      setFormError(err.message);
      setSubmitting(false);
    }
  };

  const switchHref = `${isRegister ? "/login" : "/register"}${nextParam ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="mx-auto w-full max-w-[460px] text-white">
      <h1 className="font-movault text-[48px] uppercase leading-none text-brand-yellow sm:text-[64px]">
        {isRegister ? "Create account" : "Sign in"}
      </h1>
      <p className="mt-3 font-sf-pro text-[16px] leading-[1.5] text-white/70">
        {isRegister
          ? "Save your details for faster checkout next time."
          : "Welcome back. Sign in to your BarCraft account."}
      </p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5 font-sf-pro">
        {formError && (
          <p role="alert" className="border border-red-400/60 bg-red-400/10 px-4 py-3 text-[14px] text-red-200">
            {formError}
          </p>
        )}

        {isRegister && (
          <Field id="name" label="Full name" error={errors.name}>
            <input id="auth-name" autoComplete="name" value={values.name} onChange={update("name")} />
          </Field>
        )}

        <Field id="email" label="Email" error={errors.email}>
          <input id="auth-email" type="email" autoComplete="email" value={values.email} onChange={update("email")} />
        </Field>

        {isRegister && (
          <Field id="phone" label="Mobile number (optional)" error={errors.phone}>
            <input
              id="auth-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="10-digit number"
              value={values.phone}
              onChange={update("phone")}
            />
          </Field>
        )}

        <Field
          id="password"
          label="Password"
          hint={isRegister ? "At least 8 characters." : undefined}
          error={errors.password}
          action={
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              className="text-[13px] font-semibold text-brand-yellow underline-offset-2 hover:underline"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          }
        >
          <input
            id="auth-password"
            type={showPassword ? "text" : "password"}
            autoComplete={isRegister ? "new-password" : "current-password"}
            value={values.password}
            onChange={update("password")}
          />
        </Field>

        {isRegister && (
          <Field id="confirm" label="Confirm password" error={errors.confirm}>
            <input
              id="auth-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={values.confirm}
              onChange={update("confirm")}
            />
          </Field>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="h-[52px] w-full cursor-pointer bg-brand-yellow text-[15px] font-bold uppercase tracking-wider text-black transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
        >
          {submitting ? (isRegister ? "Creating account…" : "Signing in…") : isRegister ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 font-sf-pro text-[15px] text-white/70">
        {isRegister ? "Already have an account? " : "New to BarCraft? "}
        <Link href={switchHref} className="font-semibold text-brand-yellow underline-offset-2 hover:underline">
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
      <p className="mt-2 font-sf-pro text-[13px] text-white/50">
        You can also shop without an account. Your cart is saved on this device.
      </p>
    </div>
  );
}

function Field({ id, label, hint, error, action, children }) {
  const describedBy = [hint && `auth-${id}-hint`, error && `auth-${id}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <div className="mb-[6px] flex items-center justify-between">
        <label htmlFor={`auth-${id}`} className="block text-[13px] font-semibold text-white/80">
          {label}
        </label>
        {action}
      </div>
      {cloneElement(children, {
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy || undefined,
        className: `h-[48px] w-full border bg-black px-3 text-[16px] text-white outline-none transition placeholder:text-white/30 focus:border-brand-yellow ${
          error ? "border-red-400" : "border-white/40"
        }`,
      })}
      {hint && !error && (
        <p id={`auth-${id}-hint`} className="mt-[6px] text-[12px] text-white/50">
          {hint}
        </p>
      )}
      {error && (
        <p id={`auth-${id}-error`} className="mt-[6px] text-[13px] text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
