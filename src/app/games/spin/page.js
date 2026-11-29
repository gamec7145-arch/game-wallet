"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { GAME_CONFIG, CURRENCY } from "../../../config";

const SYMBOLS = ["🍒", "🍋", "⭐", "💎", "7️⃣", "🔔"];

// Spin (slots): 3 reels. 3 same = 10x, 2 same = 2x, otherwise lose.
export default function SpinPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [reels, setReels] = useState(["🎰", "🎰", "🎰"]);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function spin() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setSpinning(true); setResult("Spinning…"); setWin(null);
    setTimeout(() => {
      const r = [0, 1, 2].map(() => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
      setReels(r);
      let winAmount = 0; let text = "";
      if (r[0] === r[1] && r[1] === r[2]) { winAmount = amt * GAME_CONFIG.spin.threeMatch; text = `JACKPOT! 3x ${r[0]} — you won ${CURRENCY}${winAmount}`; }
      else if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) { winAmount = amt * GAME_CONFIG.spin.twoMatch; text = `2 matching! You won ${CURRENCY}${winAmount}`; }
      else { text = "No match — you lost."; }
      setResult(text); setWin(winAmount > 0);
      settle({ game: "Spin", bet: amt, winAmount, result: text });
      setSpinning(false);
    }, 800);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>🎰 Spin</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>🎰 Spin</h1>
        <p className="muted">3 same symbols = {GAME_CONFIG.spin.threeMatch}x · 2 same = {GAME_CONFIG.spin.twoMatch}x</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={spinning} />
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 64 }}>{reels.join(" ")}</div>
        <button className="btn" onClick={spin} disabled={spinning}>SPIN</button>
        {result && <p className={`result ${win === true ? "win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games">← All games</Link>
    </div>
  );
}
