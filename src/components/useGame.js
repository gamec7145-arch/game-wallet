"use client";
import { useCallback, useEffect, useState } from "react";
import { getCurrentUser, adjustBalance, recordGame, seedDemoData, cappedWinAmount } from "../lib/store";
import { CURRENCY, PLAY_WIN_CAP } from "../config";

// Shared hook for every game page.
// - Loads the signed-in user + balance.
// - placeBet(amount): validates and deducts the bet from the balance.
// - capWin(winAmount): how much of a win may actually be credited.
//   Khela diye balance kokhono PLAY_WIN_CAP (৳249) chhariye jabe na —
//   ৳250 minimum withdraw-er niche. Moat deposit ৳250+ hole cap ta
//   deposit-er soman (nijer taka kokhono kata hoy na).
// - capResult(text, winAmount): same cap, but also fixes the result
//   text so the player sees the real credited amount, plus a short
//   note when a win was trimmed by the cap.
// - settle({ game, bet, winAmount, result }): credits the CAPPED win
//   (if any), writes a row to game history, and refreshes the balance.
//   The cap is enforced here too, so even a game that forgets capWin
//   can never pay past the cap.
export function useGame() {
  const [user, setUser] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(() => {
    setUser(getCurrentUser());
  }, []);

  useEffect(() => {
    seedDemoData();
    refresh();
    setLoaded(true);
  }, [refresh]);

  function placeBet(amount) {
    const amt = Number(amount);
    const u = getCurrentUser();
    if (!u) return { ok: false, error: "Please sign in first." };
    if (!amt || amt < 10) return { ok: false, error: "Minimum bet is ৳10." };
    if (amt > (u.balance || 0)) return { ok: false, error: "Not enough balance. Add money first." };
    adjustBalance(u.id, -amt);
    refresh();
    return { ok: true };
  }

  const capWin = useCallback((winAmount) => {
    const u = getCurrentUser();
    if (!u) return { credited: 0, capped: false, cap: PLAY_WIN_CAP };
    return cappedWinAmount(u.id, u.balance || 0, winAmount);
  }, []);

  const capResult = useCallback((text, winAmount) => {
    const { credited, capped, cap } = capWin(winAmount);
    const note = capped ? ` — khela diye balance ${CURRENCY}${cap}-er upore jabe na` : "";
    const out = winAmount > 0
      ? text.replace(`${CURRENCY}${winAmount}`, `${CURRENCY}${credited}`) + note
      : text;
    return { text: out, credited, capped, cap, note };
  }, [capWin]);

  function settle({ game, bet, winAmount, result }) {
    const u = getCurrentUser();
    if (!u) return { credited: 0, capped: false, cap: PLAY_WIN_CAP };
    const { credited, capped, cap } = capWin(winAmount);
    if (credited > 0) adjustBalance(u.id, credited);
    recordGame({ userId: u.id, game, bet, result, winAmount: credited });
    refresh();
    return { credited, capped, cap };
  }

  return { user, balance: user?.balance ?? 0, loaded, refresh, placeBet, settle, capWin, capResult };
}
