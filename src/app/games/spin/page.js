"use client";
import { useState } from "react";
import Link from "next/link";
import { useGame } from "../../../components/useGame";
import { GAME_CONFIG, CURRENCY } from "../../../config";

const SYMBOLS = ["7", "BAR", "A", "K", "◆", "●"];

// Spin — rich slot like the screenshot: multiplier banner on top,
// 3x3 grid of symbols in a gold frame, big round SPIN button at the
// bottom centre with - / + bet controls. Middle row is the payline:
// 3 same = 10x, 2 same = 2x. A full top/bottom row of 3 same pays 5x.
function makeStrip(finalThree) {
  const strip = [];
  for (let i = 0; i < 15; i++) strip.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
  strip.push(...finalThree);
  return strip;
}

export default function SpinPage() {
  const { user, balance, loaded, placeBet, settle, playResult } = useGame();
  const [bet, setBet] = useState("50");
  const [strips, setStrips] = useState([
    ["7", "BAR", "A"], ["◆", "●", "K"], ["A", "7", "BAR"],
  ]);
  const [pos, setPos] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function spin() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    const final = [0, 1, 2].map(() => [0, 1, 2].map(() => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]));
    const newStrips = final.map((f) => makeStrip(f));
    setStrips(newStrips);
    setPos(0);
    setSpinning(true); setResult("Spinning…"); setWin(null);
    setTimeout(() => setPos((newStrips[0].length - 3) * 72), 40);
    setTimeout(() => {
      const mid = final.map((f) => f[1]);
      const top = final.map((f) => f[0]);
      const bot = final.map((f) => f[2]);
      let winAmount = 0; let text = "";
      const rowWin = (row) => (row[0] === row[1] && row[1] === row[2] ? 3 : row[0] === row[1] || row[1] === row[2] || row[0] === row[2] ? 2 : 0);
      const midWin = rowWin(mid);
      if (midWin === 3) { winAmount = amt * GAME_CONFIG.spin.threeMatch; text = `JACKPOT! 3x ${mid[0]} on the middle line — you won ${CURRENCY}${winAmount}`; }
      else if (midWin === 2) { winAmount = amt * GAME_CONFIG.spin.twoMatch; text = `2 matching on the middle line! You won ${CURRENCY}${winAmount}`; }
      else if (rowWin(top) === 3 || rowWin(bot) === 3) { winAmount = amt * 5; text = `3 in a row on the top/bottom line! You won ${CURRENCY}${winAmount} (5x)`; }
      else { text = "No match — you lost."; }
      const r = playResult({ text, lossText: "No match — you lost.", flipText: "Win-ta line chhariye jeto — tai loss holo.", winAmount, bet: amt });
      setResult(r.text); setWin(r.credited > 0);
      settle({ game: "Spin", bet: amt, winAmount: r.credited, result: r.text });
      setSpinning(false);
    }, 1750);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Spin</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  const durations = [0.9, 1.3, 1.7];

  return (
    <div>
      <div className="slot-banner">
        <span>×512</span><span className="slot-banner-big">×1024</span><span>×1</span><span>×2</span><span>×4</span>
      </div>
      <div className="card">
        <h1>Spin — Slots</h1>
        <p className="muted">Middle line: 3 same = {GAME_CONFIG.spin.threeMatch}x · 2 same = {GAME_CONFIG.spin.twoMatch}x · Top/bottom line 3 same = 5x</p>
      </div>
      <div className="card slot-machine" style={{ textAlign: "center" }}>
        <div className="slot-reels slot-reels-3x3">
          {strips.map((strip, i) => (
            <div key={i} className="slot-reel slot-reel-tall">
              <div className="slot-strip" style={{ transform: `translateY(-${pos}px)`, transitionDuration: `${durations[i]}s` }}>
                {strip.map((s, j) => (
                  <div key={j} className="slot-symbol">{s}</div>
                ))}
              </div>
              <div className="slot-payline" />
            </div>
          ))}
        </div>
        <div className="slot-controls">
          <button type="button" className="slot-step" disabled={spinning} onClick={() => setBet(String(Math.max(10, Number(bet) - 10)))}>−</button>
          <span className="slot-bet">{CURRENCY}{bet}</span>
          <button type="button" className="slot-step" disabled={spinning} onClick={() => setBet(String(Number(bet) + 10))}>+</button>
          <button type="button" className={`slot-spin-btn ${!spinning ? "btn-glow" : ""}`} onClick={spin} disabled={spinning}>⟳</button>
          <span className="muted">Balance: {CURRENCY}{balance}</span>
        </div>
        {[10, 50, 100, 500].map((q) => (
          <button key={q} type="button" className="chip" disabled={spinning} onClick={() => setBet(String(q))}>{CURRENCY}{q}</button>
        ))}
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
