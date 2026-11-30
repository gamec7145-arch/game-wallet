"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Tower: climb 5 levels. Each level has 3 tiles and 1 hidden bomb.
// Pick the safe tile to climb — each level raises the multiplier.
// Cash out any time, or clear level 5 for 10x. Hit a bomb and you lose.
const MULTS = [1.5, 2, 3, 5, 10];

export default function TowerPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [bombs, setBombs] = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [bombKey, setBombKey] = useState(null);
  const [cleared, setCleared] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  const currentMult = cleared > 0 ? MULTS[cleared - 1] : 1;

  function start() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setBombs(Array.from({ length: 5 }, () => Math.floor(Math.random() * 3)));
    setRevealed([]); setBombKey(null); setCleared(0); setPlaying(true);
    setResult("Click a tile on Level 1 — avoid the bomb!"); setWin(null);
  }

  function clickTile(level, tile) {
    if (!playing || level !== cleared + 1) return;
    const amt = Number(bet);
    // Hidden luck: balance kom hole bomb-e click korleo tile-ta safe hoye
    // jabe, 250-er kachakachi hole safe tile-o bomb hoye jabe; ar je
    // tile-e click korle cash-out win-ta ceiling chhariye jeto, setao bomb.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    const cashWin = Math.floor(amt * MULTS[cleared]);
    let isBomb = bombs[level - 1] === tile;
    if (!isBomb) {
      if (force === "loss" || winCrossesCeiling(balance, cashWin, amt, ceiling)) isBomb = true;
    } else if (force === "win") {
      // Luck valo — bomb-ta sore gelo, tile-ta safe.
      isBomb = false;
      setBombs(bombs.map((b, i) => (i === level - 1 ? -1 : b)));
    }
    const key = (level - 1) * 3 + tile;
    setRevealed([...revealed, key]);
    if (isBomb) {
      setPlaying(false);
      setBombKey(key);
      const text = `Bomb on level ${level}! You lost ${CURRENCY}${amt}`;
      setResult(text); setWin(false);
      settle({ game: "Tower", bet: amt, winAmount: 0, result: text });
    } else {
      const newCleared = cleared + 1;
      setCleared(newCleared);
      if (newCleared === 5) {
        const winAmount = Math.floor(amt * MULTS[4]);
        const text = `Tower cleared! 10x — you won ${CURRENCY}${winAmount}`;
        setPlaying(false); setResult(text); setWin(true);
        settle({ game: "Tower", bet: amt, winAmount, result: text });
      } else {
        setResult(`Level ${level} cleared! Multiplier now ${MULTS[newCleared - 1]}x — cash out or climb higher.`);
      }
    }
  }

  function cashOut() {
    if (!playing || cleared === 0) return;
    // Cash-out win kokhono ceiling chharate pare na — tile click-er
    // guard age thekei mult-ta oi porjonto jete dey nai.
    const amt = Number(bet);
    const winAmount = Math.floor(amt * currentMult);
    const text = `Cashed out at ${currentMult}x — you won ${CURRENCY}${winAmount}`;
    setPlaying(false); setResult(text); setWin(winAmount > 0);
    settle({ game: "Tower", bet: amt, winAmount, result: text });
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Tower</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>Tower</h1>
        <p className="muted">Climb 5 levels — 1 bomb hides in each row of 3 tiles. Each level raises the multiplier up to 10x. Cash out any time.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={playing} />
      <div className="card" style={{ textAlign: "center" }}>
        <p>Multiplier: <strong>{currentMult}x</strong> · Cleared: {cleared}/5 levels</p>
        {[5, 4, 3, 2, 1].map((level) => (
          <div key={level} style={{ display: "flex", gap: 6, justifyContent: "center", alignItems: "center", marginBottom: 6 }}>
            <span style={{ width: 34, fontWeight: 800, fontSize: 13, color: playing && level === cleared + 1 ? "#fbbf24" : "#94a3b8" }}>L{level}</span>
            {[0, 1, 2].map((tile) => {
              const key = (level - 1) * 3 + tile;
              const isRevealed = revealed.includes(key);
              const isBomb = bombKey === key;
              const isCurrent = playing && level === cleared + 1;
              return (
                <button
                  key={tile}
                  className="tile"
                  disabled={!isCurrent || isRevealed}
                  onClick={() => clickTile(level, tile)}
                >
                  {isRevealed ? (isBomb ? "X" : "◆") : "?"}
                </button>
              );
            })}
            <span style={{ width: 34, fontSize: 12, color: "#94a3b8" }}>{MULTS[level - 1]}x</span>
          </div>
        ))}
        <div style={{ marginTop: 12 }}>
          {!playing ? (
            <button className="btn" onClick={start}>START TOWER</button>
          ) : (
            <button className="btn btn-gold" onClick={cashOut} disabled={cleared === 0}>
              CASH OUT ({CURRENCY}{Math.floor(Number(bet) * currentMult)})
            </button>
          )}
        </div>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
