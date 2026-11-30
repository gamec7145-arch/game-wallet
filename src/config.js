// ============================================================
// EDIT THIS FILE to change your payment numbers and limits.
// This is the ONLY file you need to edit for those settings.
// ============================================================

// Admin payment numbers — users send money to these numbers
// when they use Add Money.
// bKash is now the owner's REAL number (given 2026-11-30).
// Nagad / Rocket are still the DEMO placeholder — replace them
// with real numbers the same way when ready.
export const ADMIN_PAYMENT_NUMBERS = {
  bkash: "01616567996",
  nagad: "01900-000000",
  rocket: "01900-000000",
};

// Demo placeholder number. Any method still showing this is DEMO;
// the Add Money page labels each method on its own number.
export const DEMO_PAYMENT_NUMBER = "01900-000000";
export function isDemoNumber(number) {
  return (number || "").trim() === DEMO_PAYMENT_NUMBER;
}

// Set to true once ALL numbers above are your REAL numbers.
export const PAYMENT_NUMBERS_ARE_REAL = false;

// Minimum amounts (in Taka, ৳)
export const MIN_ADD = 50; // minimum Add Money amount
export const MIN_WITHDRAW = 250; // minimum Withdraw amount — user asked for 250

// Gameplay win cap: khele keu ৳250 touch korte parbe na.
// Game win diye balance sorbochcho ৳249 porjonto jete pare —
// ৳250 minimum withdraw-er thik niche. Keu jodi moat ৳250 ba tar
// beshi deposit kore thake, tar cap tar moat deposit-er soman
// (nijer joma taka kokhono kata hoy na). Admin-er manual Add ar
// deposit approve-e ei cap lage na — cap shudhu game win-e.
export const PLAY_WIN_CAP = 249;

// Starting balance for a brand-new account.
// User asked: sign up korlei 500 add hobe na — balance thakbe 0.
// New users start at 0 and must Add Money first.
export const DEMO_STARTING_BALANCE = 0;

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
// This is the owner's email. Nobody signed in with
// any other email can enter /admin, and the Admin Panel link in the
// hamburger menu is hidden from everyone else too.
export const ADMIN_EMAIL = "gamec7145@gmail.com";

// True only for the designated admin email (case-insensitive).
export function isDesignatedAdmin(email) {
  return (email || "").trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export const APP_NAME = "RN777";
export const CURRENCY = "৳";
