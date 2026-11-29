"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Bottom navigation bar, like other gaming apps — always visible on mobile,
// fixed to the bottom of the screen so the main actions are one tap away.
const ITEMS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/games", label: "Games", icon: "🎮" },
  { href: "/add-money", label: "Add Money", icon: "💰" },
  { href: "/withdraw", label: "Withdraw", icon: "🏦" },
  { href: "/account", label: "Account", icon: "👤" },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottom-nav">
      {ITEMS.map((item) => {
        const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
        return (
          <Link key={item.href} href={item.href} className={`bottom-nav-item ${active ? "active" : ""}`}>
            <span className="bottom-nav-icon">{item.icon}</span>
            <span className="bottom-nav-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
