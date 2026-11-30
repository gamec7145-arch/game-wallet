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

// Danger zone: balance jokhon minimum withdraw line (৳250)-er
// kachakachi pouchay, tokhon khela "tight" hoye jay.
//  * Win puropuri pay kore (+): ja jitle tai pabe, kono kata-chhera nai.
//  * Harle normal (-) kate, kintu zone-e harle EXTRA kata hoy —
//    balance joto line-er kache, loss toto huge.
//  * Je win balance-ke line-er upore niye jeto, seta loss hoye jay
//    (nahole ekta boro win-ei 250 cross hoye jeto).
// Keu moat ৳250+ deposit korle line ta tar moat deposit-er soman
// (nijer joma taka kokhono kata hoy na). Admin-er manual Add ar
// deposit approve-e ei niyom lage na — shudhu game-e.
export const DANGER_ZONE_GAP = 50; // line-er 50 taka niche theke drain shuru
export const DANGER_ZONE_NEAR_GAP = 20; // line-er 20 taka niche theke aro beshi drain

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
