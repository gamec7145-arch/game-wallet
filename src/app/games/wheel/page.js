"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { GAME_CONFIG, CURRENCY } from "../../../config";

// Lucky Wheel: spin the wheel, land on a multiplier (0x–10x)
// and win bet x multiplier.
export default function WheelPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState(null);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function spin() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setSpinning(true); setResult("Spinning…"); setWin(null); setLanded(null);
    const segments = GAME_CONFIG.wheel.segments;
    const idx = Math.floor(Math.random() * segments.length);
    const mult = segments[idx];
    const target = rotation + 1440 + idx * (360 / segments.length);
    setRotation(target);
    setTimeout(() => {
      setLanded(mult);
      const winAmount = Math.floor(amt * mult);
      const text = mult === 0 ? "Wheel landed on 0x — you lost." : `Wheel landed on ${mult}x — you won ${CURRENCY}${winAmount}!`;
      setResult(text); setWin(winAmount > 0); setSpinning(false);
      settle({ game: "Lucky Wheel", bet: amt, winAmount, result: text });
    }, 2600);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>🎡 Lucky Wheel</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>🎡 Lucky Wheel</h1>
        <p className="muted">Segments: {GAME_CONFIG.wheel.segments.map((s) => `${s}x`).join(" · ")}. Land on a multiplier to win bet x multiplier.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={spinning} />
      <div className="card" style={{ textAlign: "center" }}>
        <div className={`wheel ${spinning ? "btn-glow" : ""}`} style={{ transform: `rotate(${rotation}deg)` }}>
          {landed === null ? "🎡" : `${landed}x`}
        </div>
        <button className="btn" onClick={spin} disabled={spinning}>SPIN WHEEL</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games">← All games</Link>
    </div>
  );
}
