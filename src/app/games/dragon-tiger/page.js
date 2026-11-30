"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Dragon Tiger: one card each for Dragon and Tiger. Higher rank wins.
// Pick Dragon or Tiger to win 2x, or pick Tie (equal ranks) to win 8x.
const SUITS = ["♠", "♥", "♦", "♣"];

function rankLabel(r) {
  return r === 1 ? "A" : r === 11 ? "J" : r === 12 ? "Q" : r === 13 ? "K" : String(r);
}

function cardColor(suit) {
  return suit === "♥" || suit === "♦" ? "#dc2626" : "#111827";
}

function BigCard({ card, label, highlight }) {
  return (
    <div style={{ display: "inline-block", margin: "0 10px" }}>
      <strong style={{ color: "#fbbf24", display: "block", marginBottom: 6 }}>{label}</strong>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 96, height: 136, background: "#fff", color: card ? cardColor(card.suit) : "#94a3b8", borderRadius: 14, border: highlight ? "4px solid #4ade80" : "3px solid #cbd5e1", fontWeight: 900, fontSize: 42 }}>
        {card ? rankLabel(card.rank) : "?"}
        <span style={{ fontSize: 32 }}>{card ? card.suit : ""}</span>
      </div>
    </div>
  );
}

export default function DragonTigerPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [pick, setPick] = useState("dragon");
  const [dCard, setDCard] = useState(null);
  const [tCard, setTCard] = useState(null);
  const [drawing, setDrawing] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function draw() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    const randRank = () => 1 + Math.floor(Math.random() * 13);
    const randSuit = () => SUITS[Math.floor(Math.random() * 4)];
    const buildLoss = () => {
      let d, t;
      if (pick === "tie") {
        d = randRank();
        do { t = randRank(); } while (t === d);
      } else if (pick === "dragon") {
        d = 1 + Math.floor(Math.random() * 7);
        t = d + 1 + Math.floor(Math.random() * (13 - d));
      } else {
        t = 1 + Math.floor(Math.random() * 7);
        d = t + 1 + Math.floor(Math.random() * (13 - t));
      }
      return [d, t];
    };
    let dRank, tRank;
    if (force === "win") {
      if (pick === "dragon") {
        dRank = 8 + Math.floor(Math.random() * 6);
        tRank = 1 + Math.floor(Math.random() * 7);
      } else if (pick === "tiger") {
        tRank = 8 + Math.floor(Math.random() * 6);
        dRank = 1 + Math.floor(Math.random() * 7);
      } else {
        dRank = randRank();
        tRank = dRank;
      }
    } else if (force === "loss") {
      [dRank, tRank] = buildLoss();
    } else {
      dRank = randRank();
      tRank = randRank();
    }
    let won;
    let winAmount;
    if (pick === "tie") {
      won = dRank === tRank;
      winAmount = won ? amt * 8 : 0;
    } else if (pick === "dragon") {
      won = dRank > tRank;
      winAmount = won ? amt * 2 : 0;
    } else {
      won = tRank > dRank;
      winAmount = won ? amt * 2 : 0;
    }
    if (won && winCrossesCeiling(balance, winAmount, amt, ceiling)) {
      [dRank, tRank] = buildLoss();
      won = false;
      winAmount = 0;
    }
    const d = { rank: dRank, suit: randSuit() };
    const t = { rank: tRank, suit: randSuit() };
    setDCard(null); setTCard(null);
    setDrawing(true); setResult("Drawing cards…"); setWin(null);
    setTimeout(() => {
      setDCard(d); setTCard(t);
      const dLabel = `${rankLabel(dRank)}${d.suit}`;
      const tLabel = `${rankLabel(tRank)}${t.suit}`;
      let text;
      if (won) {
        text = pick === "tie"
          ? `Tie! Both drew ${rankLabel(dRank)} — you won ${CURRENCY}${winAmount} (8x)!`
          : `${pick === "dragon" ? "Dragon" : "Tiger"} ${pick === "dragon" ? dLabel : tLabel} beats ${pick === "dragon" ? tLabel : dLabel} — you won ${CURRENCY}${winAmount} (2x)!`;
      } else {
        text = dRank === tRank
          ? `Both drew ${rankLabel(dRank)} — tie, you lost.`
          : `${dRank > tRank ? "Dragon" : "Tiger"} wins (${dLabel} vs ${tLabel}) — you lost.`;
      }
      setResult(text); setWin(won); setDrawing(false);
      settle({ game: "Dragon Tiger", bet: amt, winAmount, result: text });
    }, 600);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Dragon Tiger</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  const winnerSide = dCard && tCard ? (dCard.rank > tCard.rank ? "dragon" : dCard.rank < tCard.rank ? "tiger" : null) : null;

  return (
    <div>
      <div className="card">
        <h1>Dragon Tiger</h1>
        <p className="muted">One card each. Higher rank wins. Pick Dragon or Tiger for 2x, or Tie for 8x.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={drawing} />
      <div className="card" style={{ textAlign: "center" }}>
        <div>
          <BigCard card={dCard} label="DRAGON" highlight={winnerSide === "dragon"} />
          <BigCard card={tCard} label="TIGER" highlight={winnerSide === "tiger"} />
        </div>
        <div style={{ marginTop: 12 }}>
          {["dragon", "tiger", "tie"].map((p) => (
            <button key={p} type="button" className="chip" style={pick === p ? { borderColor: "#4ade80" } : {}} disabled={drawing} onClick={() => setPick(p)}>
              {p === "dragon" ? "Dragon (2x)" : p === "tiger" ? "Tiger (2x)" : "Tie (8x)"}
            </button>
          ))}
        </div>
        <button className="btn" onClick={draw} disabled={drawing} style={{ marginTop: 12 }}>DRAW CARDS</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
