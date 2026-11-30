"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Andar Bahar: a middle card is drawn. Cards are then dealt alternately to
// Andar and Bahar — the first side to get a card with the same rank as the
// middle card wins. Pick that side to win 2x.
const SUITS = ["♠", "♥", "♦", "♣"];

function rankLabel(r) {
  return r === 1 ? "A" : r === 11 ? "J" : r === 12 ? "Q" : r === 13 ? "K" : String(r);
}

function cardColor(suit) {
  return suit === "♥" || suit === "♦" ? "#dc2626" : "#111827";
}

function MiniCard({ rank, suit }) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 44, height: 62, background: "#fff", color: cardColor(suit), borderRadius: 8, border: "2px solid #cbd5e1", fontWeight: 900, fontSize: 18, margin: 3 }}>
      {rankLabel(rank)}
      <span style={{ fontSize: 16 }}>{suit}</span>
    </span>
  );
}

export default function AndarBaharPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [pick, setPick] = useState("andar");
  const [mid, setMid] = useState(null);
  const [dealt, setDealt] = useState([]);
  const [dealing, setDealing] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function deal() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    const midRank = 1 + Math.floor(Math.random() * 13);
    const midSuit = SUITS[Math.floor(Math.random() * 4)];
    setMid({ rank: midRank, suit: midSuit });
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    let winSide;
    if (force === "win") winSide = pick;
    else if (force === "loss") winSide = pick === "andar" ? "bahar" : "andar";
    else winSide = Math.random() < 0.5 ? "andar" : "bahar";
    if (winSide === pick && winCrossesCeiling(balance, amt * 2, amt, ceiling)) {
      winSide = pick === "andar" ? "bahar" : "andar";
    }
    // Winning card position: even index -> Andar, odd index -> Bahar.
    // Sequence is 2-7 cards long, so Andar wins on index 2, 4 or 6,
    // Bahar wins on index 1, 3 or 5.
    const winIdx = winSide === "andar"
      ? [2, 4, 6][Math.floor(Math.random() * 3)]
      : [1, 3, 5][Math.floor(Math.random() * 3)];
    const seq = [];
    for (let i = 0; i <= winIdx; i++) {
      const side = i % 2 === 0 ? "andar" : "bahar";
      let rank;
      if (i === winIdx) rank = midRank;
      else {
        do { rank = 1 + Math.floor(Math.random() * 13); } while (rank === midRank);
      }
      seq.push({ side, rank, suit: SUITS[Math.floor(Math.random() * 4)] });
    }
    setDealt([]); setDealing(true); setResult("Dealing…"); setWin(null);
    let i = 0;
    const timer = setInterval(() => {
      if (i < seq.length) {
        setDealt((prev) => [...prev, seq[i]]);
        i++;
      } else {
        clearInterval(timer);
        const won = winSide === pick;
        const winAmount = won ? amt * 2 : 0;
        const sideName = winSide === "andar" ? "Andar" : "Bahar";
        const text = won
          ? `${sideName} got the ${rankLabel(midRank)} first — you won ${CURRENCY}${winAmount} (2x)!`
          : `${sideName} got the ${rankLabel(midRank)} first — you lost.`;
        setResult(text); setWin(won); setDealing(false);
        settle({ game: "Andar Bahar", bet: amt, winAmount, result: text });
      }
    }, 600);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Andar Bahar</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  const andarCards = dealt.filter((c) => c.side === "andar");
  const baharCards = dealt.filter((c) => c.side === "bahar");

  return (
    <div>
      <div className="card">
        <h1>Andar Bahar</h1>
        <p className="muted">Pick a side. Cards are dealt alternately — the first side to match the middle card's rank wins 2x.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={dealing} />
      <div className="card" style={{ textAlign: "center" }}>
        <p className="muted">Middle card</p>
        {mid ? (
          <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 76, height: 108, background: "#fff", color: cardColor(mid.suit), borderRadius: 12, border: "3px solid #ca8a04", fontWeight: 900, fontSize: 34 }}>
            {rankLabel(mid.rank)}
            <span style={{ fontSize: 28 }}>{mid.suit}</span>
          </div>
        ) : (
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 76, height: 108, background: "#1e293b", color: "#94a3b8", borderRadius: 12, border: "3px solid #475569", fontWeight: 900, fontSize: 28 }}>?</div>
        )}
        <div>
          {["andar", "bahar"].map((p) => (
            <button key={p} type="button" className="chip" style={pick === p ? { borderColor: "#4ade80" } : {}} disabled={dealing} onClick={() => setPick(p)}>
              {p === "andar" ? "Andar" : "Bahar"}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 12 }}>
          <div style={{ flex: 1, maxWidth: 220 }}>
            <strong style={{ color: "#fbbf24" }}>ANDAR</strong>
            <div style={{ marginTop: 6, minHeight: 68 }}>
              {andarCards.map((c, i) => <MiniCard key={i} rank={c.rank} suit={c.suit} />)}
            </div>
          </div>
          <div style={{ flex: 1, maxWidth: 220 }}>
            <strong style={{ color: "#fbbf24" }}>BAHAR</strong>
            <div style={{ marginTop: 6, minHeight: 68 }}>
              {baharCards.map((c, i) => <MiniCard key={i} rank={c.rank} suit={c.suit} />)}
            </div>
          </div>
        </div>
        <button className="btn" onClick={deal} disabled={dealing} style={{ marginTop: 12 }}>DEAL CARDS</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
