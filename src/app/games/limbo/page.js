"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Limbo: pick a target multiplier. A crash point is drawn — if it reaches
// your target you win target x your bet, otherwise you lose. Higher target,
// lower chance, bigger win.
const TARGETS = [1.5, 2, 3, 5, 10];

export default function LimboPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [target, setTarget] = useState(2);
  const [shown, setShown] = useState(1);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function play() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    let crash;
    if (force === "win") crash = target * (1 + Math.random() * 1.5);
    else if (force === "loss") crash = 1 + Math.random() * (target - 1) * 0.9;
    else crash = 1 / (1 - Math.random() * 0.99);
    if (crash >= target && winCrossesCeiling(balance, amt * target, amt, ceiling)) {
      crash = 1 + Math.random() * (target - 1) * 0.9;
    }
    setRunning(true); setResult("Counting up…"); setWin(null);
    let cur = 1;
    setShown(1);
    const timer = setInterval(() => {
      cur = cur + (crash - cur) * 0.12;
      if (crash - cur < 0.01) {
        clearInterval(timer);
        setShown(crash);
        const won = crash >= target;
        const winAmount = won ? Math.floor(amt * target) : 0;
        const text = won
          ? `Crashed at ${crash.toFixed(2)}x — you won ${CURRENCY}${winAmount} (${target}x)!`
          : `Crashed at ${crash.toFixed(2)}x, below your ${target}x target — you lost.`;
        setResult(text); setWin(won); setRunning(false);
        settle({ game: "Limbo", bet: amt, winAmount, result: text });
      } else {
        setShown(cur);
      }
    }, 50);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Limbo</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>Limbo</h1>
        <p className="muted">Pick a target multiplier. If the crash point reaches it, you win target x your bet.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={running} />
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: win === true ? "#4ade80" : win === false ? "#f87171" : "#fbbf24", lineHeight: 1.1 }}>
          {shown.toFixed(2)}x
        </div>
        <p className="muted">Target: <strong>{target}x</strong> · Win chance: {Math.round(99 / target)}%</p>
        <div>
          {TARGETS.map((t) => (
            <button key={t} type="button" className="chip" style={target === t ? { borderColor: "#4ade80" } : {}} disabled={running} onClick={() => setTarget(t)}>
              {t}x
            </button>
          ))}
        </div>
        <button className="btn" onClick={play} disabled={running} style={{ marginTop: 12 }}>PLAY LIMBO</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
