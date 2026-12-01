import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Logo from "./Logo";
import { MenuIcon, CloseIcon, UserIcon, ChevronDownIcon, LogoutIcon } from "./Icons";
import { navLinks } from "../data/site";
import { useAuth, logout } from "../lib/auth";

const firstName = (name) => name.trim().split(/\s+/)[0];

function UserAvatar({ name, className = "h-9 w-9 text-sm" }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-accent font-bold uppercase text-white ${className}`}
    >
      {name.trim().charAt(0)}
    </span>
  );
}

/* Logged-in user button + dropdown (desktop / tablet) */
function UserMenu({ user }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    const close = () => setOpen(false);
    router.events.on("routeChangeStart", close);
    return () => router.events.off("routeChangeStart", close);
  }, [router.events]);

  return (
    <div ref={ref} className="relative hidden animate-fade-in sm:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 py-1 text-[15px] font-semibold text-ink transition-colors hover:text-brand"
      >
        <UserAvatar name={user.name} />
        <span className="max-w-[7rem] truncate">{firstName(user.name)}</span>
        <ChevronDownIcon className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      <div
        role="menu"
        className={`absolute right-0 top-full mt-3 w-64 origin-top-right rounded-2xl bg-white p-2 shadow-card ring-1 ring-slate-100 transition duration-200 ${
          open ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0"
        }`}
      >
        <div className="flex items-center gap-3 rounded-xl bg-accent-light px-3 py-3">
          <UserAvatar name={user.name} className="h-10 w-10 text-base" />
          <div className="min-w-0">
            <p className="truncate font-bold text-ink">{user.name}</p>
            <p className="truncate text-sm text-slate-500">{user.email}</p>
          </div>
        </div>
        <Link
          href="/profile"
          role="menuitem"
          onClick={() => setOpen(false)}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold text-slate-600 transition hover:bg-brand-light hover:text-brand"
        >
          <UserIcon className="h-5 w-5" />
          Profile
        </Link>
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            setOpen(false);
            logout();
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-500"
        >
          <LogoutIcon className="h-5 w-5" />
          Log out
        </button>
      </div>
    </div>
  );
}

export default function Navbar() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      // Reading progress bar along the bottom of the header
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.scale = `${max > 0 ? window.scrollY / max : 0} 1`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu when the route changes
  useEffect(() => {
    const close = () => setOpen(false);
    router.events.on("routeChangeStart", close);
    return () => router.events.off("routeChangeStart", close);
  }, [router.events]);

  // While the mobile menu is open: lock page scroll, close on Escape,
  // and close if the window grows to desktop width (otherwise scroll would stay locked).
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => desktop.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  const isActive = (href) => (href === "/" ? router.pathname === "/" : router.pathname.startsWith(href));

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur transition-shadow ${
        scrolled ? "border-transparent shadow-md" : "border-slate-100"
      }`}
    >
      <div
        ref={progressRef}
        aria-hidden
        className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-gradient-to-r from-brand to-accent"
        style={{ scale: "0 1" }}
      />
      <nav className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 md:h-24 md:px-6">
        <Link href="/" aria-label="Home" className="shrink-0">
          <Logo />
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-5 lg:flex xl:gap-7">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`relative py-2 text-[15px] transition-colors hover:text-brand ${
                  isActive(link.href) ? "font-semibold text-ink" : "text-slate-600"
                } after:absolute after:-bottom-0.5 after:left-0 after:h-0.5 after:bg-accent after:transition-all ${
                  isActive(link.href) ? "after:w-full" : "after:w-0 hover:after:w-full"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3 lg:gap-5">
          {/* Login button, replaced by the user's name once logged in (hidden until localStorage is read to avoid a flash) */}
          {user ? (
            <UserMenu user={user} />
          ) : (
            <Link
              href="/login"
              className={`relative hidden items-center gap-1.5 py-2 text-[15px] font-semibold text-brand transition-colors hover:text-brand-dark after:absolute after:-bottom-0.5 after:left-0 after:h-0.5 after:w-0 after:bg-accent after:transition-all hover:after:w-full sm:inline-flex ${
                ready ? "animate-fade-in" : "invisible"
              }`}
            >
              <UserIcon className="h-4 w-4" />
              Login
            </Link>
          )}
          <Link
            href="/contact"
            className="hidden rounded-full bg-brand px-7 py-3 text-[15px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-lg hover:shadow-brand/30 sm:inline-block"
          >
            Contact Us
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink transition hover:bg-slate-100 lg:hidden"
          >
            {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu (`invisible` when closed keeps its links out of the Tab order; visibility flips after the slide) */}
      <div
        id="mobile-menu"
        className={`overflow-hidden border-t border-slate-100 bg-white transition-[max-height,visibility] duration-300 ease-out lg:hidden ${
          open ? "visible max-h-[calc(100vh-5rem)]" : "invisible max-h-0 border-transparent"
        }`}
      >
        <ul className="flex flex-col px-4 py-3">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`flex items-center justify-between rounded-lg px-3 py-3 text-base transition hover:bg-accent-light ${
                  isActive(link.href) ? "bg-accent-light font-semibold text-brand" : "text-slate-700"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="mt-2 border-t border-slate-100 pt-4">
            {user ? (
              <div className="flex items-center gap-3 rounded-xl bg-accent-light px-3 py-3">
                <UserAvatar name={user.name} className="h-10 w-10 text-base" />
                <Link href="/profile" className="group min-w-0 flex-1">
                  <span className="block truncate font-bold text-ink transition-colors group-hover:text-brand">{user.name}</span>
                  <span className="block truncate text-sm text-brand">View profile</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Log out"
                  className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-500"
                >
                  <LogoutIcon className="h-5 w-5" />
                  Log out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 px-3 py-2 text-base font-semibold text-brand transition-colors hover:text-brand-dark"
              >
                <UserIcon className="h-4 w-4" />
                Login
              </Link>
            )}
          </li>
          <li className="pt-3">
            <Link
              href="/contact"
              className="block rounded-full bg-brand px-6 py-3 text-center font-bold text-white transition hover:bg-brand-dark"
            >
              Contact Us
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
