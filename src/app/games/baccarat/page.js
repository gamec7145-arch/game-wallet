"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Baccarat: pick Player, Banker or Tie. Two cards each — hand value is
// (sum of card values) % 10, closest to 9 wins. Player/Banker pay 2x,
// a Tie pays 8x.
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS = ["♠", "♥", "♦", "♣"];

function rankValue(rank) {
  if (rank === "A") return 1;
  if (["10", "J", "Q", "K"].includes(rank)) return 0;
  return Number(rank);
}

function randomCard() {
  const rank = RANKS[Math.floor(Math.random() * RANKS.length)];
  const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
  return { rank, suit, value: rankValue(rank) };
}

// A card with the exact baccarat value `val` (0-9).
function cardForValue(val) {
  const rank = val === 0
    ? ["10", "J", "Q", "K"][Math.floor(Math.random() * 4)]
    : val === 1 ? "A" : String(val);
  const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
  return { rank, suit, value: val };
}

// Two cards whose values add up to `v` (mod 10).
function handForValue(v) {
  const a = Math.floor(Math.random() * 10);
  const b = (v - a + 10) % 10;
  return [cardForValue(a), cardForValue(b)];
}

function handValue(cards) {
  return (cards[0].value + cards[1].value) % 10;
}

function isRed(card) {
  return card.suit === "♥" || card.suit === "♦";
}

export default function BaccaratPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [pick, setPick] = useState("player");
  const [playerCards, setPlayerCards] = useState(null);
  const [bankerCards, setBankerCards] = useState(null);
  const [dealing, setDealing] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function deal() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    const mult = pick === "tie" ? 8 : 2;
    const randVal = () => Math.floor(Math.random() * 10);
    const wouldWin = (pv, bv) =>
      pick === "player" ? pv > bv : pick === "banker" ? bv > pv : pv === bv;
    // Hands where the player's pick loses.
    const lossHands = () => {
      let pVal, bVal;
      if (pick === "player") {
        pVal = Math.floor(Math.random() * 5);
        bVal = pVal + 1 + Math.floor(Math.random() * (9 - pVal));
      } else if (pick === "banker") {
        bVal = Math.floor(Math.random() * 5);
        pVal = bVal + 1 + Math.floor(Math.random() * (9 - bVal));
      } else {
        pVal = randVal();
        do { bVal = randVal(); } while (bVal === pVal);
      }
      return { p: handForValue(pVal), b: handForValue(bVal) };
    };
    let pCards, bCards;
    if (force === "win") {
      let pVal, bVal;
      if (pick === "player") {
        pVal = 6 + Math.floor(Math.random() * 4);
        bVal = Math.floor(Math.random() * pVal);
      } else if (pick === "banker") {
        bVal = 6 + Math.floor(Math.random() * 4);
        pVal = Math.floor(Math.random() * bVal);
      } else {
        pVal = randVal();
        bVal = pVal;
      }
      if (winCrossesCeiling(balance, amt * mult, amt, ceiling)) {
        ({ p: pCards, b: bCards } = lossHands());
      } else {
        pCards = handForValue(pVal);
        bCards = handForValue(bVal);
      }
    } else if (force === "loss") {
      ({ p: pCards, b: bCards } = lossHands());
    } else {
      pCards = [randomCard(), randomCard()];
      bCards = [randomCard(), randomCard()];
      const pVal = handValue(pCards);
      const bVal = handValue(bCards);
      if (wouldWin(pVal, bVal) && winCrossesCeiling(balance, amt * mult, amt, ceiling)) {
        ({ p: pCards, b: bCards } = lossHands());
      }
    }
    setDealing(true); setResult("Dealing…"); setWin(null);
    setPlayerCards(null); setBankerCards(null);
    setTimeout(() => {
      setPlayerCards(pCards);
      setBankerCards(bCards);
      const pVal = handValue(pCards);
      const bVal = handValue(bCards);
      const won = wouldWin(pVal, bVal);
      const winAmount = won ? amt * mult : 0;
      let text;
      if (pick === "tie" && won) text = `Tie ${pVal} — you won ${CURRENCY}${winAmount} (8x)!`;
      else if (won) text = `${pick === "player" ? "Player" : "Banker"} wins ${pVal} vs ${bVal} — you won ${CURRENCY}${winAmount} (2x)!`;
      else text = `Player ${pVal} vs Banker ${bVal} — you lost.`;
      setResult(text); setWin(won); setDealing(false);
      settle({ game: "Baccarat", bet: amt, winAmount, result: text });
    }, 600);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Baccarat</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  function renderHand(label, cards) {
    return (
      <div style={{ marginBottom: 14 }}>
        <p className="muted" style={{ margin: "0 0 8px", fontWeight: 800 }}>{label}</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", alignItems: "center" }}>
          {(cards || [null, null]).map((c, i) => (
            <div
              key={i}
              style={{
                width: 56, height: 80, borderRadius: 8,
                background: c ? "#fff" : "#1e293b", border: c ? "2px solid #d1d5db" : "2px solid #475569",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                color: c && isRed(c) ? "#dc2626" : "#111827", fontWeight: 900,
              }}
            >
              {c ? (<><span style={{ fontSize: 22 }}>{c.rank}</span><span style={{ fontSize: 24 }}>{c.suit}</span></>) : (<span style={{ fontSize: 24, color: "#f5c518" }}>?</span>)}
            </div>
          ))}
          <span style={{ fontSize: 18, fontWeight: 900, minWidth: 52, textAlign: "left" }}>
            {cards ? `= ${handValue(cards)}` : ""}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <h1>Baccarat</h1>
        <p className="muted">Pick Player, Banker or Tie. Two cards each — hand value is the sum mod 10, closest to 9 wins. Player/Banker pay 2x, a Tie pays 8x.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={dealing} />
      <div className="card" style={{ textAlign: "center" }}>
        {renderHand("PLAYER", playerCards)}
        {renderHand("BANKER", bankerCards)}
        <div>
          {["player", "banker", "tie"].map((p) => (
            <button
              key={p}
              type="button"
              className="chip"
              style={pick === p ? { borderColor: "#f5c518", background: "#f5c518", color: "#111827" } : {}}
              onClick={() => setPick(p)}
              disabled={dealing}
            >
              {p === "player" ? "Player (2x)" : p === "banker" ? "Banker (2x)" : "Tie (8x)"}
            </button>
          ))}
        </div>
        <button className="btn" onClick={deal} disabled={dealing}>DEAL</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
