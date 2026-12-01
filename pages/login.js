import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Layout from "../components/Layout";
import Logo from "../components/Logo";
import { GraphDecoration } from "../components/PageHeader";
import { InputField, PasswordField, SuccessCheck, isEmail, isPhone } from "../components/AuthFields";
import { MailIcon, PhoneIcon, UserIcon, LogoutIcon } from "../components/Icons";
import { login, register, logout, useAuth } from "../lib/auth";

const TABS = [
  { id: "login", label: "Login" },
  { id: "register", label: "Register" },
];

const EMPTY = { identifier: "", name: "", phone: "", email: "", password: "" };

/* ---------- Validation ---------- */
function validate(tab, form) {
  const e = {};
  if (tab === "login") {
    const id = form.identifier.trim();
    if (!id) e.identifier = "Please enter your email or phone number.";
    else if (id.includes("@") ? !isEmail(id) : !isPhone(id)) e.identifier = "Please enter a valid email or phone number.";
  } else {
    if (form.name.trim().length < 2) e.name = "Please enter your full name.";
    if (!isPhone(form.phone)) e.phone = "Please enter a valid phone number.";
    if (!isEmail(form.email)) e.email = "Please enter a valid email address.";
  }
  if (!form.password) e.password = "Password is required.";
  else if (tab === "register" && form.password.length < 6) e.password = "Password must be at least 6 characters.";
  return e;
}

/* ---------- Success state (check mark, then redirect) ---------- */
function Welcome({ name, title, text, children }) {
  return (
    <div className="animate-fade-up py-4 text-center [animation-duration:500ms]">
      <SuccessCheck />
      <h2 className="mt-6 text-2xl font-bold text-ink">
        {title} <span className="text-brand">{name}</span>
      </h2>
      <p className="mt-2 text-sm text-slate-500">{text}</p>
      {children}
    </div>
  );
}

