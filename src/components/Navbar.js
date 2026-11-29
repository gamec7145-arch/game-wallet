"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { APP_NAME, CURRENCY } from "../config";
import { seedDemoData, getSession, getCurrentUser, signOutDemo } from "../lib/store";

// Top header: logo on the left, balance + hamburger (☰) on the right.
// The hamburger opens a slide-in menu with all options, including Admin Panel.
const MENU_LINKS = [
  { href: "/", label: "🏠 Home", desc: "Back to the home page" },
  { href: "/games", label: "🎮 All Games", desc: "Play all 10 games" },
  { href: "/account", label: "👤 My Account", desc: "Balance, history & profile" },
  { href: "/add-money", label: "💰 Add Money", desc: "bKash / Nagad / Rocket + TrxID" },
  { href: "/withdraw", label: "🏦 Withdraw", desc: "Minimum withdraw ৳250" },
  { href: "/admin", label: "🛡️ Admin Panel", desc: "Approve deposits, add balance" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    seedDemoData();
    setUser(getCurrentUser());
  }, [pathname]);

  // Close the drawer whenever the page changes.
  useEffect(() => { setOpen(false); }, [pathname]);

  function logout() {
    signOutDemo();
    setUser(null);
    setOpen(false);
    router.push("/auth");
  }

  return (
    <>
      <header className="header">
        <Link href="/" className="brand">
          <span className="brand-logo">🎮</span>
          <span className="brand-name">{APP_NAME}</span>
        </Link>
        <span className="spacer" />
        {user && (
          <Link href="/account" className="balance-chip" title="Your balance">
            {CURRENCY}{user.balance ?? 0}
          </Link>
        )}
        {user ? (
          <button className="hamburger" onClick={() => setOpen(true)} aria-label="Open menu">
            <span />
            <span />
            <span />
          </button>
        ) : (
          <>
            <Link href="/auth" className="btn btn-sm header-cta">Sign In</Link>
            <button className="hamburger" onClick={() => setOpen(true)} aria-label="Open menu">
              <span />
              <span />
              <span />
            </button>
          </>
        )}
      </header>

      {open && <div className="drawer-overlay" onClick={() => setOpen(false)} />}

      <aside className={`drawer ${open ? "drawer-open" : ""}`} aria-hidden={!open}>
        <div className="drawer-head">
          <span className="brand"><span className="brand-logo">🎮</span> {APP_NAME}</span>
          <button className="drawer-close" onClick={() => setOpen(false)} aria-label="Close menu">✕</button>
        </div>
        {user && (
          <div className="drawer-user">
            <div className="drawer-balance">{CURRENCY}{user.balance ?? 0}</div>
            <div className="muted">{user.email}</div>
          </div>
        )}
        <nav className="drawer-links">
          {MENU_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`drawer-link ${pathname === l.href ? "active" : ""}`}>
              <span className="drawer-link-label">{l.label}</span>
              <span className="muted">{l.desc}</span>
            </Link>
          ))}
        </nav>
        <div className="drawer-foot">
          {user ? (
            <button className="btn btn-secondary btn-block" onClick={logout}>Log Out</button>
          ) : (
            <Link href="/auth" className="btn btn-block">Sign In / Sign Up</Link>
          )}
        </div>
      </aside>
    </>
  );
}

// Small helper used by pages: current session (demo mode).
export function useSessionUser() {
  const [user, setUser] = useState(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    seedDemoData();
    setUser(getCurrentUser());
    setLoaded(true);
  }, []);
  return { user, setUser, loaded };
}
