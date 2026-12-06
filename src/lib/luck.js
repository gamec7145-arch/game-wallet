// Hidden luck algorithm — balance-er upor base kore game-er outcome
// bias kore. Player-er kache shob NORMAL lage: win hole balance bare (+),
// loss hole kome (-). Kono trim, kono flip-text, kono extra kata nai —
// outcome tai age theke bodle jay (jemon Fly-te plane agei crash kore,
// Spin-e reel match kore na, Dice-e pick miss kore).
// SOFT CEILING (200 for a 250 ceiling): keu khel-e 250 touch korte parbe
// na — ashole 200-er kachakachi gelei system bodle jay:
//  * Balance kom (shuru-te, ~100): luck VALO — jitbe beshi, Fly beshi upore jabe.
//  * Balance 200-er kachakachi: Fly taratari crash kore (1.00x-er kache),
//    onno game-e pick milbe na — milenai dekhabe. Kono win-ke shamna
//    shamni (-) banano hoy na; outcome age thekei loss hisabe toiri hoy.
//  * Je win soft ceiling chhariye jeto, seta age thekei LOSS hisabe toiri hoy.
import {
  MIN_WITHDRAW,
  LUCK_SOFT_CEILING_GAP,
  LUCK_GOOD_HEADROOM,
  LUCK_BAD_HEADROOM,
  LUCK_SEVERE_HEADROOM,
  LUCK_GOOD_FORCE_WIN,
  LUCK_BAD_FORCE_LOSS,
  LUCK_SEVERE_FORCE_LOSS,
} from "../config";
import { getCurrentUser, playCeiling } from "./store";

// Soft ceiling — the line a player can never reach via play. Hard ceiling
// (250 line, ba moat deposit) theke 50 niche. 250-er ceiling-e soft line
// 200; deposit beshi hole (ceiling 1000) soft line 950 — nijer takar
// upor-ei hishab. Floor 100, jate kokhono khub niche na jay.
export function softCeiling(ceiling) {
  const c = Number(ceiling) || MIN_WITHDRAW;
  return Math.max(100, c - LUCK_SOFT_CEILING_GAP);
}

// Current player-er fresh balance (bet kata-r POR) + ceiling.
export function luckContext() {
  const u = getCurrentUser();
  if (!u) return { balance: 0, ceiling: MIN_WITHDRAW };
  return { balance: u.balance || 0, ceiling: playCeiling(u.id) };
}

// Balance theke luck mode: SOFT ceiling theke koto niche tar upor base kore.
// good: soft theke 80+ niche — player-ke jit te dao (hook)
// normal: soft theke 40-80 niche — natural odds, kono hostokkhep nai
// bad: soft theke 10-40 niche — beshirbhag har (80%)
// severe: soft theke 10-er kom niche — pray shob har (95%)
export function luckMode(balance, ceiling) {
  const head = softCeiling(ceiling) - (Number(balance) || 0);
  if (head > LUCK_GOOD_HEADROOM) return "good";
  if (head > LUCK_BAD_HEADROOM) return "normal";
  if (head > LUCK_SEVERE_HEADROOM) return "bad";
  return "severe";
}

// Ei round-er outcome force korte hobe kina. Returns "win" | "loss" | null.
// null mane natural odds — kono hostokkhep nai.
export function luckForce(balance, ceiling) {
  const mode = luckMode(balance, ceiling);
  const r = Math.random();
  if (mode === "good" && r < LUCK_GOOD_FORCE_WIN) return "win";
  if (mode === "bad" && r < LUCK_BAD_FORCE_LOSS) return "loss";
  if (mode === "severe" && r < LUCK_SEVERE_FORCE_LOSS) return "loss";
  return null;
}

// Fly (Aviator) crash point — set ONCE at flight start, never moved after.
// Two limits, both applied BEFORE the plane takes off:
//  (1) Headroom band (SOFT ceiling theke): balance 200-er kachakachi gelei
//      crash kome 1.00x-er kachakachi chole ashe — biman taratari crash
//      kore, cash-out-er agei futbe. Early (~100) plane beshi upore jay
//      (2-5x, the hook). Eta soft wall — player lav korte pare shurute,
//      kintu 200-er kache pouchatei pare na, karon crash eto niche je
//      tara hartei thake ar balance niche neme jay.
//  (2) Bet cap (SOFT ceiling + hard ceiling backstop): ek flight-e cash-out
//      korleo balance soft line-e pouchate parbe na, 250 to durer kotha.
// Cash Out always pays the multiplier it shows. A win is NEVER flipped to
// a loss after the player clicked — that would be cheating. The ceiling is
// enforced by the crash point itself, set before the flight.
export function flyCrashPoint(postBetBalance, bet, ceiling) {
  const b = Math.max(0, Number(postBetBalance) || 0);
  const amt = Math.max(1, Number(bet) || 1);
  const ceil = Number(ceiling) || MIN_WITHDRAW;
  const soft = softCeiling(ceil);
  const head = soft - (b + amt); // pre-bet headroom to the SOFT ceiling (200)
  const r = Math.random();
  let crash;
  if (head >= 80) crash = 2.0 + r * 3.0; // 2.0-5.0x — generous early
  else if (head >= 40) crash = 1.2 + r * 1.3; // 1.2-2.5x
  else if (head >= 15) crash = 1.05 + r * 0.25; // 1.05-1.30x
  else if (head >= 5) crash = 1.0 + r * 0.05; // 1.00-1.05x — crashes fast near 200
  else crash = 1.0 + r * 0.01; // 1.00-1.01x — barely takes off
  const capSoft = (soft - b - 1) / amt;
  const capHard = (ceil - b - 1) / amt;
  crash = Math.min(crash, capSoft, capHard);
  return Math.max(1.0, crash);
}

// Win-ta SOFT ceiling chhariye jabe kina. postBetBalance = bet kata-r POR-er
// balance. Refund / stake-return (win <= bet) kokhono cross kore na —
// oita balance baray na, tai guard lage na. Win-ta age thekei LOSS hisabe
// toiri hoy — pick milbe na, milenai dekhabe. Kokhono shamna shamni flip na.
export function winCrossesCeiling(postBetBalance, winAmount, bet, ceiling) {
  const raw = Math.max(0, Math.floor(Number(winAmount) || 0));
  const b = Math.max(0, Math.floor(Number(bet) || 0));
  if (raw <= b) return false;
  return (Number(postBetBalance) || 0) + raw >= softCeiling(ceiling);
}