/* ---------- Page ---------- */
export default function LoginPage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | done
  const [doneName, setDoneName] = useState("");

  // /login?tab=register opens the Register tab
  useEffect(() => {
    if (router.isReady && router.query.tab === "register") setTab("register");
  }, [router.isReady, router.query.tab]);

  const switchTab = (next) => {
    if (next === tab) return;
    setTab(next);
    setErrors({});
    setForm(EMPTY);
  };

  const update = (key) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key] || errors.form) setErrors((prev) => ({ ...prev, [key]: undefined, form: undefined }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    const next = validate(tab, form);
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus("sending");
    try {
      const [u] = await Promise.all([
        tab === "login" ? login(form) : register(form),
        new Promise((r) => setTimeout(r, 700)), // short pause so the spinner reads as feedback
      ]);
      setDoneName(u.name.split(/\s+/)[0]);
      setStatus("done");
      const dest = typeof router.query.next === "string" && router.query.next.startsWith("/") ? router.query.next : "/";
      setTimeout(() => router.push(dest), 1400);
    } catch (err) {
      setStatus("idle");
      setErrors({ form: err.message });
    }
  }

  const isLogin = tab === "login";
  // Already logged in (and not in the middle of the success animation)
  const alreadyIn = ready && user && status !== "done";

  return (
    <Layout title={isLogin ? "Login" : "Register"} description="Log in or create an account.">
      <section className="relative overflow-hidden bg-[#F8FDF1] py-14 md:py-20">
        {/* Soft floating shapes, same as the page headers */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-10 top-8 h-32 w-32 animate-float rounded-2xl bg-white/80 shadow-sm" />
          <div className="absolute left-[18%] -top-6 h-16 w-16 animate-float-slow rounded-xl bg-white/70 [animation-delay:-3s]" />
          <div className="absolute left-[8%] bottom-16 hidden h-20 w-20 animate-float-slow rounded-full bg-accent/10 md:block [animation-delay:-2s]" />
          <div className="absolute right-[12%] top-10 hidden h-20 w-20 animate-float-slow rounded-full bg-brand/5 md:block [animation-delay:-5s]" />
          <div className="absolute -right-24 -top-24 hidden h-80 w-80 animate-spin-slow rounded-full border-2 border-dashed border-brand/10 lg:block" />
        </div>
        <GraphDecoration className="absolute -bottom-2 -right-6 w-56 text-accent/20 sm:w-72 md:w-80" />

        <div className="relative mx-auto w-full max-w-md px-4">
          <div className="absolute -inset-1 mx-4 animate-glow-pulse rounded-[2rem] bg-gradient-to-br from-brand/15 to-accent/25 blur-xl" />
          <div className="relative animate-zoom-in rounded-3xl bg-white px-6 py-9 shadow-card sm:px-10">
            {/* Logo */}
            <Link href="/" aria-label="Home" className="flex justify-center">
              <Logo className="h-9 w-auto sm:h-10" />
            </Link>

            {alreadyIn ? (
              <Welcome name={user.name.split(/\s+/)[0]} title="Hi," text={`You're logged in as ${user.email}.`}>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <Link
                    href="/"
                    className="shine overflow-hidden rounded-full bg-brand px-8 py-3 font-bold text-white transition hover:-translate-y-0.5 hover:bg-brand-dark"
                  >
                    Go to Home
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-slate-200 px-7 py-3 font-bold text-slate-600 transition hover:border-red-300 hover:text-red-500"
                  >
                    <LogoutIcon className="h-5 w-5" />
                    Log out
                  </button>
                </div>
              </Welcome>
            ) : status === "done" ? (
              <Welcome
                name={`${doneName}!`}
                title={isLogin ? "Welcome back," : "Welcome,"}
                text={isLogin ? "You're logged in. Taking you back…" : "Your account is ready. Taking you back…"}
              />
            ) : (
              <>
                {/* Login / Register switch with sliding indicator */}
                <div role="tablist" aria-label="Login or register" className="relative mt-8 grid grid-cols-2 rounded-full bg-slate-100 p-1">
                  <span
                    aria-hidden
                    className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-gradient-to-r from-brand to-[#0897DB] shadow-md shadow-brand/30 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isLogin ? "translate-x-0" : "translate-x-full"
                    }`}
                  />
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      id={`tab-${t.id}`}
                      aria-selected={tab === t.id}
                      aria-controls="auth-panel"
                      onClick={() => switchTab(t.id)}
                      className={`relative z-10 rounded-full py-2.5 text-[15px] font-bold transition-colors duration-300 ${
                        tab === t.id ? "text-white" : "text-slate-500 hover:text-ink"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Re-keyed on tab change so the panel animates in */}
                <div key={tab} id="auth-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="animate-fade-up [animation-duration:550ms]">
                  <p className="mt-6 text-center text-sm text-slate-500">
                    {isLogin ? "Welcome back! Log in to your account." : "Create your account in a few seconds."}
                  </p>

                  <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
                    {!isLogin && (
                      <>
                        <InputField
                          id="name"
                          label="Full Name"
                          icon={UserIcon}
                          autoComplete="name"
                          placeholder="John Smith"
                          value={form.name}
                          onChange={update("name")}
                          error={errors.name}
                        />
                        <InputField
                          id="phone"
                          label="Phone"
                          icon={PhoneIcon}
                          type="tel"
                          autoComplete="tel"
                          placeholder="+1 (555) 000-0000"
                          value={form.phone}
                          onChange={update("phone")}
                          error={errors.phone}
                        />
                      </>
                    )}
                    {isLogin ? (
                      <InputField
                        id="identifier"
                        label="Email or Phone"
                        icon={UserIcon}
                        autoComplete="username"
                        placeholder="you@example.com or +1 555 000 0000"
                        value={form.identifier}
                        onChange={update("identifier")}
                        error={errors.identifier}
                      />
                    ) : (
                      <InputField
                        id="email"
                        label="Email"
                        icon={MailIcon}
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={update("email")}
                        error={errors.email}
                      />
                    )}
                    <PasswordField
                      value={form.password}
                      onChange={update("password")}
                      error={errors.password}
                      autoComplete={isLogin ? "current-password" : "new-password"}
                    />

                    {errors.form && (
                      <p role="alert" className="animate-fade-in rounded-xl bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-500">
                        {errors.form}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="shine flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-accent py-3.5 font-bold text-white shadow-[0_10px_25px_-10px_rgba(132,194,37,0.8)] transition hover:-translate-y-0.5 hover:bg-accent-dark disabled:translate-y-0 disabled:opacity-60"
                    >
                      {status === "sending" && (
                        <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      )}
                      {status === "sending" ? (isLogin ? "Logging in…" : "Creating account…") : isLogin ? "Login" : "Create Account"}
                    </button>
                  </form>

                  <p className="mt-6 text-center text-sm text-slate-500">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button
                      type="button"
                      onClick={() => switchTab(isLogin ? "register" : "login")}
                      className="font-bold text-brand underline-offset-2 hover:underline"
                    >
                      {isLogin ? "Register" : "Login"}
                    </button>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
