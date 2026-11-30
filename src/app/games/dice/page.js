"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { GAME_CONFIG, CURRENCY } from "../../../config";

// Dice: roll 2 dice (total 2–12). Pick High (8–12), Low (2–6) or Seven (7).
// High/Low pays 2x, exact Seven pays 4x.
export default function DicePage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [pick, setPick] = useState("high");
  const [dice, setDice] = useState([1, 1]);
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function roll() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setRolling(true); setResult("Rolling…"); setWin(null);
    const cycler = setInterval(() => {
      setDice([1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]);
    }, 90);
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    let d1 = 1 + Math.floor(Math.random() * 6);
    let d2 = 1 + Math.floor(Math.random() * 6);
    const hitsTotal = (t) =>
      (pick === "high" && t >= 8 && t <= 12) ||
      (pick === "low" && t >= 2 && t <= 6) ||
      (pick === "seven" && t === 7);
    const rollTotal = (pred) => {
      let a, b;
      do { a = 1 + Math.floor(Math.random() * 6); b = 1 + Math.floor(Math.random() * 6); } while (!pred(a + b));
      return [a, b];
    };
    const winIfHit = amt * (pick === "seven" ? GAME_CONFIG.dice.seven : GAME_CONFIG.dice.highLow);
    if (force === "win" && !hitsTotal(d1 + d2) && !winCrossesCeiling(balance, winIfHit, amt, ceiling)) [d1, d2] = rollTotal(hitsTotal);
    else if (force === "loss" && hitsTotal(d1 + d2)) [d1, d2] = rollTotal((t) => !hitsTotal(t));
    if (hitsTotal(d1 + d2) && winCrossesCeiling(balance, winIfHit, amt, ceiling)) [d1, d2] = rollTotal((t) => !hitsTotal(t));
    setTimeout(() => {
      clearInterval(cycler);
      const total = d1 + d2;
      setDice([d1, d2]);
      setRolling(false);
      let winAmount = 0; let text = "";
      const hit =
        (pick === "high" && total >= 8 && total <= 12) ||
        (pick === "low" && total >= 2 && total <= 6) ||
        (pick === "seven" && total === 7);
      if (hit) {
        const mult = pick === "seven" ? GAME_CONFIG.dice.seven : GAME_CONFIG.dice.highLow;
        winAmount = amt * mult;
        text = `Rolled ${d1} + ${d2} = ${total}. You won ${CURRENCY}${winAmount} (${mult}x)!`;
      } else {
        text = `Rolled ${d1} + ${d2} = ${total}. You lost.`;
      }
      setResult(text); setWin(winAmount > 0);
      settle({ game: "Dice", bet: amt, winAmount, result: text });
    }, 800);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1> Dice</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1> Dice</h1>
        <p className="muted">High (8–12) or Low (2–6) pays {GAME_CONFIG.dice.highLow}x · exact Seven pays {GAME_CONFIG.dice.seven}x</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={rolling} />
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 56 }} className={rolling ? "dice-rolling" : ""}> {dice[0]} + {dice[1]} = {dice[0] + dice[1]}</div>
        <div>
          {["high", "low", "seven"].map((p) => (
            <button key={p} type="button" className="chip" style={pick === p ? { borderColor: "#4ade80" } : {}} onClick={() => setPick(p)}>
              {p === "high" ? "High (8–12)" : p === "low" ? "Low (2–6)" : "Seven (7)"}
            </button>
          ))}
        </div>
        <button className="btn" onClick={roll} disabled={rolling}>ROLL DICE</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
