import { useState } from "react";
import { LockIcon, EyeIcon, EyeOffIcon } from "./Icons";

// Shared inputs for the Login and Profile pages.

/* Input with a leading icon, label, and inline error */
export function InputField({ id, label, icon: Icon, error, trailing, required = true, ...input }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-slate-600">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div
        className={`mt-1.5 flex items-center gap-3 rounded-xl border bg-white px-4 transition duration-300 focus-within:ring-4 ${
          error
            ? "border-red-400 focus-within:ring-red-100"
            : "border-slate-200 hover:border-slate-300 focus-within:border-brand focus-within:ring-brand/10"
        }`}
      >
        <Icon className={`h-5 w-5 shrink-0 transition-colors ${error ? "text-red-400" : "text-slate-400"}`} />
        <input
          id={id}
          name={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full bg-transparent py-3 text-base text-ink outline-none placeholder:text-slate-300"
          {...input}
        />
        {trailing}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 animate-fade-in text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

/* Password input with a show/hide toggle */
export function PasswordField({ id = "password", label = "Password", placeholder = "••••••••", ...rest }) {
  const [show, setShow] = useState(false);
  return (
    <InputField
      id={id}
      label={label}
      icon={LockIcon}
      type={show ? "text" : "password"}
      placeholder={placeholder}
      {...rest}
      trailing={
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="shrink-0 rounded-md p-1 text-slate-400 transition hover:text-brand"
        >
          {show ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
        </button>
      }
    />
  );
}

/* Animated green check mark (used on success states) */
export function SuccessCheck({ className = "h-20 w-20", iconClassName = "h-10 w-10" }) {
  return (
    <span className={`relative mx-auto flex items-center justify-center ${className}`}>
      <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-accent/30 [animation-iteration-count:2]" />
      <span
        className={`relative flex items-center justify-center rounded-full bg-accent text-white shadow-[0_12px_30px_-10px_rgba(132,194,37,0.9)] ${className}`}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className={iconClassName}>
          <path d="M5 12.5l4.5 4.5L19 7.5" className="check-draw" />
        </svg>
      </span>
    </span>
  );
}

// Validation helpers shared by both pages
export const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v.trim());
export const isPhone = (v) => /^\+?[\d\s()-]{7,20}$/.test(v.trim());
