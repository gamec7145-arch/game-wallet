"use client";
import { useState } from "react";
import Link from "next/link";
import BetBox from "../../../components/BetBox";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { CURRENCY } from "../../../config";

// Jhandi Munda: pick a symbol, roll 6 dice. Each die showing your
// symbol pays 1x — 1 match returns your stake, 2+ is profit.
const SYMBOLS = ["♛", "⚓", "♥", "◆", "♣", "♠"];
const NAMES = { "♛": "Crown", "⚓": "Anchor", "♥": "Heart", "◆": "Diamond", "♣": "Club", "♠": "Spade" };

function randomSymbol() {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

// Build 6 dice with exactly `matches` dice showing `pick`.
function buildDice(pick, matches) {
  const dice = [];
  for (let i = 0; i < 6; i++) {
    if (i < matches) dice.push(pick);
    else {
      let s = randomSymbol();
      while (s === pick) s = randomSymbol();
      dice.push(s);
    }
  }
  return dice.sort(() => Math.random() - 0.5);
}

export default function JhandiMundaPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [pick, setPick] = useState("♛");
  const [dice, setDice] = useState(["♛", "⚓", "♥", "◆", "♣", "♠"]);
  const [rolling, setRolling] = useState(false);
  const [matches, setMatches] = useState(null);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function roll() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setRolling(true); setResult("Rolling…"); setWin(null); setMatches(null);
    const cycler = setInterval(() => {
      setDice(Array.from({ length: 6 }, () => randomSymbol()));
    }, 110);
    setTimeout(() => {
      clearInterval(cycler);
      // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
      // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
      const { balance, ceiling } = luckContext();
      const force = luckForce(balance, ceiling);
      let finalDice;
      if (force === "win") {
        let m = 1;
        for (let c = 6; c >= 2; c--) {
          if (!winCrossesCeiling(balance, c * amt, amt, ceiling)) { m = c; break; }
        }
        finalDice = buildDice(pick, m);
      } else if (force === "loss") {
        finalDice = buildDice(pick, 0);
      } else {
        finalDice = Array.from({ length: 6 }, () => randomSymbol());
        const m = finalDice.filter((d) => d === pick).length;
        if (m > 0 && winCrossesCeiling(balance, m * amt, amt, ceiling)) {
          finalDice = buildDice(pick, 0);
        }
      }
      const m = finalDice.filter((d) => d === pick).length;
      const winAmount = m * amt;
      setDice(finalDice); setMatches(m);
      let text;
      if (m === 0) text = `No ${NAMES[pick]} — you lost.`;
      else if (m === 1) text = `1 match — break even, your ${CURRENCY}${amt} is returned.`;
      else text = `${m} matches! You won ${CURRENCY}${winAmount} (${m}x)!`;
      setResult(text); setWin(m >= 2 ? true : m === 1 ? null : false); setRolling(false);
      settle({ game: "Jhandi Munda", bet: amt, winAmount, result: text });
    }, 700);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Jhandi Munda</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div>
      <div className="card">
        <h1>Jhandi Munda</h1>
        <p className="muted">Pick a symbol, roll 6 dice. Each die showing your symbol pays 1x — 1 match returns your stake, 2 or more is profit.</p>
      </div>
      <BetBox bet={bet} setBet={setBet} balance={balance} disabled={rolling} />
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 16 }}>
          {dice.map((d, i) => (
            <div
              key={i}
              style={{
                width: 52, height: 52, background: "#fff", color: d === pick ? "#b45309" : "#111827",
                borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 30, border: d === pick ? "3px solid #f5c518" : "2px solid #d1d5db",
              }}
            >
              {d}
            </div>
          ))}
        </div>
        {matches !== null && <p className="muted" style={{ margin: "0 0 12px" }}>Matches: {matches}</p>}
        <div>
          {SYMBOLS.map((s) => (
            <button
              key={s}
              type="button"
              className="chip"
              style={pick === s ? { borderColor: "#f5c518", background: "#f5c518", color: "#111827" } : {}}
              onClick={() => setPick(s)}
              disabled={rolling}
            >
              {s} {NAMES[s]}
            </button>
          ))}
        </div>
        <button className="btn" onClick={roll} disabled={rolling}>ROLL</button>
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
