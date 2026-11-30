"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Number Guess: pick a number from 1 to 10. Exact match pays 8x.
export default function NumberPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [pick, setPick] = useState("5");
  const [drawn, setDrawn] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function play() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setRolling(true); setResult("Drawing a number…"); setWin(null);
    // Numbers roll fast like a lottery draw, then it stops.
    const cycler = setInterval(() => {
      setDrawn(1 + Math.floor(Math.random() * 10));
    }, 80);
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    let n = 1 + Math.floor(Math.random() * 10);
    const otherNumber = () => { let v; do { v = 1 + Math.floor(Math.random() * 10); } while (v === Number(pick)); return v; };
    if (force === "win" && n !== Number(pick) && !winCrossesCeiling(balance, amt * 8, amt, ceiling)) n = Number(pick);
    else if (force === "loss" && n === Number(pick)) n = otherNumber();
    if (n === Number(pick) && winCrossesCeiling(balance, amt * 8, amt, ceiling)) n = otherNumber();
    setTimeout(() => {
      clearInterval(cycler);
      setRolling(false);
      setDrawn(n);
      const won = n === Number(pick);
      const winAmount = won ? amt * 8 : 0;
      const text = won
        ? ` The number was ${n} — exact match! You won ${CURRENCY}${winAmount} (8x)!`
        : `The number was ${n}, you picked ${pick} — you lost.`;
      setResult(text); setWin(won);
      settle({ game: "Number Guess", bet: amt, winAmount, result: text });
    }, 850);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1> Number Guess</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1> Number Guess</h1>
        <p className="muted">Pick a number from 1 to 10. Exact match pays 8x.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={false} />
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 64 }} className={rolling ? "color-cycle" : ""}>{drawn === null ? "?" : drawn}</div>
        <div>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <button key={n} type="button" className="chip" style={Number(pick) === n ? { borderColor: "#4ade80" } : {}} onClick={() => setPick(String(n))}>
              {n}
            </button>
          ))}
        </div>
        <button className="btn" onClick={play} disabled={rolling}>GUESS</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
