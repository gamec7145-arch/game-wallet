"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { CURRENCY } from "../../../config";

// Rock-Paper-Scissors vs the computer.
// Win = 2x, Draw = bet refunded, Lose = 0.
const CHOICES = { rock: "✊ Rock", paper: "✋ Paper", scissors: "✌️ Scissors" };
const BEATS = { rock: "scissors", paper: "rock", scissors: "paper" };

export default function RpsPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [mine, setMine] = useState(null);
  const [theirs, setTheirs] = useState(null);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function play(pick) {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    const comp = ["rock", "paper", "scissors"][Math.floor(Math.random() * 3)];
    setMine(pick); setTheirs(comp);
    let winAmount = 0; let text = "";
    if (pick === comp) {
      winAmount = amt; // draw: refund
      text = `Both picked ${CHOICES[pick]} — draw! Your bet ${CURRENCY}${amt} is refunded.`;
    } else if (BEATS[pick] === comp) {
      winAmount = amt * 2;
      text = `${CHOICES[pick]} beats ${CHOICES[comp]} — you won ${CURRENCY}${winAmount} (2x)!`;
    } else {
      text = `${CHOICES[comp]} beats ${CHOICES[pick]} — you lost.`;
    }
    setResult(text); setWin(winAmount > 0);
    settle({ game: "Rock Paper Scissors", bet: amt, winAmount, result: text });
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>✊ Rock Paper Scissors</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>✊ Rock Paper Scissors</h1>
        <p className="muted">Beat the computer to win 2x. Draw refunds your bet.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={false} />
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 48 }}>
          {mine ? CHOICES[mine] : "❓"} vs {theirs ? CHOICES[theirs] : "❓"}
        </div>
        <div>
          {Object.entries(CHOICES).map(([id, label]) => (
            <button key={id} className="btn" onClick={() => play(id)}>{label}</button>
          ))}
        </div>
        {result && <p className={`result ${win === true ? "win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games">← All games</Link>
    </div>
  );
}
