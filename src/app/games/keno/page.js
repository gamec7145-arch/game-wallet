"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Keno: pick 5 numbers from 1-20. 10 numbers are drawn.
// 3 matches = 2x, 4 matches = 5x, 5 matches = 10x.
function payoutFor(matches, amt) {
  if (matches >= 5) return amt * 10;
  if (matches === 4) return amt * 5;
  if (matches === 3) return amt * 2;
  return 0;
}

function shuffled(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Build a 10-number draw that hits exactly `target` of the player's picks.
function buildDraw(picks, target) {
  const hit = shuffled(picks).slice(0, target);
  const notPicked = [];
  for (let n = 1; n <= 20; n++) if (!picks.includes(n)) notPicked.push(n);
  const rest = shuffled(notPicked).slice(0, 10 - target);
  return shuffled([...hit, ...rest]);
}

export default function KenoPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [picks, setPicks] = useState([]);
  const [drawn, setDrawn] = useState([]);
  const [drawing, setDrawing] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function togglePick(n) {
    if (drawing) return;
    setDrawn([]); setResult(""); setWin(null);
    setPicks((prev) =>
      prev.includes(n) ? prev.filter((x) => x !== n) : prev.length >= 5 ? prev : [...prev, n]
    );
  }

  function draw() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    let finalDraw;
    if (force === "win") {
      if (!winCrossesCeiling(balance, amt * 10, amt, ceiling)) finalDraw = buildDraw(picks, 5);
      else if (!winCrossesCeiling(balance, amt * 5, amt, ceiling)) finalDraw = buildDraw(picks, 4);
      else if (!winCrossesCeiling(balance, amt * 2, amt, ceiling)) finalDraw = buildDraw(picks, 3);
      else finalDraw = buildDraw(picks, Math.floor(Math.random() * 3));
    } else if (force === "loss") {
      finalDraw = buildDraw(picks, Math.floor(Math.random() * 3));
    } else {
      const natural = shuffled(Array.from({ length: 20 }, (_, i) => i + 1)).slice(0, 10);
      const m = natural.filter((n) => picks.includes(n)).length;
      const w = payoutFor(m, amt);
      finalDraw = w > 0 && winCrossesCeiling(balance, w, amt, ceiling)
        ? buildDraw(picks, Math.floor(Math.random() * 3))
        : natural;
    }
    setDrawing(true); setResult("Drawing…"); setWin(null); setDrawn([]);
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setDrawn(finalDraw.slice(0, i));
      if (i >= 10) {
        clearInterval(timer);
        const m = finalDraw.filter((n) => picks.includes(n)).length;
        const w = payoutFor(m, amt);
        const won = w > 0;
        const text = won
          ? `You matched ${m} of 5 — you won ${CURRENCY}${w}!`
          : `You matched ${m} of 5 — no win.`;
        setResult(text); setWin(won); setDrawing(false);
        settle({ game: "Keno", bet: amt, winAmount: w, result: text });
      }
    }, 150);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Keno</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  const matches = drawn.filter((n) => picks.includes(n)).length;

  return (
    <div>
      <div className="card">
        <h1>Keno</h1>
        <p className="muted">Pick 5 numbers from 1-20. 10 numbers are drawn — 3 matches pay 2x, 4 pay 5x, all 5 pay 10x.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={drawing} />
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, maxWidth: 340, margin: "0 auto 16px" }}>
          {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
            const isPick = picks.includes(n);
            const isDrawn = drawn.includes(n);
            const isMatch = isDrawn && isPick;
            return (
              <button
                key={n}
                type="button"
                disabled={drawing}
                onClick={() => togglePick(n)}
                style={{
                  height: 52,
                  borderRadius: 10,
                  border: isMatch ? "3px solid #4ade80" : isPick ? "3px solid #f5c518" : "2px solid #475569",
                  background: isMatch ? "#4ade80" : isDrawn ? "#64748b" : isPick ? "#f5c518" : "#1e293b",
                  color: isMatch || isPick ? "#111827" : "#fff",
                  fontSize: 18,
                  fontWeight: 800,
                  cursor: drawing ? "default" : "pointer",
                }}
              >
                {n}
              </button>
            );
          })}
        </div>
        <p className="muted" style={{ margin: "0 0 12px" }}>
          Picked {picks.length}/5{drawn.length > 0 ? ` · Drawn ${drawn.length}/10 · Matches: ${matches}` : ""}
        </p>
        <button className="btn" onClick={draw} disabled={drawing || picks.length !== 5}>DRAW</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
