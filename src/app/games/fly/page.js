"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, luckMode, winCrossesCeiling } from "../../../lib/luck";
import { GAME_CONFIG, CURRENCY } from "../../../config";

// Fly — Aviator style, like the screenshot: dark stage, red plane flying
// along a red curve, giant multiplier in the middle, history strip on top,
// FUN MODE banner, players online, and TWO bet panels (Bet 1 + Bet 2)
// each with - / + amount, quick amounts and a big green Bet / Cash Out button.
const QUICK = [100, 200, 500, 10000];
const FAKE_NAMES = ["Rahim", "Karim", "Sakib", "Tanvir", "Arif", "Nusrat", "Rafi", "Mim", "Hasan", "Riya"];

function fakeBets() {
  return Array.from({ length: 5 }, (_, i) => ({
    name: FAKE_NAMES[Math.floor(Math.random() * FAKE_NAMES.length)],
    amount: [10, 20, 50, 100, 200][Math.floor(Math.random() * 5)],
    mult: (1 + Math.random() * 4).toFixed(2),
  }));
}

function BetPanel({ index, amount, setAmount, flying, placed, cashedOut, winAmount, onBet, onCashOut, disabled }) {
  return (
    <div className="aviator-panel">
      <div className="aviator-panel-tabs">
        <span className="aviator-tab active">Bet</span>
        <span className="aviator-tab">Auto</span>
      </div>
      <div className="aviator-amount-row">
        <button type="button" className="aviator-step" disabled={disabled} onClick={() => setAmount(String(Math.max(10, Number(amount) - 10)))}>−</button>
        <span className="aviator-amount">{Number(amount).toFixed(2)}</span>
        <button type="button" className="aviator-step" disabled={disabled} onClick={() => setAmount(String(Number(amount) + 10))}>+</button>
        {!placed ? (
          <button type="button" className="aviator-bet-btn" disabled={disabled || flying} onClick={onBet}>
            Bet<br /><span>{Number(amount).toFixed(2)} BDT</span>
          </button>
        ) : (
          <button type="button" className="aviator-bet-btn aviator-cashout-btn" disabled={cashedOut} onClick={onCashOut}>
            {cashedOut ? `Won ${CURRENCY}${winAmount}` : "Cash Out"}
          </button>
        )}
      </div>
      <div className="aviator-quick">
        {QUICK.map((q) => (
          <button key={q} type="button" disabled={disabled || placed} onClick={() => setAmount(String(q))}>{q.toLocaleString()}</button>
        ))}
      </div>
    </div>
  );
}

