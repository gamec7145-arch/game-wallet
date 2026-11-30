"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Plinko: drop a ball through 6 rows of pegs. It bounces left, straight or
// right at each row and lands in one of 7 slots. Outer slots pay 10x,
// next ones 2x, middle ones 1x / 0.5x.
const SLOTS = [10, 2, 1, 0.5, 1, 2, 10];
const PEG_X = [30, 70, 110, 150, 190, 230, 270];
const PEG_Y = [30, 62, 94, 126, 158, 190];

function genPath() {
  let col = 3;
  const cols = [];
  for (let r = 0; r < 6; r++) {
    col = Math.max(0, Math.min(6, col + [-1, 0, 1][Math.floor(Math.random() * 3)]));
    cols.push(col);
  }
  return cols;
}

export default function PlinkoPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [dropping, setDropping] = useState(false);
  const [ballPos, setBallPos] = useState({ col: 3, y: 6 });
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function drop() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    const slotFits = (mult) => {
      // A win that would cross the ceiling never fits — re-roll to a loss slot.
      if (mult > 1 && winCrossesCeiling(balance, amt * mult, amt, ceiling)) return false;
      if (force === "win") return mult >= 2;
      if (force === "loss") return mult <= 1;
      return true;
    };
    let cols = genPath();
    for (let t = 0; t < 30; t++) {
      if (slotFits(SLOTS[cols[5]])) break;
      cols = genPath();
    }
    const finalCol = cols[5];
    const slotMult = SLOTS[finalCol];
    const positions = [
      { col: 3, y: 6 },
      ...cols.map((c, r) => ({ col: c, y: 30 + r * 32 })),
      { col: finalCol, y: 230 },
    ];
    setDropping(true); setResult("Dropping…"); setWin(null);
    let i = 0;
    setBallPos(positions[0]);
    const timer = setInterval(() => {
      i++;
      if (i < positions.length) {
        setBallPos(positions[i]);
      } else {
        clearInterval(timer);
        const winAmount = Math.floor(amt * slotMult);
        const won = slotMult > 1;
        let text;
        if (slotMult > 1) text = `Ball landed on ${slotMult}x — you won ${CURRENCY}${winAmount}`;
        else if (slotMult === 1) text = `Ball landed on 1x — bet returned.`;
        else text = `Ball landed on ${slotMult}x — you lost.`;
        setResult(text); setWin(won); setDropping(false);
        settle({ game: "Plinko", bet: amt, winAmount, result: text });
      }
    }, 140);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Plinko</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  const ballX = 30 + ballPos.col * 40;

  return (
    <div>
      <div className="card">
        <h1>Plinko</h1>
        <p className="muted">Drop the ball through the pegs. Outer slots pay 10x, next ones 2x, middle ones 1x / 0.5x.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={dropping} />
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ position: "relative", width: 300, height: 260, margin: "0 auto" }}>
          {PEG_Y.map((y) => PEG_X.map((x) => (
            <span key={`${x}-${y}`} style={{ position: "absolute", left: x - 4, top: y - 4, width: 8, height: 8, borderRadius: "50%", background: "#475569" }} />
          )))}
          {SLOTS.map((mult, i) => (
            <span key={i} style={{ position: "absolute", left: 10 + i * 40, top: 225, width: 40, height: 30, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fbbf24", background: "#1e293b", border: "1px solid #475569", borderRadius: 6 }}>
              {mult}x
            </span>
          ))}
          <span style={{ position: "absolute", left: ballX - 9, top: ballPos.y - 9, width: 18, height: 18, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #fde68a, #f59e0b)", boxShadow: "0 0 10px rgba(245, 158, 11, .7)" }} />
        </div>
        <button className="btn" onClick={drop} disabled={dropping} style={{ marginTop: 12 }}>DROP BALL</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
