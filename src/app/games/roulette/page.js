"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Roulette: pick Red, Black or Green. A number 0-36 is spun.
// Red/Black pay 2x, Green (0) pays 14x.
const REDS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const BLACKS = [];
for (let n = 1; n <= 36; n++) if (!REDS.includes(n)) BLACKS.push(n);

function colorOf(n) {
  if (n === 0) return "green";
  return REDS.includes(n) ? "red" : "black";
}

function randomOfColor(color) {
  if (color === "green") return 0;
  const list = color === "red" ? REDS : BLACKS;
  return list[Math.floor(Math.random() * list.length)];
}

const BG = { red: "#dc2626", black: "#111827", green: "#16a34a" };

export default function RoulettePage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [pick, setPick] = useState("red");
  const [num, setNum] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function spin() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setSpinning(true); setResult("Spinning…"); setWin(null);
    const cycler = setInterval(() => {
      setNum(Math.floor(Math.random() * 37));
    }, 90);
    setTimeout(() => {
      clearInterval(cycler);
      // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
      // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
      const { balance, ceiling } = luckContext();
      const force = luckForce(balance, ceiling);
      const mult = pick === "green" ? 14 : 2;
      const others = ["red", "black", "green"].filter((c) => c !== pick);
      let final;
      if (force === "win") {
        final = winCrossesCeiling(balance, amt * mult, amt, ceiling)
          ? randomOfColor(others[Math.floor(Math.random() * others.length)])
          : randomOfColor(pick);
      } else if (force === "loss") {
        final = randomOfColor(others[Math.floor(Math.random() * others.length)]);
      } else {
        final = Math.floor(Math.random() * 37);
        if (colorOf(final) === pick && winCrossesCeiling(balance, amt * mult, amt, ceiling)) {
          final = randomOfColor(others[Math.floor(Math.random() * others.length)]);
        }
      }
      setNum(final);
      const won = colorOf(final) === pick;
      const winAmount = won ? amt * mult : 0;
      const text = won
        ? `${final} ${colorOf(final)}! You won ${CURRENCY}${winAmount} (${mult}x)!`
        : `${final} ${colorOf(final)} — you picked ${pick}, you lost.`;
      setResult(text); setWin(won); setSpinning(false);
      settle({ game: "Roulette", bet: amt, winAmount, result: text });
    }, 800);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Roulette</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  const shown = colorOf(num);

  return (
    <div>
      <div className="card">
        <h1>Roulette</h1>
        <p className="muted">Pick Red, Black or Green. A number 0-36 is spun — Red/Black pay 2x, Green (0) pays 14x.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={spinning} />
      <div className="card" style={{ textAlign: "center" }}>
        <div
          style={{
            width: 150, height: 150, borderRadius: "50%", margin: "0 auto 8px",
            background: BG[shown], border: "6px solid #ca8a04",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontSize: 64, fontWeight: 900,
          }}
        >
          {num}
        </div>
        <p className="muted" style={{ margin: "0 0 16px", textTransform: "capitalize", fontWeight: 800 }}>{shown}</p>
        <div>
          {["red", "black", "green"].map((c) => (
            <button
              key={c}
              type="button"
              className="chip"
              style={pick === c ? { borderColor: BG[c], background: BG[c], color: "#fff" } : {}}
              onClick={() => setPick(c)}
              disabled={spinning}
            >
              {c === "red" ? "Red (2x)" : c === "black" ? "Black (2x)" : "Green (14x)"}
            </button>
          ))}
        </div>
        <button className="btn" onClick={spin} disabled={spinning}>SPIN</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
