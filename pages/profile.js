import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Layout from "../components/Layout";
import { GraphDecoration } from "../components/PageHeader";
import { InputField, PasswordField, SuccessCheck, isEmail, isPhone } from "../components/AuthFields";
import { MailIcon, PhoneIcon, UserIcon, LogoutIcon, TrendMark, Squiggle } from "../components/Icons";
import { updateProfile, logout, useAuth } from "../lib/auth";

const toForm = (user) => ({
  name: user?.name || "",
  phone: user?.phone || "",
  email: user?.email || "",
  currentPassword: "",
  newPassword: "",
});

function validate(form) {
  const e = {};
  if (form.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!isPhone(form.phone)) e.phone = "Please enter a valid phone number.";
  if (!isEmail(form.email)) e.email = "Please enter a valid email address.";
  if (form.newPassword) {
    if (form.newPassword.length < 6) e.newPassword = "New password must be at least 6 characters.";
    if (!form.currentPassword) e.currentPassword = "Enter your current password to set a new one.";
  } else if (form.currentPassword) {
    e.newPassword = "Enter a new password, or clear the current password field.";
  }
  return e;
}

/* ---------- Left: profile card ---------- */
function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="group flex items-center gap-4 border-b border-white/25 py-5 last:border-0">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-white/90 transition duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-brand">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-bold uppercase tracking-wider text-white/90">{label}</span>
        <span className="block break-words text-lg leading-snug [overflow-wrap:anywhere]">{children}</span>
      </span>
    </div>
  );
}

function ProfileCard({ user, onLogout }) {
  const since = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : null;

  return (
    <aside className="relative animate-fade-up overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-[#0897DB] p-8 text-white shadow-card sm:p-10">
      <div aria-hidden className="absolute -right-16 -top-16 h-48 w-48 animate-float-slow rounded-full border-[18px] border-white/10" />
      {/* Cube pattern overlay (same as the Contact page) */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(255,255,255,0.35) 25%, transparent 25%), linear-gradient(225deg, rgba(255,255,255,0.2) 25%, transparent 25%)",
          backgroundSize: "90px 90px",
        }}
      />

      <div className="relative">
        <div className="flex flex-col items-center text-center">
          <span className="relative">
            <span aria-hidden className="absolute -inset-2 animate-glow-pulse rounded-full bg-white/20 blur-md" />
            <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-white to-accent-light text-4xl font-bold uppercase text-brand shadow-lg ring-4 ring-white/40">
              {user.name.trim().charAt(0)}
            </span>
          </span>
          <h1 className="mt-5 text-2xl font-bold sm:text-3xl">{user.name}</h1>
          <Squiggle className="mt-2 h-3 w-24" />
          {since && <p className="mt-3 text-sm text-white/85">Member since {since}</p>}
        </div>

        <div className="mt-8">
          <InfoRow icon={UserIcon} label="Full Name:">
            {user.name}
          </InfoRow>
          <InfoRow icon={MailIcon} label="Email:">
            {user.email}
          </InfoRow>
          <InfoRow icon={PhoneIcon} label="Phone:">
            {user.phone || "—"}
          </InfoRow>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-full border-2 border-white/70 py-3 font-bold transition hover:-translate-y-0.5 hover:bg-white hover:text-brand"
        >
          <LogoutIcon className="h-5 w-5" />
          Log out
        </button>
      </div>
    </aside>
  );
}

