"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { CURRENCY } from "../../../config";

// Color Prediction: pick Red, Green or Violet.
// Red/Green hit often and pay 2x; Violet is rare (10%) and pays 9x.
export default function ColorPage() {
  const { user, balance, loaded, placeBet, settle, playResult } = useGame();
  const [bet, setBet] = useState("50");
  const [pick, setPick] = useState("red");
  const [landed, setLanded] = useState(null);
  const [cycling, setCycling] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  const COLORS = {
    red: { hex: "#ef4444", label: "Red", mult: 2 },
    green: { hex: "#22c55e", label: "Green", mult: 2 },
    violet: { hex: "#a855f7", label: "Violet", mult: 9 },
  };

  function play() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setCycling(true); setResult("Drawing…"); setWin(null);
    // Colors flash rapidly like a real prediction draw, then it lands.
    const keys = ["red", "green", "violet"];
    const cycler = setInterval(() => {
      setLanded(keys[Math.floor(Math.random() * keys.length)]);
    }, 110);
    const roll = Math.random();
    const color = roll < 0.1 ? "violet" : roll < 0.55 ? "red" : "green";
    setTimeout(() => {
      clearInterval(cycler);
      setCycling(false);
      setLanded(color);
      const won = color === pick;
      const winAmount = won ? amt * COLORS[pick].mult : 0;
      const text = won
        ? `It landed ${COLORS[color].label}! You won ${CURRENCY}${winAmount} (${COLORS[pick].mult}x)!`
        : `It landed ${COLORS[color].label} — you lost.`;
      const r = playResult({ text, lossText: `It landed ${COLORS[color].label} — you lost.`, flipText: `It landed ${COLORS[color].label} — win-ta line chhariye jeto, tai loss holo.`, winAmount, bet: amt });
      setResult(r.text); setWin(r.credited > 0);
      settle({ game: "Color Prediction", bet: amt, winAmount: r.credited, result: r.text });
    }, 900);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Color Prediction</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>Color Prediction</h1>
        <p className="muted">Red / Green pay 2x · Violet is rare and pays 9x.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={false} />
      <div className="card" style={{ textAlign: "center" }}>
        <div className={cycling ? "color-cycle" : ""} style={{ display: "flex", justifyContent: "center", padding: "8px 0" }}>{landed ? (<span className="color-dot-big" style={{ background: COLORS[landed].hex }} />) : (<span style={{ fontSize: 64 }}>?</span>)}</div>
        <div style={{ fontSize: 20, fontWeight: 800 }}>{landed ? COLORS[landed].label : "Pick a color"}</div>
        <div>
          {Object.entries(COLORS).map(([id, c]) => (
            <button key={id} type="button" className="chip" style={pick === id ? { borderColor: "#4ade80" } : {}} onClick={() => setPick(id)}>
              {c.label} ({c.mult}x)
            </button>
          ))}
        </div>
        <button className="btn" onClick={play} disabled={cycling}>PREDICT</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
