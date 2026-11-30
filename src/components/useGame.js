"use client";
import { useCallback, useEffect, useState } from "react";
import { getCurrentUser, adjustBalance, recordGame, seedDemoData, playCeiling, zoneLossExtra } from "../lib/store";
import { CURRENCY } from "../config";

// Shared hook for every game page.
// - Loads the signed-in user + balance.
// - placeBet(amount): validates and deducts the bet from the balance.
// - playResult({ text, lossText, flipText, winAmount, bet }): ekta
//   round-er result text + ashol credited amount, danger-zone niyom mene.
//   * Win (winAmount > bet) PUROPURI pay kore (+) — kono trim/kata nai.
//   * Je win balance-ke play ceiling (৳250 line, ba moat deposit)
//     chhariye jeto, seta LOSS hoye jay — flipText dekhay, credited 0.
//     (Refund / stake-return, mane winAmount <= bet, kokhono flip hoy na.)
//   * Harle (winAmount 0) balance zone-e thakle extra penalty kata hoy —
//     penalty-ta text-e janiye deoa hoy, ar settle-e kata hoy.
//     playResult nije balance bodlay na — kata shudhu settle-e.
// - settle({ game, bet, winAmount, result }): credited win add kore /
//   loss-e zone penalty kate, history-te lekhe, balance refresh kore.
//   settle nijeo flip + penalty hisab kore, tai kono game bhule geleo
//   balance kokhono line cross korte parbe na.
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

  const playResult = useCallback(({ text, lossText, flipText, winAmount, bet }) => {
    const u = getCurrentUser();
    if (!u) return { text, credited: 0, flipped: false, penalty: 0 };
    const bal = u.balance || 0; // bet kata-r POR-er balance
    const b = Math.max(0, Math.floor(Number(bet) || 0));
    const pre = bal + b; // bet katar AGER balance
    const ceil = playCeiling(u.id);
    const raw = Math.max(0, Math.floor(Number(winAmount) || 0));
    const penalty = zoneLossExtra(pre, b, ceil);
    const penNote = penalty > 0 ? ` Danger zone-এ extra ${CURRENCY}${penalty} kata holo.` : "";
    if (raw > b && bal + raw >= ceil) {
      return { text: (flipText || lossText || text) + penNote, credited: 0, flipped: true, penalty };
    }
    if (raw === 0) {
      return { text: (lossText || text) + penNote, credited: 0, flipped: false, penalty };
    }
    return { text, credited: raw, flipped: false, penalty: 0 };
  }, []);

  function settle({ game, bet, winAmount, result }) {
    const u = getCurrentUser();
    if (!u) return { credited: 0, flipped: false, penalty: 0 };
    const bal = u.balance || 0;
    const b = Math.max(0, Math.floor(Number(bet) || 0));
    const pre = bal + b;
    const ceil = playCeiling(u.id);
    const raw = Math.max(0, Math.floor(Number(winAmount) || 0));
    let credited = raw, flipped = false;
    // Win jeta ceiling chhariye jeto — flip kore loss baniye dao.
    // (Refund / stake-return kokhono flip hoy na.)
    if (raw > b && bal + raw >= ceil) { credited = 0; flipped = true; }
    let penalty = 0;
    if (credited === 0 && (raw === 0 || flipped)) {
      // Asol har (refund na): balance zone-e thakle extra kata.
      penalty = zoneLossExtra(pre, b, ceil);
      if (penalty > 0) adjustBalance(u.id, -Math.min(penalty, bal));
    } else if (credited > 0) {
      adjustBalance(u.id, credited);
    }
    recordGame({ userId: u.id, game, bet, result, winAmount: credited });
    refresh();
    return { credited, flipped, penalty };
  }

  return { user, balance: user?.balance ?? 0, loaded, refresh, placeBet, settle, playResult };
}
