"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Lucky Wheel — Crazy Time style: a huge colourful wheel with labelled
// segments (1, 2, 5, 10 and bonus games), and betting tickets below it
// showing what each segment pays. Spin the wheel, land on a segment,
// win bet x that segment's multiplier.
const SEGMENTS = [
  { label: "1", mult: 1, color: "#f59e0b", pays: "PAYS 1X" },
  { label: "2", mult: 2, color: "#3b82f6", pays: "PAYS 2X" },
  { label: "5", mult: 5, color: "#ec4899", pays: "PAYS 5X" },
  { label: "10", mult: 10, color: "#8b5cf6", pays: "PAYS 10X" },
  { label: "COIN FLIP", mult: 4, color: "#06b6d4", pays: "BONUS GAME" },
  { label: "PACHINKO", mult: 6, color: "#f97316", pays: "BONUS GAME" },
  { label: "CASH HUNT", mult: 8, color: "#22c55e", pays: "BONUS GAME" },
  { label: "CRAZY TIME", mult: 10, color: "#ef4444", pays: "BONUS GAME" },
];

export default function WheelPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [landed, setLanded] = useState(null);
  const [pick, setPick] = useState(null);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  const conic = `conic-gradient(${SEGMENTS.map((s, i) => `${s.color} ${i * 45}deg ${(i + 1) * 45}deg`).join(", ")})`;

  function spin() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setSpinning(true); setResult("Spinning…"); setWin(null); setLanded(null);
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    let idx = Math.floor(Math.random() * SEGMENTS.length);
    const wouldWinIdx = (i) => pick === null || pick === i;
    const winOfIdx = (i) => (wouldWinIdx(i) ? amt * SEGMENTS[i].mult : 0);
    const loserIdxs = SEGMENTS.map((_, i) => i).filter((i) => !wouldWinIdx(i));
    const randomLoser = () => (loserIdxs.length ? loserIdxs[Math.floor(Math.random() * loserIdxs.length)] : 0);
    const forceWinIdx = pick !== null ? pick : 1;
    if (force === "win" && !wouldWinIdx(idx) && !winCrossesCeiling(balance, amt * SEGMENTS[forceWinIdx].mult, amt, ceiling)) idx = forceWinIdx;
    else if (force === "loss" && wouldWinIdx(idx)) idx = randomLoser();
    if (wouldWinIdx(idx) && winCrossesCeiling(balance, winOfIdx(idx), amt, ceiling)) idx = randomLoser();
    const seg = SEGMENTS[idx];
    const target = rotation + 1440 + idx * 45 + 22;
    setRotation(target);
    setTimeout(() => {
      setLanded(seg);
      const won = pick === null || pick === idx;
      const winAmount = won ? Math.floor(amt * seg.mult) : 0;
      const text = won
        ? `Wheel landed on ${seg.label} — you won ${CURRENCY}${winAmount} (${seg.mult}x)!`
        : `Wheel landed on ${seg.label}, you picked ${SEGMENTS[pick].label} — you lost.`;
      setResult(text); setWin(won); setSpinning(false);
      settle({ game: "Lucky Wheel", bet: amt, winAmount, result: text });
    }, 2600);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Lucky Wheel</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1> Crazy Wheel</h1>
        <p className="muted">Pick a ticket below (or spin without picking), then spin the wheel. Land on your ticket to win bet x its multiplier. Bonus games pay 4x–10x.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={spinning} />
      <div className="card" style={{ textAlign: "center" }}>
        <div className="crazy-wheel-wrap">
          <div className="crazy-pointer">▼</div>
          <div className={`crazy-wheel ${spinning ? "btn-glow" : ""}`} style={{ background: conic, transform: `rotate(${rotation}deg)` }}>
            {SEGMENTS.map((s, i) => (
              <span key={i} className="crazy-seg" style={{ transform: `rotate(${i * 45 + 22}deg) translateY(calc(var(--wr) * -0.77))` }}>{s.label}</span>
            ))}
          </div>
          <span className="crazy-hub">{landed === null ? "SPIN" : landed.label}</span>
        </div>
        <div className="crazy-tickets">
          {SEGMENTS.map((s, i) => (
            <button key={i} type="button" className={`crazy-ticket ${pick === i ? "picked" : ""}`} style={{ borderColor: s.color }} onClick={() => setPick(pick === i ? null : i)} disabled={spinning}>
              <span className="crazy-ticket-label" style={{ color: s.color }}>{s.label}</span>
              <span className="muted">{s.pays}</span>
            </button>
          ))}
        </div>
        <button className="btn" onClick={spin} disabled={spinning}>SPIN WHEEL</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
