"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { GAME_CONFIG, CURRENCY } from "../../../config";

// Fly (crash game): a rocket flies and the multiplier rises.
// Cash out before it crashes to win bet x multiplier.
// If it crashes first, you lose the bet.
export default function FlyPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [mult, setMult] = useState(1);
  const [flying, setFlying] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);
  const crashRef = useRef(0);
  const multRef = useRef(1);
  const betRef = useRef(0);
  const settledRef = useRef(false);

  useEffect(() => () => clearInterval(window.__flyTimer), []);

  function start() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    betRef.current = amt; settledRef.current = false;
    crashRef.current = GAME_CONFIG.fly.minCrash + Math.random() * (GAME_CONFIG.fly.maxCrash - GAME_CONFIG.fly.minCrash);
    multRef.current = 1; setMult(1); setResult("Flying… cash out before it crashes!"); setWin(null); setFlying(true);
    window.__flyTimer = setInterval(() => {
      multRef.current = +(multRef.current + 0.05 + Math.random() * 0.12).toFixed(2);
      setMult(multRef.current);
      if (multRef.current >= crashRef.current) {
        clearInterval(window.__flyTimer);
        setFlying(false);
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
        <h1>🚀 Fly</h1>
        <p className="muted">Multiplier rises from 1.00x. Crash point is random between {GAME_CONFIG.fly.minCrash}x and {GAME_CONFIG.fly.maxCrash}x. Cash out in time!</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={flying} />
      <div className="card" style={{ textAlign: "center" }}>
        <div className="rocket-stage">
          <span className="rocket-cloud" style={{ left: "12%", top: "18%" }}>☁️</span>
          <span className="rocket-cloud" style={{ left: "72%", top: "32%", animationDelay: ".8s" }}>☁️</span>
          <span className="rocket-cloud" style={{ left: "40%", top: "8%", animationDelay: "1.4s" }}>⭐</span>
          {flying && <div className="rocket-trail" style={{ height: `${Math.min(120, mult * 12)}px` }} />}
          <div
            className={`rocket ${flying ? "rocket-flying" : ""} ${!flying && win === false && mult > 1 ? "rocket-crashed" : ""}`}
            style={{ bottom: `${12 + Math.min(96, (mult - 1) * 22)}px` }}
          >
            {flying ? "🚀" : win === false && mult > 1 ? "💥" : "🛬"}
          </div>
        </div>
        <div className={`balance ${flying ? "mult-big" : ""}`}>{mult.toFixed(2)}x</div>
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
