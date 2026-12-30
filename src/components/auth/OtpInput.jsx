import { OTP_LENGTH } from "@/components/auth/useOtp";

// The 6-digit code. Phones offer the code from the SMS (autoComplete="one-time-code").
export default function OtpInput({ id, value, onChange, onEnter, disabled, error }) {
  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={OTP_LENGTH}
      placeholder="••••••"
      autoFocus
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || !onEnter) return;
        event.preventDefault(); // don't submit the form around it
        onEnter();
      }}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      className={`h-[48px] w-full border bg-black px-3 text-center text-[18px] tracking-[10px] text-white outline-none transition placeholder:text-white/30 focus:border-brand-yellow disabled:opacity-60 ${
        error ? "border-red-400" : "border-white/40"
      }`}
    />
  );
}