/* ---------- Right: update form ---------- */
function ProfileForm({ user }) {
  const [form, setForm] = useState(() => toForm(user));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | saving | saved
  const savedTimer = useRef(null);

  useEffect(() => () => clearTimeout(savedTimer.current), []);

  const update = (key) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key] || errors.form) setErrors((prev) => ({ ...prev, [key]: undefined, form: undefined }));
    if (status === "saved") setStatus("idle");
  };

  const dirty =
    form.name !== user.name || form.phone !== (user.phone || "") || form.email !== user.email || form.currentPassword || form.newPassword;

  async function onSubmit(e) {
    e.preventDefault();
    const next = validate(form);
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus("saving");
    try {
      const [updated] = await Promise.all([updateProfile(form), new Promise((r) => setTimeout(r, 600))]);
      setForm(toForm(updated));
      setStatus("saved");
      clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setStatus("idle"), 4000);
    } catch (err) {
      setStatus("idle");
      setErrors({ form: err.message });
    }
  }

  const reset = () => {
    setForm(toForm(user));
    setErrors({});
  };

  return (
    <div className="animate-fade-up rounded-3xl bg-white p-7 shadow-card [animation-delay:150ms] sm:p-10">
      <TrendMark className="h-4 w-9" />
      <h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">
        Edit <span className="text-brand">Profile</span>
      </h2>
      <span className="mt-2 block h-0.5 w-24 bg-accent" />
      <p className="mt-4 text-[15px] text-slate-500">Keep your details up to date. Changes are saved to this browser.</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        <InputField id="name" label="Full Name" icon={UserIcon} autoComplete="name" value={form.name} onChange={update("name")} error={errors.name} />
        <div className="grid gap-5 sm:grid-cols-2">
          <InputField
            id="phone"
            label="Phone"
            icon={PhoneIcon}
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={update("phone")}
            error={errors.phone}
          />
          <InputField
            id="email"
            label="Email"
            icon={MailIcon}
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update("email")}
            error={errors.email}
          />
        </div>

        {/* Optional password change */}
        <div className="pt-3">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-ink">Change Password</h3>
            <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-brand">Optional</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>
          <p className="mt-1 text-sm text-slate-500">Leave both fields empty to keep your current password.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <PasswordField
            id="currentPassword"
            label="Current Password"
            required={false}
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={update("currentPassword")}
            error={errors.currentPassword}
          />
          <PasswordField
            id="newPassword"
            label="New Password"
            required={false}
            autoComplete="new-password"
            value={form.newPassword}
            onChange={update("newPassword")}
            error={errors.newPassword}
          />
        </div>

        {errors.form && (
          <p role="alert" className="animate-fade-in rounded-xl bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-500">
            {errors.form}
          </p>
        )}
        {status === "saved" && (
          <div role="status" className="flex animate-fade-up items-center gap-3 rounded-xl bg-accent-light px-4 py-3 [animation-duration:450ms]">
            <SuccessCheck className="h-8 w-8" iconClassName="h-4 w-4" />
            <p className="text-sm font-semibold text-accent-dark">Your profile has been updated.</p>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={status === "saving" || !dirty}
            className="shine inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-accent px-10 py-3.5 font-bold text-white shadow-[0_10px_25px_-10px_rgba(132,194,37,0.8)] transition hover:-translate-y-0.5 hover:bg-accent-dark disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "saving" && <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {status === "saving" ? "Saving…" : "Save Changes"}
          </button>
          {dirty && status !== "saving" && (
            <button
              type="button"
              onClick={reset}
              className="animate-fade-in rounded-full px-6 py-3 font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-ink"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

/* ---------- Page ---------- */
export default function ProfilePage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const leaving = useRef(false);

  // Logged-out visitors go to the login page, then come back here
  useEffect(() => {
    if (ready && !user && !leaving.current) router.replace("/login?next=/profile");
  }, [ready, user, router]);

  const onLogout = () => {
    leaving.current = true;
    logout();
    router.push("/");
  };

  return (
    <Layout title="My Profile" description="View and update your account details.">
      <section className="relative overflow-hidden bg-[#F8FDF1] py-14 md:py-20">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-10 top-8 h-32 w-32 animate-float rounded-2xl bg-white/80 shadow-sm" />
          <div className="absolute left-[18%] -top-6 h-16 w-16 animate-float-slow rounded-xl bg-white/70 [animation-delay:-3s]" />
          <div className="absolute right-[12%] top-10 hidden h-20 w-20 animate-float-slow rounded-full bg-brand/5 md:block [animation-delay:-5s]" />
        </div>
        <GraphDecoration className="absolute -bottom-2 -right-6 w-56 text-accent/20 sm:w-72 md:w-80" />

        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          {ready && user ? (
            <div className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
              <ProfileCard user={user} onLogout={onLogout} />
              <ProfileForm user={user} />
            </div>
          ) : (
            <div className="flex min-h-[50vh] items-center justify-center">
              <span aria-label="Loading" className="h-10 w-10 animate-spin rounded-full border-4 border-brand/20 border-t-brand" />
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
