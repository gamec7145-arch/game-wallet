"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Bottom navigation bar, like other gaming apps — always visible on mobile,
// fixed to the bottom of the screen so the main actions are one tap away.
// Icons are inline SVG (no emoji).
function Icon({ name }) {
  const p = {
    home: "M3 11 L12 3 L21 11 V21 H14 V15 H10 V21 H3 Z",
    games: "M4 4 H11 V11 H4 Z M13 4 H20 V11 H13 Z M4 13 H11 V20 H4 Z M13 13 H20 V20 H13 Z",
    wallet: "M3 6 H21 V19 H3 Z M3 9 H21 M17 13 H19",
    bank: "M12 3 L21 8 H3 Z M4 10 H6 V18 H4 Z M10 10 H12 V18 H10 Z M18 10 H20 V18 H18 Z M3 19 H21 V21 H3 Z",
    user: "M12 12 A4 4 0 1 0 12 4 A4 4 0 0 0 12 12 Z M4 21 C4 16 8 14 12 14 C16 14 20 16 20 21 Z",
  }[name];
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={p} /></svg>
  );
}

const ITEMS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/games", label: "Games", icon: "games" },
  { href: "/add-money", label: "Add Money", icon: "wallet" },
  { href: "/withdraw", label: "Withdraw", icon: "bank" },
  { href: "/account", label: "Account", icon: "user" },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottom-nav">
      {ITEMS.map((item) => {
        const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
        return (
          <Link key={item.href} href={item.href} className={`bottom-nav-item ${active ? "active" : ""}`}>
            <span className="bottom-nav-icon"><Icon name={item.icon} /></span>
            <span className="bottom-nav-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