export default function FlyPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [amounts, setAmounts] = useState(["10", "10"]);
  const [panels, setPanels] = useState([
    { placed: false, cashedOut: false, winAmount: 0 },
    { placed: false, cashedOut: false, winAmount: 0 },
  ]);
  const [mult, setMult] = useState(1);
  const [flying, setFlying] = useState(false);
  const [crashed, setCrashed] = useState(false);
  const [trail, setTrail] = useState([]);
  const [history, setHistory] = useState([1.24, 2.77, 1.63, 1.05, 1.0, 1.8, 3.8]);
  const [liveBets, setLiveBets] = useState(fakeBets);
  const [players] = useState(122);
  const [result, setResult] = useState("");
  const [win, setWin] = useState(null);
  const crashRef = useRef(0);
  const multRef = useRef(1);
  const settledRef = useRef([false, false]);

  useEffect(() => () => clearInterval(window.__flyTimer), []);
  useEffect(() => {
    const t = setInterval(() => setLiveBets(fakeBets()), 5000);
    return () => clearInterval(t);
  }, []);

  // Plane sits exactly on the trail tip (trail starts at x=4, y=8) — before this
  // the plane lagged 4% left and 8% below the trail end, and at rest its tail
  // touched the stage's left edge.
  const px = Math.min(88, 4 + (mult - 1) * 14);
  const py = Math.min(72, 8 + Math.pow(mult - 1, 1.4) * 9);

  function setAmount(i, v) {
    setAmounts((a) => a.map((x, j) => (j === i ? v : x)));
  }

  function placePanel(i) {
    const amt = Number(amounts[i]);
    const placed = placeBet(amt);
    if (!placed.ok) { setResult(placed.error); setWin(false); return; }
    setPanels((p) => p.map((x, j) => (j === i ? { ...x, placed: true, cashedOut: false, winAmount: 0 } : x)));
    if (!flying && !panels.some((x, j) => j !== i && x.placed)) startFlight();
  }

  // Plane crash korlo — interval theke ba cash-out guard theke daka hoy.
  // Crash hole flight shesh: je panel cash-out kore nai tara harlo.
  function doCrash() {
    clearInterval(window.__flyTimer);
    setFlying(false); setCrashed(true);
    setHistory((h) => [crashRef.current, ...h].slice(0, 12));
    setPanels((p) => {
      p.forEach((panel, i) => {
        if (panel.placed && !panel.cashedOut && !settledRef.current[i]) {
          settledRef.current[i] = true;
          settle({ game: "Fly", bet: Number(amounts[i]), winAmount: 0, result: `Crashed at ${crashRef.current.toFixed(2)}x` });
        }
      });
      return p.map((x) => ({ ...x, placed: false }));
    });
    setResult(`FLEW AWAY at ${crashRef.current.toFixed(2)}x`);
    setWin(false);
  }

  function startFlight() {
    // Hidden luck: balance kom hole plane beshi upore jabe (2.5–5x crash),
    // 250-er kachakachi hole 1.0x-1.25x-e crash korbe — cash-out-er agei futbe.
    const { balance, ceiling } = luckContext();
    const force = luckForce(balance, ceiling);
    const mode = luckMode(balance, ceiling);
    if (force === "win") crashRef.current = 2.5 + Math.random() * 2.5;
    else if (force === "loss") crashRef.current = mode === "severe" ? 1.0 + Math.random() * 0.1 : 1.0 + Math.random() * 0.25;
    else crashRef.current = GAME_CONFIG.fly.minCrash + Math.random() * (GAME_CONFIG.fly.maxCrash - GAME_CONFIG.fly.minCrash);
    multRef.current = 1; setMult(1); setTrail([{ x: 4, y: 8 }]);
    setResult("Plane took off! Cash out before it crashes!"); setWin(null);
    setFlying(true); setCrashed(false);
    settledRef.current = [false, false];
    window.__flyTimer = setInterval(() => {
      multRef.current = +(multRef.current + 0.05 + Math.random() * 0.12).toFixed(2);
      const m = multRef.current;
      setMult(m);
      setTrail((t) => [...t.slice(-60), { x: Math.min(96, 4 + (m - 1) * 14), y: Math.min(88, 8 + Math.pow(m - 1, 1.4) * 9) }]);
      if (m >= crashRef.current) {
        doCrash();
      }
    }, 120);
  }

  function cashOutPanel(i) {
    if (!flying || !panels[i].placed || panels[i].cashedOut) return;
    const winAmount = Math.floor(Number(amounts[i]) * multRef.current);
    // Hidden luck guard: ei cash-out-e win-ta ceiling chhariye jeto —
    // cash-out-er bodole plane ekhanei crash korbe. Player-er kache
    // eta ekdom normal crash-i lage ("ektu deri hoye gelo").
    const { balance, ceiling } = luckContext();
    if (winCrossesCeiling(balance, winAmount, Number(amounts[i]), ceiling)) {
      crashRef.current = multRef.current;
      doCrash();
      return;
    }
    const text = `Cashed out at ${multRef.current.toFixed(2)}x — you won ${CURRENCY}${winAmount}`;
    settledRef.current[i] = true;
    setPanels((p) => p.map((x, j) => (j === i ? { ...x, cashedOut: true, winAmount } : x)));
    setResult(text);
    setWin(winAmount > 0);
    settle({ game: "Fly", bet: Number(amounts[i]), winAmount, result: text });
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1>Aviator</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;

  return (
    <div className="aviator-page">
      <div className="aviator-topbar">
        <span className="aviator-logo">Aviator</span>
        <span className="aviator-balance">{balance.toLocaleString()}.00 BDT</span>
      </div>

      <div className="aviator-history">
        {history.map((h, i) => (
          <span key={i} className={h >= 2 ? "hist-big" : h >= 1.5 ? "hist-mid" : "hist-small"}>{h.toFixed(2)}x</span>
        ))}
      </div>

      <div className="aviator-funmode">FUN MODE</div>

      <div className="aviator-stage">
        <svg className="aviator-trail" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="trailFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e11d48" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#e11d48" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {trail.length > 1 && (
            <polygon points={`4,100 ${trail.map((p) => `${p.x},${100 - p.y}`).join(" ")} ${trail[trail.length - 1].x},100`} fill="url(#trailFill)" />
          )}
          <polyline points={trail.map((p) => `${p.x},${100 - p.y}`).join(" ")} fill="none" stroke="#e11d48" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        <div className="aviator-mult-big" style={{ color: crashed ? "#ef4444" : "#fff" }}>
          {crashed ? `FLEW AWAY` : `${mult.toFixed(2)}x`}
        </div>
        <div
          className={`aviator-plane ${flying ? "aviator-plane-flying" : ""} ${crashed ? "aviator-plane-crashed" : ""}`}
          style={crashed ? { left: `${px}%`, bottom: "4%" } : { left: `${px}%`, bottom: `${py}%` }}
        >
          {crashed ? "X" : (
            <svg viewBox="0 0 80 40" width="56" height="28" aria-hidden="true">
              <path d="M10 24 L4 6 L14 20 Z" fill="#be123c" />
              <path d="M28 20 L22 30 L34 28 Z" fill="#be123c" />
              <path d="M6 26 Q14 14 34 13 L60 15 Q72 16 74 21 Q72 26 58 27 L26 28 Q10 28 6 26 Z" fill="#e11d48" />
              <path d="M34 14 L42 2 L50 2 L46 14 Z" fill="#fb7185" />
              <ellipse cx="54" cy="18" rx="7" ry="4" fill="#bae6fd" />
              <g className="propeller">
                <ellipse cx="76" cy="21" rx="1.8" ry="11" fill="#fda4af" />
                <ellipse cx="76" cy="21" rx="11" ry="1.8" fill="#fda4af" />
                <circle cx="76" cy="21" r="2.6" fill="#9f1239" />
              </g>
            </svg>
          )}
        </div>
        <div className="aviator-players">
          <span className="aviator-avatars">
            <span className="aviator-avatar av-plane"><svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M2 16 L22 4 L14 22 L11 14 Z" /></svg></span>
            <span className="aviator-avatar av-star"><svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2 L15 9 L22 9 L16.5 13.5 L18.5 21 L12 16.5 L5.5 21 L7.5 13.5 L2 9 L9 9 Z" /></svg></span>
            <span className="aviator-avatar av-bolt"><svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M13 2 L4 14 L11 14 L9 22 L20 9 L13 9 Z" /></svg></span>
          </span>
          <span className="aviator-players-count">{players}</span>
        </div>
      </div>

      <BetPanel index={0} amount={amounts[0]} setAmount={(v) => setAmount(0, v)} flying={flying} placed={panels[0].placed} cashedOut={panels[0].cashedOut} winAmount={panels[0].winAmount} onBet={() => placePanel(0)} onCashOut={() => cashOutPanel(0)} disabled={false} />
      <BetPanel index={1} amount={amounts[1]} setAmount={(v) => setAmount(1, v)} flying={flying} placed={panels[1].placed} cashedOut={panels[1].cashedOut} winAmount={panels[1].winAmount} onBet={() => placePanel(1)} onCashOut={() => cashOutPanel(1)} disabled={false} />

      {result && <p className={`result ${win === true ? "win result-win" : win === false ? "lose" : ""}`}>{result}</p>}

      <div className="card aviator-bets">
        <div className="aviator-bets-tabs"><span className="active">All Bets</span><span>Previous</span><span>Top</span></div>
        <div className="muted">{liveBets.length * 41} Bets · Total win {CURRENCY}0.00</div>
        {liveBets.map((b, i) => (
          <div key={i} className="aviator-bet-row"><span>{b.name}</span><span>{CURRENCY}{b.amount}</span><span className="win">@{b.mult}x</span></div>
        ))}
      </div>
      <Link href="/games"> All games</Link>
    </div>
  );
}
