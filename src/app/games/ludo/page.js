"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce, winCrossesCeiling } from "../../../lib/luck";
import StakeMatch from "../../../components/StakeMatch";
import { CURRENCY } from "../../../config";

// Ludo — 2-player match, winner takes the pot.
// Simplified real Ludo: 2 players x 2 tokens, 32-cell ring + 3 home cells.
// Roll a 6 to leave base, capture a rival to send it home, exact roll to
// finish. First to bring both tokens home wins the pot (2 x stake).
const PATH = [];
for (let c = 0; c < 9; c++) PATH.push([0, c]);
for (let r = 1; r < 9; r++) PATH.push([r, 8]);
for (let c = 7; c >= 0; c--) PATH.push([8, c]);
for (let r = 7; r >= 1; r--) PATH.push([r, 0]);
const START = { red: 0, blue: 16 };
const HOME = { red: [[1, 1], [2, 2], [3, 3]], blue: [[7, 7], [6, 6], [5, 5]] };
const SAFE = new Set([0, 16]);

// 3D dice face with real pips (like Ludo King), not just a number.
const DICE_PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function DiceFace({ value, rolling }) {
  const pips = DICE_PIPS[value] || [];
  return (
    <div className={`ludo-dice-3d ${rolling ? "dice-rolling" : ""}`} aria-label={value ? `Dice ${value}` : "Dice"}>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={pips.includes(i) ? "pip on" : "pip"} />
      ))}
    </div>
  );
}

function cellOf(player, steps) {
  if (steps < 0) return null;
  if (steps <= 31) return PATH[(START[player] + steps) % 32];
  if (steps <= 34) return HOME[player][steps - 32];
  return [4, 4];
}

function canMove(tokens, player, dice) {
  const out = [];
  tokens[player].forEach((s, i) => {
    if (s === -1 && dice === 6) out.push(i);
    else if (s >= 0 && s + dice <= 35) out.push(i);
  });
  return out;
}

