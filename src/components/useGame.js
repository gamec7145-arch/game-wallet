"use client";
import { useCallback, useEffect, useState } from "react";
import { getCurrentUser, adjustBalance, recordGame, seedDemoData } from "../lib/store";

// Shared hook for every game page.
// - Loads the signed-in user + balance.
// - placeBet(amount): validates and deducts the bet from the balance.
// - settle({ game, bet, winAmount, result }): credits winnings (if any),
//   writes a row to game history, and refreshes the balance.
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

  function settle({ game, bet, winAmount, result }) {
    const u = getCurrentUser();
    if (!u) return;
    if (winAmount > 0) adjustBalance(u.id, winAmount);
    recordGame({ userId: u.id, game, bet, result, winAmount });
    refresh();
  }

  return { user, balance: user?.balance ?? 0, loaded, refresh, placeBet, settle };
}
