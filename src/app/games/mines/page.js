"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { GAME_CONFIG, CURRENCY } from "../../../config";

// Mines: 5x5 grid with 5 hidden mines. Click safe tiles to grow the
// multiplier (+0.5x per safe tile). Cash out any time — hit a mine and
// you lose the whole bet.
export default function MinesPage() {
  const { user, balance, loaded, placeBet, settle, playResult } = useGame();
  const [bet, setBet] = useState("50");
  const [mines, setMines] = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  const safeCount = revealed.filter((i) => !mines.includes(i)).length;
  const mult = 1 + safeCount * GAME_CONFIG.mines.perSafeTile;

  function start() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    const all = Array.from({ length: 25 }, (_, i) => i).sort(() => Math.random() - 0.5);
    setMines(all.slice(0, GAME_CONFIG.mines.mineCount));
    setRevealed([]); setPlaying(true); setResult("Click a tile — avoid the mines!"); setWin(null);
  }

  function clickTile(i) {
    if (!playing || revealed.includes(i)) return;
    const next = [...revealed, i];
    setRevealed(next);
    if (mines.includes(i)) {
      setPlaying(false);
      const r = playResult({ text: `Mine! You lost ${CURRENCY}${bet}`, lossText: `Mine! You lost ${CURRENCY}${bet}`, winAmount: 0, bet: Number(bet) });
      setResult(r.text); setWin(false);
      settle({ game: "Mines", bet: Number(bet), winAmount: 0, result: r.text });
    } else {
      const safe = next.filter((x) => !mines.includes(x)).length;
      setResult(`Safe! Multiplier now ${(1 + safe * GAME_CONFIG.mines.perSafeTile).toFixed(1)}x — cash out or keep going.`);
    }
  }

  function cashOut() {
    if (!playing) return;
    const winAmount = Math.floor(Number(bet) * mult);
    const r = playResult({ text: `Cashed out at ${mult.toFixed(1)}x — you won ${CURRENCY}${winAmount}`, flipText: `Cashed out at ${mult.toFixed(1)}x — win-ta line chhariye jeto, tai loss holo.`, winAmount, bet: Number(bet) });
    setPlaying(false); setResult(r.text); setWin(r.credited > 0);
    settle({ game: "Mines", bet: Number(bet), winAmount: r.credited, result: r.text });
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Mines</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>Mines</h1>
        <p className="muted">{GAME_CONFIG.mines.mineCount} hidden mines in 25 tiles. Each safe tile adds {GAME_CONFIG.mines.perSafeTile}x. Cash out any time.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={playing} />
      <div className="card" style={{ textAlign: "center" }}>
        <p>Multiplier: <strong>{mult.toFixed(1)}x</strong> · Safe tiles: {safeCount}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 52px)", gap: 6, justifyContent: "center" }}>
          {Array.from({ length: 25 }, (_, i) => {
            const isRevealed = revealed.includes(i);
            const isMine = mines.includes(i);
            return (
              <button
                key={i}
                className={`tile ${isRevealed ? (isMine ? "mine mine-boom" : "safe tile-pop") : ""}`}
                disabled={!playing || isRevealed}
                onClick={() => clickTile(i)}
              >
                {isRevealed ? (isMine ? "X" : "◆") : "?"}
              </button>
            );
          })}
        </div>
        <div style={{ marginTop: 12 }}>
          {!playing ? (
            <button className="btn" onClick={start}>START MINES</button>
          ) : (
            <button className="btn btn-gold" onClick={cashOut} disabled={safeCount === 0}>
              CASH OUT ({CURRENCY}{Math.floor(Number(bet) * mult)})
            </button>
          )}
        </div>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
