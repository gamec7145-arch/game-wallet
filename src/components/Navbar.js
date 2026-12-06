"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { APP_NAME, CURRENCY, isDesignatedAdmin } from "../config";
import { seedDemoData, getSession, getCurrentUser, signOutDemo } from "../lib/store";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

// Top header: RN777 logo on the left, balance + hamburger on the right.
// The hamburger opens a slide-in menu with all options, including Admin Panel.
const MENU_LINKS = [
  { href: "/", label: "Home", desc: "Back to the home page" },
  { href: "/games", label: "All Games", desc: "Play all 12 games" },
  { href: "/account", label: "My Account", desc: "Balance, history & profile" },
  { href: "/add-money", label: "Add Money", desc: "bKash / Rocket + TrxID" },
  { href: "/withdraw", label: "Withdraw", desc: "Minimum withdraw ৳250" },
  { href: "/admin", label: "Admin Panel", desc: "Approve deposits, add balance" },
];

function Logo() {
  return (
    <span className="rn-logo">
      <span className="rn-logo-mark">R</span>
      <span className="rn-logo-text">RN<span className="rn-logo-777">777</span></span>
    </span>
  );
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);

  // Balance pill-ta LIVE thakte hobe — game khelle bet kata / win add howar
  // sathe sathe uporer balance bodle jabe. Age shudhu page bodle (pathname)
  // gele refresh hoto, tai game khelte khelle uporer balance puran-ta
  // dekhaito — mone hoto game-ta balance-er shathe connected na. Ekhon
  // proti 1 second-e store theke balance miliye dekha hoy; bodle gele
  // tobei state update hoy (bodle na gele re-render hoy na).
  useEffect(() => {
    seedDemoData();
    const sync = () => {
      const u = getCurrentUser();
      setUser((prev) => {
        if (!prev && !u) return prev;
        if (prev && u && prev.id === u.id && prev.balance === u.balance && prev.email === u.email) return prev;
        return u;
      });
    };
    sync();
    const t = setInterval(sync, 1000);
    return () => clearInterval(t);
  }, [pathname]);

  useEffect(() => { setOpen(false); }, [pathname]);

  function logout() {
    // Clear BOTH sessions so logout/login can repeat without limit:
    // the local session and the Supabase session (if any).
    signOutDemo();
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    setUser(null);
    setOpen(false);
    router.push("/auth");
  }

  return (
    <>
      <header className="header rn-header">
        <Link href="/" className="brand" aria-label="RN777 home">
          <Logo />
        </Link>
        <span className="spacer" />
        {user && (
          <Link href="/account" className="balance-chip" title="Your balance">
            {CURRENCY}{user.balance ?? 0}
          </Link>
        )}
        {user ? (
          <button className="hamburger" onClick={() => setOpen(true)} aria-label="Open menu">
            <span /><span /><span />
          </button>
        ) : (
          <>
            <Link href="/auth" className="btn btn-sm header-cta">Sign In</Link>
            <button className="hamburger" onClick={() => setOpen(true)} aria-label="Open menu">
              <span /><span /><span />
            </button>
          </>
        )}
      </header>

      {open && <div className="drawer-overlay" onClick={() => setOpen(false)} />}

      <aside className={`drawer ${open ? "drawer-open" : ""}`} aria-hidden={!open}>
        <div className="drawer-head">
          <span className="brand"><Logo /></span>
          <button className="drawer-close" onClick={() => setOpen(false)} aria-label="Close menu"></button>
        </div>
        {user && (
          <div className="drawer-user">
            <div className="drawer-balance">{CURRENCY}{user.balance ?? 0}</div>
            <div className="muted">{user.email}</div>
          </div>
        )}
        <nav className="drawer-links">
          {MENU_LINKS.filter((l) => l.href !== "/admin" || (user && isDesignatedAdmin(user.email))).map((l) => (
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
