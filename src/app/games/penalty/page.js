"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Penalty Shootout: pick a corner, shoot. If the goalkeeper dives to a
// different corner it is a GOAL (2x). Same corner — SAVED, you lose.
const CORNERS = ["left", "center", "right"];
const KEEPER_LEFT = { left: 8, center: 128, right: 248 };
const BALL_POS = {
  spot: { left: 140, top: 125 },
  left: { left: 20, top: 30 },
  center: { left: 140, top: 30 },
  right: { left: 260, top: 30 },
};

export default function PenaltyPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [shot, setShot] = useState(null);
  const [keeper, setKeeper] = useState("center");
  const [kicked, setKicked] = useState(false);
  const [shooting, setShooting] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function pickCorner(c) {
    if (shooting) return;
    setShot(c);
    setKeeper("center");
    setKicked(false);
  }

  function shoot() {
    if (!shot) { setResult("Pick a corner first — Left, Center or Right."); return; }
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    const others = CORNERS.filter((c) => c !== shot);
    let dive;
    if (force === "win") {
      dive = winCrossesCeiling(balance, amt * 2, amt, ceiling)
        ? shot
        : others[Math.floor(Math.random() * others.length)];
    } else if (force === "loss") {
      dive = shot;
    } else {
      dive = CORNERS[Math.floor(Math.random() * 3)];
      if (dive !== shot && winCrossesCeiling(balance, amt * 2, amt, ceiling)) dive = shot;
    }
    setKeeper(dive); setKicked(true); setShooting(true); setResult("Shooting…"); setWin(null);
    setTimeout(() => {
      const goal = dive !== shot;
      const winAmount = goal ? amt * 2 : 0;
      const text = goal
        ? `GOAL! The keeper went ${dive} — you won ${CURRENCY}${winAmount} (2x)!`
        : `SAVED! The keeper went ${shot} and stopped it.`;
      setResult(text); setWin(goal); setShooting(false);
      setShot(null); setKicked(false);
      settle({ game: "Penalty Shootout", bet: amt, winAmount, result: text });
    }, 600);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Penalty Shootout</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  const ball = kicked ? BALL_POS[shot] : BALL_POS.spot;

  return (
    <div>
      <div className="card">
        <h1>Penalty Shootout</h1>
        <p className="muted">Pick a corner and shoot. If the goalkeeper dives elsewhere it is a GOAL and pays 2x — same corner and it is SAVED.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={shooting} />
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ position: "relative", width: 300, height: 150, margin: "0 auto 16px" }}>
          <div style={{ position: "absolute", top: 0, left: 0, width: 300, height: 110, background: "#f8fafc", border: "4px solid #fff", borderRadius: 6, overflow: "hidden" }}>
            {CORNERS.map((c, i) => (
              <button
                key={c}
                type="button"
                onClick={() => pickCorner(c)}
                disabled={shooting}
                style={{
                  position: "absolute", top: 0, bottom: 0, left: i * 100, width: 100, zIndex: 1,
                  background: shot === c ? "rgba(245,197,24,.3)" : "transparent",
                  border: "none", borderRight: i < 2 ? "1px dashed #94a3b8" : "none",
                  cursor: shooting ? "default" : "pointer", color: "#64748b", fontWeight: 800, fontSize: 11,
                  display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 6,
                }}
              >
                {c.toUpperCase()}
              </button>
            ))}
            <div
              style={{
                position: "absolute", top: 33, left: KEEPER_LEFT[keeper], width: 44, height: 44,
                borderRadius: "50%", background: "#f5c518", color: "#111827", zIndex: 2, pointerEvents: "none",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 900, fontSize: 13, transition: "left 0.5s",
              }}
            >
              GK
            </div>
          </div>
          <div style={{ position: "absolute", top: 110, left: 0, width: 300, height: 40, background: "#22c55e", borderRadius: "0 0 8px 8px" }} />
          <div
            style={{
              position: "absolute", top: ball.top, left: ball.left, width: 20, height: 20, zIndex: 3, pointerEvents: "none",
              borderRadius: "50%", background: "#fff", border: "2px solid #111827", color: "#111827",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
              transition: "left 0.5s, top 0.5s",
            }}
          >
            ●
          </div>
        </div>
        <p className="muted" style={{ margin: "0 0 12px" }}>
          {shot ? `Shooting: ${shot}` : "Tap a corner of the goal, then shoot."}
        </p>
        <button className="btn" onClick={shoot} disabled={shooting || !shot}>SHOOT</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
