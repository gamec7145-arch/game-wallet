"use client";
import { useState } from "react";
import Link from "next/link";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import { GAME_CONFIG, CURRENCY } from "../../../config";

const SYMBOLS = ["7", "BAR", "A", "K", "◆", "●"];

// Spin — rich slot like the screenshot: multiplier banner on top,
// 3x3 grid of symbols in a gold frame, big round SPIN button at the
// bottom centre with - / + bet controls. Middle row is the payline:
// 3 same = 10x, 2 same = 2x. A full top/bottom row of 3 same pays 5x.
function makeStrip(finalThree) {
  const strip = [];
  for (let i = 0; i < 15; i++) strip.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
  strip.push(...finalThree);
  return strip;
}

// Reels helpers — hidden luck-er jonno. final is [col0, col1, col2],
// each [top, mid, bot].
function reelsFromRows(top, mid, bot) {
  return [0, 1, 2].map((i) => [top[i], mid[i], bot[i]]);
}
function randomSymbol() { return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]; }
// Ekti reels theke win koto hobe (amt diye) — result-eo etai use hoy.
function reelWinAmount(final, amt) {
  const rowWin = (row) => (row[0] === row[1] && row[1] === row[2] ? 3 : row[0] === row[1] || row[1] === row[2] || row[0] === row[2] ? 2 : 0);
  const mid = final.map((f) => f[1]);
  const top = final.map((f) => f[0]);
  const bot = final.map((f) => f[2]);
  const midWin = rowWin(mid);
  if (midWin === 3) return amt * GAME_CONFIG.spin.threeMatch;
  if (midWin === 2) return amt * GAME_CONFIG.spin.twoMatch;
  if (rowWin(top) === 3 || rowWin(bot) === 3) return amt * 5;
  return 0;
}
// Jor kore win: mid row-e 2-match (2x) — choto, steady win.
function riggedWinReels() {
  const x = randomSymbol();
  let y = randomSymbol();
  while (y === x) y = randomSymbol();
  return reelsFromRows(
    [randomSymbol(), randomSymbol(), randomSymbol()],
    [x, x, y],
    [randomSymbol(), randomSymbol(), randomSymbol()]
  );
}
// Jor kore loss: prottek row-e 3 alada symbol — kono match nai.
function riggedLossReels() {
  const s = [...SYMBOLS].sort(() => Math.random() - 0.5).slice(0, 3);
  return reelsFromRows([s[0], s[1], s[2]], [s[1], s[2], s[0]], [s[2], s[0], s[1]]);
}

export default function SpinPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [bet, setBet] = useState("50");
  const [strips, setStrips] = useState([
    ["7", "BAR", "A"], ["◆", "●", "K"], ["A", "7", "BAR"],
  ]);
  const [pos, setPos] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);

  function spin() {
    const amt = Number(bet);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    // Hidden luck: balance kom hole jor kore win, 250-er kachakachi
    // hole jor kore loss; je win ceiling chhariye jeto seta age thekei loss.
    // Reels-e ja dekhabe setai result, tai rigging ekhanei — spin shuru-te.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    let final = [0, 1, 2].map(() => [0, 1, 2].map(() => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]));
    if (force === "win") {
      const w = riggedWinReels();
      if (!winCrossesCeiling(balance, reelWinAmount(w, amt), amt, ceiling)) final = w;
    } else if (force === "loss") final = riggedLossReels();
    if (winCrossesCeiling(balance, reelWinAmount(final, amt), amt, ceiling)) final = riggedLossReels();
    const newStrips = final.map((f) => makeStrip(f));
    setStrips(newStrips);
    setPos(0);
    setSpinning(true); setResult("Spinning…"); setWin(null);
    setTimeout(() => {
      const symH = document.querySelector(".slot-symbol")?.offsetHeight || 96;
      setPos((newStrips[0].length - 3) * symH);
    }, 40);
    setTimeout(() => {
      const mid = final.map((f) => f[1]);
      const top = final.map((f) => f[0]);
      const bot = final.map((f) => f[2]);
      let winAmount = 0; let text = "";
      const rowWin = (row) => (row[0] === row[1] && row[1] === row[2] ? 3 : row[0] === row[1] || row[1] === row[2] || row[0] === row[2] ? 2 : 0);
      const midWin = rowWin(mid);
      if (midWin === 3) { winAmount = amt * GAME_CONFIG.spin.threeMatch; text = `JACKPOT! 3x ${mid[0]} on the middle line — you won ${CURRENCY}${winAmount}`; }
      else if (midWin === 2) { winAmount = amt * GAME_CONFIG.spin.twoMatch; text = `2 matching on the middle line! You won ${CURRENCY}${winAmount}`; }
      else if (rowWin(top) === 3 || rowWin(bot) === 3) { winAmount = amt * 5; text = `3 in a row on the top/bottom line! You won ${CURRENCY}${winAmount} (5x)`; }
      else { text = "No match — you lost."; }
      setResult(text); setWin(winAmount > 0);
      settle({ game: "Spin", bet: amt, winAmount, result: text });
      setSpinning(false);
    }, 1750);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Spin</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  const durations = [0.9, 1.3, 1.7];

  return (
    <div>
      <div className="slot-banner">
        <span>×512</span><span className="slot-banner-big">×1024</span><span>×1</span><span>×2</span><span>×4</span>
      </div>
      <div className="card">
        <h1>Spin — Slots</h1>
        <p className="muted">Middle line: 3 same = {GAME_CONFIG.spin.threeMatch}x · 2 same = {GAME_CONFIG.spin.twoMatch}x · Top/bottom line 3 same = 5x</p>
      </div>
      <div className="card slot-machine" style={{ textAlign: "center" }}>
        <div className="slot-reels slot-reels-3x3">
          {strips.map((strip, i) => (
            <div key={i} className="slot-reel slot-reel-tall">
              <div className="slot-strip" style={{ transform: `translateY(-${pos}px)`, transitionDuration: `${durations[i]}s` }}>
                {strip.map((s, j) => (
                  <div key={j} className={`slot-symbol ${s.length > 1 ? "slot-symbol-long" : ""}`}>{s}</div>
                ))}
              </div>
              <div className="slot-payline" />
            </div>
          ))}
        </div>
        <div className="slot-controls">
          <button type="button" className="slot-step" disabled={spinning} onClick={() => setBet(String(Math.max(10, Number(bet) - 10)))}>−</button>
          <span className="slot-bet">{CURRENCY}{bet}</span>
          <button type="button" className="slot-step" disabled={spinning} onClick={() => setBet(String(Number(bet) + 10))}>+</button>
          <button type="button" className={`slot-spin-btn ${!spinning ? "btn-glow" : ""}`} onClick={spin} disabled={spinning}>⟳</button>
          <span className="muted">Balance: {CURRENCY}{balance}</span>
        </div>
        {[10, 50, 100, 500].map((q) => (
          <button key={q} type="button" className="chip" disabled={spinning} onClick={() => setBet(String(q))}>{CURRENCY}{q}</button>
        ))}
        {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
