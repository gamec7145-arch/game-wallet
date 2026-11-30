// Hidden luck algorithm — balance-er upor base kore game-er outcome
// bias kore. Player-er kache shob NORMAL lage: win hole balance bare (+),
// loss hole kome (-). Kono trim, kono flip-text, kono extra kata nai —
// outcome tai age theke bodle jay (jemon Fly-te plane agei crash kore,
// Spin-e reel match kore na, Dice-e pick miss kore).
//  * Balance kom (shuru-te, ~100): luck VALO — jitbe beshi, Fly beshi upore jabe.
//  * Balance 250-er kachakachi: luck KHARAP — Fly 1.0x-1.2x-e crash korbe,
//    onno game-e harbe beshi.
//  * Je win balance-ke ceiling (250 line, ba moat deposit) chhariye jeto,
//    seta age thekei LOSS hisabe toiri hoy.
import {
  MIN_WITHDRAW,
  LUCK_GOOD_HEADROOM,
  LUCK_BAD_HEADROOM,
  LUCK_SEVERE_HEADROOM,
  LUCK_GOOD_FORCE_WIN,
  LUCK_BAD_FORCE_LOSS,
  LUCK_SEVERE_FORCE_LOSS,
} from "../config";
import { getCurrentUser, playCeiling } from "./store";

// Current player-er fresh balance (bet kata-r POR) + ceiling.
export function luckContext() {
  const u = getCurrentUser();
  if (!u) return { balance: 0, ceiling: MIN_WITHDRAW };
  return { balance: u.balance || 0, ceiling: playCeiling(u.id) };
}

// Balance theke luck mode: ceiling theke koto niche tar upor base kore.
// good: 100+ niche — player-ke jit te dao (hook)
// normal: 50-100 niche — natural odds, kono hostokkhep nai
// bad: 20-50 niche — beshirbhag har
// severe: 20-er kom niche — pray shob har
export function luckMode(balance, ceiling) {
  const head = (Number(ceiling) || MIN_WITHDRAW) - (Number(balance) || 0);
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
//  (1) Headroom band: the closer the pre-bet balance is to the ceiling, the
//      lower the crash. Early (~100) the plane flies high (2-5x, the hook);
//      near the ceiling it crashes at ~1.00x, before anyone can click Cash
//      Out at a real profit. This is a soft wall — the player can profit
//      early but can never climb near 250, because above ~150-190 the
//      crashes are so low they keep losing and drift back down.
//  (2) Bet cap: even a cash-out exactly at the crash point can never take
//      the balance to the ceiling (final = postBet + bet*crash < ceiling).
// Cash Out always pays the multiplier it shows. A win is NEVER flipped to
// a loss after the player clicked — that would be cheating. The ceiling is
// enforced by the crash point itself, set before the flight.
export function flyCrashPoint(postBetBalance, bet, ceiling) {
  const b = Math.max(0, Number(postBetBalance) || 0);
  const amt = Math.max(1, Number(bet) || 1);
  const ceil = Number(ceiling) || MIN_WITHDRAW;
  const head = ceil - (b + amt); // pre-bet headroom
  const r = Math.random();
  let crash;
  if (head >= 100) crash = 2.0 + r * 3.0; // 2.0-5.0x — generous early
  else if (head >= 60) crash = 1.1 + r * 0.9; // 1.1-2.0x
  else if (head >= 30) crash = 1.0 + r * 0.04; // 1.00-1.04x — below any real cash-out
  else if (head >= 10) crash = 1.0 + r * 0.02; // 1.00-1.02x
  else crash = 1.0 + r * 0.01; // 1.00-1.01x — barely takes off
  const cap = (ceil - b - 1) / amt;
  crash = Math.min(crash, cap);
  return Math.max(1.0, crash);
}

// Win-ta ceiling chhariye jabe kina. postBetBalance = bet kata-r POR-er
// balance. Refund / stake-return (win <= bet) kokhono cross kore na —
// oita balance baray na, tai guard lage na.
export function winCrossesCeiling(postBetBalance, winAmount, bet, ceiling) {
  const raw = Math.max(0, Math.floor(Number(winAmount) || 0));
  const b = Math.max(0, Math.floor(Number(bet) || 0));
  if (raw <= b) return false;
  return (Number(postBetBalance) || 0) + raw >= (Number(ceiling) || MIN_WITHDRAW);
}
