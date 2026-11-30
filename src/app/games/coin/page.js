"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Coin Flip: pick Heads or Tails. Correct guess pays 2x.
export default function CoinPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [pick, setPick] = useState("heads");
  const [coin, setCoin] = useState("RN777");
  const [flipping, setFlipping] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function flip() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setFlipping(true); setResult("Flipping…"); setWin(null);
    const cycler = setInterval(() => {
      setCoin(Math.random() < 0.5 ? "HEADS" : "TAILS");
    }, 110);
    setTimeout(() => {
      clearInterval(cycler);
      // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
      // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
      const { balance, ceiling } = luckContext();
      const force = luckForce(balance, ceiling);
      let landed = Math.random() < 0.5 ? "heads" : "tails";
      if (force === "win") landed = pick;
      else if (force === "loss") landed = pick === "heads" ? "tails" : "heads";
      if (landed === pick && winCrossesCeiling(balance, amt * 2, amt, ceiling)) {
        landed = pick === "heads" ? "tails" : "heads";
      }
      setCoin(landed === "heads" ? "HEADS" : "TAILS");
      const won = landed === pick;
      const winAmount = won ? amt * 2 : 0;
      const text = won
        ? `It landed ${landed}! You won ${CURRENCY}${winAmount} (2x)!`
        : `It landed ${landed} — you lost.`;
      setResult(text); setWin(won); setFlipping(false);
      settle({ game: "Coin Flip", bet: amt, winAmount, result: text });
    }, 700);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Coin Flip</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>Coin Flip</h1>
        <p className="muted">Pick Heads or Tails. Correct guess pays 2x.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={flipping} />
      <div className="card" style={{ textAlign: "center" }}>
        <div className={`art-coin art-coin-big ${flipping ? "coin-flipping" : ""}`}>{coin}</div>
        <div>
          {["heads", "tails"].map((p) => (
            <button key={p} type="button" className="chip" style={pick === p ? { borderColor: "#4ade80" } : {}} onClick={() => setPick(p)}>
              {p === "heads" ? "Heads" : "Tails"}
            </button>
          ))}
        </div>
        <button className="btn" onClick={flip} disabled={flipping}>FLIP COIN</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
