"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { GAME_CONFIG, CURRENCY } from "../../../config";

// Fly (crash / Aviator style): a plane takes off and flies across the sky
// from bottom-left to top-right, drawing the multiplier curve behind it.
// The multiplier rises as the plane climbs. Cash out before it crashes —
// if it crashes first, the plane falls and you lose the bet.
export default function FlyPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [mult, setMult] = useState(1);
  const [flying, setFlying] = useState(false);
  const [crashed, setCrashed] = useState(false);
  const [trail, setTrail] = useState([]);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);
  const crashRef = useRef(0);
  const multRef = useRef(1);
  const betRef = useRef(0);
  const settledRef = useRef(false);

  useEffect(() => () => clearInterval(window.__flyTimer), []);

  // Plane position from the multiplier: bottom-left -> top-right curve.
  const px = Math.min(88, (mult - 1) * 14); // % from left
  const py = Math.min(72, Math.pow(mult - 1, 1.4) * 9); // % from bottom

  function start() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    betRef.current = amt; settledRef.current = false;
    crashRef.current = GAME_CONFIG.fly.minCrash + Math.random() * (GAME_CONFIG.fly.maxCrash - GAME_CONFIG.fly.minCrash);
    multRef.current = 1; setMult(1); setTrail([{ x: 4, y: 8 }]);
    setResult("Plane took off! Cash out before it crashes!"); setWin(null);
    setFlying(true); setCrashed(false);
    window.__flyTimer = setInterval(() => {
      multRef.current = +(multRef.current + 0.05 + Math.random() * 0.12).toFixed(2);
      const m = multRef.current;
      setMult(m);
      setTrail((t) => [...t.slice(-60), { x: Math.min(96, 4 + (m - 1) * 14), y: Math.min(88, 8 + Math.pow(m - 1, 1.4) * 9) }]);
      if (m >= crashRef.current) {
        clearInterval(window.__flyTimer);
        setFlying(false); setCrashed(true);
        const text = `💥 Crashed at ${crashRef.current.toFixed(2)}x — you lost ${CURRENCY}${betRef.current}`;
        setResult(text); setWin(false);
        if (!settledRef.current) { settledRef.current = true; settle({ game: "Fly", bet: betRef.current, winAmount: 0, result: text }); }
      }
    }, 120);
  }

  function cashOut() {
    if (!flying) return;
    clearInterval(window.__flyTimer);
    setFlying(false);
    const winAmount = Math.floor(betRef.current * multRef.current);
    const text = `✅ Cashed out at ${multRef.current.toFixed(2)}x — you won ${CURRENCY}${winAmount}`;
    setResult(text); setWin(true);
    if (!settledRef.current) { settledRef.current = true; settle({ game: "Fly", bet: betRef.current, winAmount, result: text }); }
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>🚀 Fly</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>✈️ Fly — Aviator</h1>
        <p className="muted">The plane flies and the multiplier rises from 1.00x. Crash point is random between {GAME_CONFIG.fly.minCrash}x and {GAME_CONFIG.fly.maxCrash}x. Cash out before it crashes!</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={flying} />
      <div className="card" style={{ textAlign: "center" }}>
        <div className="aviator-sky">
          <span className="aviator-sun">☀️</span>
          <span className="aviator-cloud" style={{ top: "14%", animationDuration: "9s" }}>☁️</span>
          <span className="aviator-cloud" style={{ top: "38%", animationDuration: "13s", animationDelay: "-4s" }}>☁️</span>
          <span className="aviator-cloud" style={{ top: "62%", animationDuration: "11s", animationDelay: "-7s" }}>☁️</span>
          <svg className="aviator-trail" viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline
              points={trail.map((p) => `${p.x},${100 - p.y}`).join(" ")}
              fill="none" stroke="#f59e0b" strokeWidth="1.2" strokeLinejoin="round"
            />
          </svg>
          <div
            className={`aviator-plane ${flying ? "aviator-plane-flying" : ""} ${crashed ? "aviator-plane-crashed" : ""}`}
            style={crashed ? { left: `${px}%`, bottom: "4%" } : { left: `${px}%`, bottom: `${py}%` }}
          >
            {crashed ? "💥" : "✈️"}
          </div>
          <div className="aviator-runway">🛫</div>
        </div>
        <div className={`balance aviator-mult ${flying ? "mult-big" : ""} ${win === true ? "win" : ""}`}>{mult.toFixed(2)}x</div>
        {!flying ? (
          <button className="btn btn-glow" onClick={start}>FLY ✈️</button>
        ) : (
          <button className="btn btn-gold" onClick={cashOut}>CASH OUT ({CURRENCY}{Math.floor(Number(bet) * mult)})</button>
        )}
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games">← All games</Link>
    </div>
  );
}
