"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Hi-Lo Card: a card is shown (1–13, Ace low). Guess whether the next
// card will be Higher or Lower. Correct = 2x, tie = bet refunded.
const NAMES = { 1: "A", 11: "J", 12: "Q", 13: "K" };
function cardName(v) { return NAMES[v] || String(v); }

export default function HiloPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [first, setFirst] = useState(null);
  const [second, setSecond] = useState(null);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function deal() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setFirst(1 + Math.floor(Math.random() * 13));
    setSecond(null);
    setResult("Now guess: will the next card be Higher or Lower?");
    setWin(null);
  }

  function guess(dir) {
    if (first === null || second !== null) return;
    const amt = Number(bet);
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    // Tie (refund) kokhono bodlano hoy na.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    let next = 1 + Math.floor(Math.random() * 13);
    const higherCards = first < 13 ? Array.from({ length: 13 - first }, (_, i) => first + 1 + i) : [];
    const lowerCards = first > 1 ? Array.from({ length: first - 1 }, (_, i) => 1 + i) : [];
    const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const isWinCard = (v) => (dir === "higher" && v > first) || (dir === "lower" && v < first);
    const winCards = dir === "higher" ? higherCards : lowerCards;
    const loseCards = dir === "higher" ? lowerCards : higherCards;
    if (force === "win" && !isWinCard(next) && next !== first && winCards.length && !winCrossesCeiling(balance, amt * 2, amt, ceiling)) next = pickOne(winCards);
    else if (force === "loss" && isWinCard(next)) next = loseCards.length ? pickOne(loseCards) : first;
    if (isWinCard(next) && winCrossesCeiling(balance, amt * 2, amt, ceiling)) next = loseCards.length ? pickOne(loseCards) : first;
    // Flip the second card in with a short delay so it feels like a real deal.
    setSecond(-1);
    setTimeout(() => setSecond(next), 350);
    let winAmount = 0; let text = "";
    if (next === first) {
      winAmount = amt; // tie: refund
      text = ` Next card was also ${cardName(next)} — tie! Your bet ${CURRENCY}${amt} is refunded.`;
    } else if ((dir === "higher" && next > first) || (dir === "lower" && next < first)) {
      winAmount = amt * 2;
      text = ` First ${cardName(first)}, next ${cardName(next)} — correct! You won ${CURRENCY}${winAmount} (2x)!`;
    } else {
      text = ` First ${cardName(first)}, next ${cardName(next)} — wrong, you lost.`;
    }
    setResult(text); setWin(winAmount > 0);
    settle({ game: "Hi-Lo Card", bet: amt, winAmount, result: text });
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Hi-Lo Card</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>Hi-Lo Card</h1>
        <p className="muted">Guess if the next card is Higher or Lower. Correct pays 2x, tie refunds your bet.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={first !== null && second === null} />
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 56 }}>
           <span className="card-flip">{first === null ? "?" : cardName(first)}</span> &nbsp;&nbsp;{" "}
          <span className={second === -1 ? "card-flip" : ""}>{second === null ? "?" : second === -1 ? "?" : cardName(second)}</span>
        </div>
        {first === null ? (
          <button className="btn" onClick={deal}>DEAL CARD</button>
        ) : second === null ? (
          <div>
            <button className="btn" onClick={() => guess("higher")}>HIGHER</button>
            <button className="btn btn-gold" onClick={() => guess("lower")}>LOWER</button>
          </div>
        ) : (
          <button className="btn" onClick={deal}>PLAY AGAIN</button>
        )}
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
