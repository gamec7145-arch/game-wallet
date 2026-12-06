// ============================================================
// EDIT THIS FILE to change your payment numbers and limits.
// This is the ONLY file you need to edit for those settings.
// ============================================================

// Admin payment numbers — users send money to these numbers
// when they use Add Money.
// bKash + Rocket are now the owner's REAL number (01616567996 —
// the same mobile number works for both bKash and Rocket).
// Nagad is still DEMO and hidden from the Add Money page for now
// (user 2026-12-07: "nagad apatoto rekhona").
export const ADMIN_PAYMENT_NUMBERS = {
  bkash: "01616567996",
  nagad: "01900-000000",
  rocket: "01616567996",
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
export const MIN_ADD = 100; // minimum Add Money amount — user asked for 100
export const MIN_WITHDRAW = 250; // minimum Withdraw amount — user asked for 250

// Hidden luck algorithm (shob game-e): balance-er upor base kore
// outcome bias kore — player-er kache shob NORMAL lage: win hole
// balance bare (+), loss hole kome (-). Kono trim, kono flip-text,
// kono extra kata nai — outcome tai age theke bodle jay.
// SOFT CEILING: keu khel-e 250 touch korte parbe na — ashole soft line-ta
// 200 (hard ceiling theke 50 niche). 200-er kachakachi gelei:
//  * Fly-te biman taratari crash kore (1.00x-er kachakachi),
//    cash-out-er agei futbe — kono win flip kora hoy na.
//  * Onno game-e luck kharap hoye jay — pick milbe na (milenai dekhabe).
// Headroom ekhon SOFT ceiling (200) theke mapa hoy, hard ceiling (250)
// theke na. Admin-er manual Add ar deposit approve-e ei niyom lage na —
// shudhu game-e.
//  * Soft ceiling theke 80+ taka niche (shuru-te, ~100 balance):
//    luck VALO — jitbe beshi, Fly beshi upore jabe.
//  * 40-80 niche: natural odds, kono hostokkhep nai.
//  * 10-40 niche: luck KHARAP — 80% harbe.
//  * 10-er kom niche: luck KHUB KHARAP — 95% harbe.
//  * Je win soft ceiling chhariye jeto, seta age thekei LOSS hisabe
//    toiri hoy (pick milbe na).
export const LUCK_SOFT_CEILING_GAP = 50; // soft ceiling = hard ceiling - 50
export const LUCK_GOOD_HEADROOM = 80; // soft ceiling theke 80+ niche = good
export const LUCK_BAD_HEADROOM = 40; // soft ceiling theke 40 niche theke = bad
export const LUCK_SEVERE_HEADROOM = 10; // soft ceiling theke 10 niche theke = severe
export const LUCK_GOOD_FORCE_WIN = 0.5; // good zone-e 50% round jor kore win
export const LUCK_BAD_FORCE_LOSS = 0.8; // bad zone-e 80% round jor kore loss
export const LUCK_SEVERE_FORCE_LOSS = 0.95; // severe zone-e 95% round jor kore loss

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
