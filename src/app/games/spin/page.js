"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { GAME_CONFIG, CURRENCY } from "../../../config";

const SYMBOLS = ["🍒", "🍋", "⭐", "💎", "7️⃣", "🔔"];

// Spin (real slot machine): 3 vertical reels. Each reel is a long strip of
// symbols that scrolls down fast and stops one reel after another —
// reel 1 stops first, then 2, then 3. 3 same = 10x, 2 same = 2x.
function makeStrip(finalSymbol) {
  const strip = [];
  for (let i = 0; i < 18; i++) strip.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
  strip.push(finalSymbol);
  return strip;
}

export default function SpinPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [strips, setStrips] = useState([["🎰"], ["🎰"], ["🎰"]]);
  const [pos, setPos] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function spin() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    const final = [0, 1, 2].map(() => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
    const newStrips = final.map((f) => makeStrip(f));
    setStrips(newStrips);
    setPos(0);
    setSpinning(true); setResult("Spinning…"); setWin(null);
    // Start the strips at the top, then let them scroll down to the final symbol.
    setTimeout(() => setPos((newStrips[0].length - 1) * 72), 40);
    // Reels stop one by one: 900ms / 1300ms / 1700ms.
    setTimeout(() => {
      const r = final;
      let winAmount = 0; let text = "";
      if (r[0] === r[1] && r[1] === r[2]) { winAmount = amt * GAME_CONFIG.spin.threeMatch; text = `JACKPOT! 3x ${r[0]} — you won ${CURRENCY}${winAmount}`; }
      else if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) { winAmount = amt * GAME_CONFIG.spin.twoMatch; text = `2 matching! You won ${CURRENCY}${winAmount}`; }
      else { text = "No match — you lost."; }
      setResult(text); setWin(winAmount > 0);
      settle({ game: "Spin", bet: amt, winAmount, result: text });
      setSpinning(false);
    }, 1750);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>🎰 Spin</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  const durations = [0.9, 1.3, 1.7];

  return (
    <div>
      <div className="card">
        <h1>🎰 Spin — Slots</h1>
        <p className="muted">3 same symbols = {GAME_CONFIG.spin.threeMatch}x · 2 same = {GAME_CONFIG.spin.twoMatch}x</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={spinning} />
      <div className="card slot-machine" style={{ textAlign: "center" }}>
        <div className="slot-reels">
          {strips.map((strip, i) => (
            <div key={i} className="slot-reel">
              <div
                className="slot-strip"
                style={{
                  transform: `translateY(-${pos}px)`,
                  transitionDuration: `${durations[i]}s`,
                }}
              >
                {strip.map((s, j) => (
                  <div key={j} className="slot-symbol">{s}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button className={`btn btn-spin ${!spinning ? "btn-glow" : ""}`} onClick={spin} disabled={spinning}>🎰 SPIN</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games">← All games</Link>
    </div>
  );
}