export default function LudoPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const [stake, setStake] = useState("50");
  const [mode, setMode] = useState("bot");
  const [started, setStarted] = useState(false);
  const [tokens, setTokens] = useState({ red: [-1, -1], blue: [-1, -1] });
  const [turn, setTurn] = useState("red");
  const [dice, setDice] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [movable, setMovable] = useState([]);
  const [msg, setMsg] = useState("");
  const [winner, setWinner] = useState(null);
  const potRef = useRef(0);
  const stateRef = useRef({ tokens, turn });
  stateRef.current = { tokens, turn };

  useEffect(() => {
    if (!started || winner || turn !== "blue" || mode !== "bot") return;
    const t = setTimeout(() => rollDice("blue"), 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, winner, turn, mode]);

  function startMatch() {
    const s = Number(stake);
    if (mode === "bot") {
      const placed = placeBet(s);
      if (!placed.ok) { setMsg(placed.error); return; }
      potRef.current = s * 2;
    } else potRef.current = 0;
    setTokens({ red: [-1, -1], blue: [-1, -1] });
    setTurn("red"); setDice(null); setMovable([]); setWinner(null);
    setMsg(`Match started! Pot ${CURRENCY}${potRef.current || "fun"} — Red (you) first. Roll the dice!`);
    setStarted(true);
  }

  function rollDice(player) {
    if (rolling) return;
    setRolling(true);
    let n = 0;
    const anim = setInterval(() => { setDice(1 + Math.floor(Math.random() * 6)); if (++n > 6) { clearInterval(anim); finishRoll(player); } }, 70);
  }

  // Ei roll-e player-ta finish korbe kina (shob token home jabe kina).
  function wouldFinish(player, d) {
    const { tokens: tk } = stateRef.current;
    const mv = canMove(tk, player, d);
    return mv.some((i) => {
      const ns = tk[player][i] === -1 ? 0 : tk[player][i] + d;
      return tk[player].every((s, j) => (j === i ? ns : s) === 35);
    });
  }
  // Finish kore na emon ekta roll dao (na parle 1).
  function pickNonFinishingRoll(player) {
    const ok = [1, 2, 3, 4, 5, 6].filter((v) => !wouldFinish(player, v));
    if (!ok.length) return 1;
    return ok[Math.floor(Math.random() * ok.length)];
  }

  function finishRoll(player) {
    // Hidden luck (bot mode-e): balance kom hole tumi boro dice pabe (4-6),
    // bot pabe choto (1-2); 250-er kachakachi hole ulto — tumi 1-2, bot 5-6.
    // Ar pot-ta ceiling chhariye gele finish kora roll-ta bodle jabe.
    let d = 1 + Math.floor(Math.random() * 6);
    if (mode === "bot") {
      const { balance, ceiling } = luckContext();
      const force = luckForce(balance, ceiling);
      const isYou = player === "red";
      if (force === "win") d = isYou ? 4 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 2);
      else if (force === "loss") d = isYou ? 1 + Math.floor(Math.random() * 2) : 5 + Math.floor(Math.random() * 2);
      if (isYou && winCrossesCeiling(balance, potRef.current, Number(stake), ceiling) && wouldFinish("red", d)) {
        d = pickNonFinishingRoll("red");
      }
    }
    setDice(d); setRolling(false);
    const { tokens: tk } = stateRef.current;
    const mv = canMove(tk, player, d);
    if (mv.length === 0) {
      setMovable([]);
      setMsg(`${player === "red" ? "You" : "Blue"} rolled ${d} — no move possible. Turn passes.`);
      setTimeout(() => setTurn(player === "red" ? "blue" : "red"), 900);
      return;
    }
    setMovable(mv);
    if (player === "blue" && mode === "bot") {
      setTimeout(() => botMove(player, d, mv), 700);
    } else {
      setMsg(`You rolled ${d} — tap a glowing token to move it.`);
    }
  }

  function botMove(player, d, mv) {
    const { tokens: tk } = stateRef.current;
    let best = mv[0]; let bestScore = -1;
    mv.forEach((i) => {
      const ns = tk[player][i] === -1 ? 0 : tk[player][i] + d;
      const cell = cellOf(player, ns);
      const opp = player === "red" ? "blue" : "red";
      let score = ns;
      if (ns === 35) score += 100;
      if (cell && tk[opp].some((s) => { const c = cellOf(opp, s); return c && c[0] === cell[0] && c[1] === cell[1] && !SAFE.has((START[opp] + s) % 32); })) score += 50;
      if (score > bestScore) { bestScore = score; best = i; }
    });
    moveToken(player, best, d);
  }

  function moveToken(player, idx, d) {
    const tk = JSON.parse(JSON.stringify(stateRef.current.tokens));
    const from = tk[player][idx];
    const to = from === -1 ? 0 : from + d;
    tk[player][idx] = to;
    let extra = d === 6 || to === 35;
    const cell = cellOf(player, to);
    const opp = player === "red" ? "blue" : "red";
    if (cell && to <= 31) {
      tk[opp] = tk[opp].map((s) => {
        const c = cellOf(opp, s);
        if (c && s >= 0 && s <= 31 && c[0] === cell[0] && c[1] === cell[1] && !SAFE.has((START[opp] + s) % 32)) { extra = true; return -1; }
        return s;
      });
    }
    setTokens(tk);
    setMovable([]);
    const won = tk[player].every((s) => s === 35);
    if (won) {
      setWinner(player);
      const youWon = player === "red";
      const winAmount = mode === "bot" && youWon ? potRef.current : 0;
      setMsg(youWon ? `YOU WIN the pot ${potRef.current ? CURRENCY + potRef.current : "fun"}!` : mode === "bot" ? " Blue won the match — you lost your stake." : " Blue wins the fun match!");
      if (mode === "bot") settle({ game: "Ludo", bet: Number(stake), winAmount, result: youWon ? `Won the Ludo pot ${CURRENCY}${potRef.current}` : "Lost the Ludo match" });
      return;
    }
    setMsg(to === 35 ? "Token home! " : "");
    setTurn(extra ? player : opp);
    if (!extra) setDice(null);
  }

  function onTokenClick(player, idx) {
    if (player !== turn || !movable.includes(idx) || rolling || winner) return;
    moveToken(player, idx, dice);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1> Ludo</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;
  if (!started) return (
    <div>
      <div className="card"><h1> Ludo — 2 Player</h1><p className="muted">You are  Red, rival is  Blue. Roll a 6 to leave base, capture rivals, bring both tokens home first.</p></div>
      <StakeMatch stake={stake} setStake={setStake} mode={mode} setMode={setMode} onStart={startMatch} disabled={false} />
      {msg && <p className="result lose">{msg}</p>}
      <Link href="/games"> All games</Link>
    </div>
  );

  const cellTokens = {};
  ["red", "blue"].forEach((p) => tokens[p].forEach((s, i) => {
    const c = cellOf(p, s);
    if (c) { const k = `${c[0]}-${c[1]}`; (cellTokens[k] = cellTokens[k] || []).push({ p, i }); }
  }));

  const redHome = tokens.red.filter((s) => s === 35).length;
  const blueHome = tokens.blue.filter((s) => s === 35).length;
  return (
    <div>
      <div className="card ludo-king-card">
        <h1>Ludo King Style — {mode === "bot" ? `Pot ${CURRENCY}${potRef.current}` : "Fun Match"}</h1>
        <p className="muted">Balance: {CURRENCY}{balance} · Winner takes the pot</p>
        <div className="ludo-scoreboard">
          <div className={`ludo-player ${turn === "red" && !winner ? "turn-active" : ""}`}>
            <span className="ludo-avatar avatar-red">YOU</span>
            <div><strong>You · Red</strong><span className="muted" style={{ display: "block", fontSize: 12 }}>{redHome}/2 home · Base: {tokens.red.filter((s) => s === -1).length}</span></div>
            {turn === "red" && !winner && <span className="ludo-turn-dot">YOUR TURN</span>}
          </div>
          <div className="ludo-vs">VS</div>
          <div className={`ludo-player ${turn === "blue" && !winner ? "turn-active" : ""}`}>
            <span className="ludo-avatar avatar-blue">{mode === "bot" ? "CPU" : "FRND"}</span>
            <div><strong>{mode === "bot" ? "Computer" : "Friend"} · Blue</strong><span className="muted" style={{ display: "block", fontSize: 12 }}>{blueHome}/2 home · Base: {tokens.blue.filter((s) => s === -1).length}</span></div>
            {turn === "blue" && !winner && <span className="ludo-turn-dot blue-dot">RIVAL TURN</span>}
          </div>
        </div>
        <div className="ludo-board-frame">
          <div className="ludo-board">
            {Array.from({ length: 81 }, (_, n) => {
              const r = Math.floor(n / 9), c = n % 9;
              const pathIdx = PATH.findIndex(([pr, pc]) => pr === r && pc === c);
              const onPath = pathIdx >= 0;
              const isRedHome = (r === 1 && c === 1) || (r === 2 && c === 2) || (r === 3 && c === 3);
              const isBlueHome = (r === 7 && c === 7) || (r === 6 && c === 6) || (r === 5 && c === 5);
              const isCenter = r === 4 && c === 4;
              const isRedStart = r === 0 && c === 0;
              const isBlueStart = r === 8 && c === 8;
              const isSafe = isRedStart || isBlueStart;
              const k = `${r}-${c}`;
              return (
                <div key={n} className={`ludo-cell ${onPath ? "ludo-path" : ""} ${isRedHome ? "ludo-home-red" : ""} ${isBlueHome ? "ludo-home-blue" : ""} ${isCenter ? "ludo-center" : ""} ${isRedStart ? "ludo-start-red" : ""} ${isBlueStart ? "ludo-start-blue" : ""}`}>
                  {isCenter ? <span className="ludo-win-star">★</span> : isSafe ? <span className="ludo-safe-star">★</span> : (cellTokens[k] || []).map(({ p, i }) => (
                    <button key={`${p}${i}`} type="button" onClick={() => onTokenClick(p, i)}
                      className={`ludo-token ${p === "red" ? "token-red" : "token-blue"} ${movable.includes(i) && turn === p ? "token-movable" : ""}`} aria-label={`${p} token ${i + 1}`}>
                      <span className="token-dot" />
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
        <div className="ludo-base-row">
          <div className="ludo-base ludo-base-red">
            <span className="ludo-base-label">YOUR BASE</span>
            {tokens.red.map((s, i) => s === -1 ? (
              <button key={i} type="button" onClick={() => onTokenClick("red", i)} className={`ludo-token token-red ${movable.includes(i) && turn === "red" ? "token-movable" : ""}`}><span className="token-dot" /></button>
            ) : <span key={i} className="ludo-base-empty">·</span>)}
            <span className="muted" style={{ fontSize: 12 }}>6 pele ber hobe</span>
          </div>
          <div className="ludo-base ludo-base-blue">
            <span className="ludo-base-label">RIVAL BASE</span>
            {tokens.blue.map((s, i) => s === -1 ? (
              <button key={i} type="button" onClick={() => onTokenClick("blue", i)} className={`ludo-token token-blue ${movable.includes(i) && turn === "blue" ? "token-movable" : ""}`}><span className="token-dot" /></button>
            ) : <span key={i} className="ludo-base-empty">·</span>)}
          </div>
        </div>
        <div className="ludo-controls">
          <DiceFace value={dice} rolling={rolling} />
          <button type="button" className="btn ludo-roll-btn" disabled={rolling || movable.length > 0 || turn !== "red" || winner} onClick={() => rollDice("red")}>
            {turn === "red" ? "ROLL DICE" : "Blue's turn…"}
          </button>
          <span className="muted" style={{ fontSize: 13 }}>{movable.length > 0 ? "Glowing token-e tap korun" : dice ? `Rolled ${dice}` : "Dice roll korun"}</span>
        </div>
        {msg && <p className="result">{msg}</p>}
        {winner && <button type="button" className="btn" onClick={() => setStarted(false)}>Play Again</button>}
      </div>
      <Link href="/games">All games</Link>
    </div>
  );
}
