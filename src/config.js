// ============================================================
// EDIT THIS FILE to change your payment numbers and limits.
// This is the ONLY file you need to edit for those settings.
// ============================================================

// DEMO payment numbers — users send money to these numbers
// when they use Add Money. Replace with your real bKash / Nagad /
// Rocket numbers before going live. The UI labels them DEMO
// while they are still the demo values below.
export const ADMIN_PAYMENT_NUMBERS = {
  bkash: "01900-000000",
  nagad: "01900-000000",
  rocket: "01900-000000",
};

// Set to true once the numbers above are your REAL numbers,
// so the UI stops showing the "DEMO NUMBER" label.
export const PAYMENT_NUMBERS_ARE_REAL = false;

// Minimum amounts (in Taka, ৳)
export const MIN_ADD = 50; // minimum Add Money amount
export const MIN_WITHDRAW = 250; // minimum Withdraw amount — user asked for 250

// Starting balance given to a brand-new demo account so the
// games can be tried immediately without waiting for approval.
// Set to 0 if you do not want a demo starting balance.
export const DEMO_STARTING_BALANCE = 500;

// Demo admin login (Demo Mode only — Supabase mode uses real auth).
export const DEMO_ADMIN = { email: "admin@demo.com", password: "admin123" };

// Demo player login (Demo Mode only).
export const DEMO_USER = { email: "demo@demo.com", password: "demo123" };

// Game payout settings (multipliers)
export const GAME_CONFIG = {
  spin: { threeMatch: 10, twoMatch: 2 }, // 3 same symbols = 10x, 2 same = 2x
  fly: { minCrash: 1.1, maxCrash: 5.0 }, // crash point is random in this range
  dice: { highLow: 2, seven: 4 }, // High/Low pays 2x, exact Seven pays 4x
  mines: { mineCount: 5, perSafeTile: 0.5 }, // each safe tile adds 0.5x
  wheel: { segments: [0, 0.5, 1, 2, 5, 10, 2, 0.5] }, // wheel multipliers
};

// DESIGNATED ADMIN — only this ONE email can open the Admin Panel.
// Change this to your own email when you go live. Nobody signed in with
// any other email can enter /admin, and the Admin Panel link in the
// hamburger menu is hidden from everyone else too.
export const ADMIN_EMAIL = "admin@demo.com";

// True only for the designated admin email (case-insensitive).
export function isDesignatedAdmin(email) {
  return (email || "").trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export const APP_NAME = "RN777";
export const CURRENCY = "৳";
