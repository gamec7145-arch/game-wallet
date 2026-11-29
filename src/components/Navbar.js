"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { APP_NAME, CURRENCY } from "../config";
import { seedDemoData, getSession, getCurrentUser, signOutDemo } from "../lib/store";

// Top navigation. Seeds demo data on first load so the demo
// logins work immediately with no setup.
export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);

  useEffect(() => {
    seedDemoData();
    setUser(getCurrentUser());
  }, [pathname]);

  function logout() {
    signOutDemo();
    setUser(null);
    router.push("/auth");
  }

  return (
    <nav className="nav">
      <Link href="/" className="brand">
        🎮 {APP_NAME}
      </Link>
      <Link href="/games">Games</Link>
      <Link href="/account">Account</Link>
      <Link href="/add-money">Add Money</Link>
      <Link href="/withdraw">Withdraw</Link>
      <Link href="/admin">Admin</Link>
      <span className="spacer" />
      {user ? (
        <>
          <span className="muted">
            {CURRENCY}
            {user.balance ?? 0} · {user.email}
          </span>
          <button className="btn btn-secondary" onClick={logout}>
            Log Out
          </button>
        </>
      ) : (
        <Link href="/auth">Sign In / Sign Up</Link>
      )}
    </nav>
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
