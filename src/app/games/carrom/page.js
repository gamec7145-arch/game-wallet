"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useGame } from "../../../components/useGame";
import { luckContext, luckForce } from "../../../lib/luck";
import StakeMatch from "../../../components/StakeMatch";
import { CURRENCY } from "../../../config";

// Carrom — 2-player match, winner takes the pot.
// Flick the striker, pocket your coins (you = white, rival = black),
// queen (red) is worth +2. Most points when the board is cleared wins.
// Aim with the angle slider, set power, and FLICK.
const SIZE = 340;
const MARGIN = 22;
const POCKETS = [[MARGIN, MARGIN], [SIZE - MARGIN, MARGIN], [MARGIN, SIZE - MARGIN], [SIZE - MARGIN, SIZE - MARGIN]];

function freshCoins() {
  const coins = [{ x: SIZE / 2, y: SIZE / 2, vx: 0, vy: 0, color: "red", r: 10 }];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    coins.push({ x: SIZE / 2 + Math.cos(a) * 30, y: SIZE / 2 + Math.sin(a) * 30, vx: 0, vy: 0, color: "white", r: 10 });
    coins.push({ x: SIZE / 2 + Math.cos(a + 0.35) * 55, y: SIZE / 2 + Math.sin(a + 0.35) * 55, vx: 0, vy: 0, color: "black", r: 10 });
  }
  return coins;
}

export default function CarromPage() {
  const { user, balance, loaded, placeBet, settle } = useGame();
  const canvasRef = useRef(null);
  const coinsRef = useRef(freshCoins());
  const strikerRef = useRef({ x: SIZE / 2, y: SIZE - 45, vx: 0, vy: 0, r: 13 });
  const rafRef = useRef(null);
  const [stake, setStake] = useState("50");
  const [mode, setMode] = useState("bot");
  const [started, setStarted] = useState(false);
  const [angle, setAngle] = useState(90);
  const [power, setPower] = useState(60);
  const [moving, setMoving] = useState(false);
  const [turn, setTurn] = useState("you");
  const [score, setScore] = useState({ you: 0, bot: 0 });
  const [shots, setShots] = useState(0);
  const [msg, setMsg] = useState("");
  const [winner, setWinner] = useState(null);
  const potRef = useRef(0);
  const turnRef = useRef("you");
  const scoreRef = useRef({ you: 0, bot: 0 });
  const shotsRef = useRef(0);
  const winnerRef = useRef(null);

  function draw() {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    const CX = SIZE / 2;
    ctx.clearRect(0, 0, SIZE, SIZE);
    // --- Carrom Pool style wooden board ---
    // Outer dark wood frame
    const frame = ctx.createLinearGradient(0, 0, SIZE, SIZE);
    frame.addColorStop(0, "#5b3413"); frame.addColorStop(0.5, "#7c4a1e"); frame.addColorStop(1, "#4a2a0e");
    ctx.fillStyle = frame; ctx.fillRect(0, 0, SIZE, SIZE);
    // Inner light plywood with grain
    const wood = ctx.createLinearGradient(0, MARGIN, 0, SIZE - MARGIN);
    wood.addColorStop(0, "#eec27a"); wood.addColorStop(0.5, "#e0aa5e"); wood.addColorStop(1, "#d69a4a");
    ctx.fillStyle = wood; ctx.fillRect(MARGIN, MARGIN, SIZE - 2 * MARGIN, SIZE - 2 * MARGIN);
    ctx.strokeStyle = "rgba(120,72,20,.25)"; ctx.lineWidth = 1;
    for (let y = MARGIN + 14; y < SIZE - MARGIN; y += 22) { ctx.beginPath(); ctx.moveTo(MARGIN, y); ctx.lineTo(SIZE - MARGIN, y + 6); ctx.stroke(); }
    // Gold border + playing boundary
    ctx.strokeStyle = "#f5c518"; ctx.lineWidth = 2; ctx.strokeRect(MARGIN + 3, MARGIN + 3, SIZE - 2 * MARGIN - 6, SIZE - 2 * MARGIN - 6);
    ctx.strokeStyle = "#8b5a2b"; ctx.lineWidth = 3; ctx.strokeRect(MARGIN + 8, MARGIN + 8, SIZE - 2 * MARGIN - 16, SIZE - 2 * MARGIN - 16);
    // Diagonal guide lines pocket -> centre (real board pattern)
    ctx.strokeStyle = "rgba(139,90,43,.55)"; ctx.lineWidth = 2;
    POCKETS.forEach(([px, py]) => {
      ctx.beginPath(); ctx.moveTo(px + (CX - px) * 0.12, py + (CX - py) * 0.12);
      ctx.lineTo(CX + (px - CX) * 0.28, CX + (py - CX) * 0.28); ctx.stroke();
      // red ring around each pocket line end
      ctx.beginPath(); ctx.arc(px + (CX - px) * 0.22, py + (CX - py) * 0.22, 11, 0, Math.PI * 2);
      ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.strokeStyle = "rgba(139,90,43,.55)"; ctx.lineWidth = 2;
    });
    // Centre circles — outer gold, inner red (queen spot)
    ctx.beginPath(); ctx.arc(CX, CX, 46, 0, Math.PI * 2); ctx.strokeStyle = "#b45309"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(CX, CX, 38, 0, Math.PI * 2); ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(CX, CX, 13, 0, Math.PI * 2); ctx.fillStyle = "#dc2626"; ctx.fill();
    ctx.beginPath(); ctx.arc(CX, CX, 6, 0, Math.PI * 2); ctx.fillStyle = "#fde68a"; ctx.fill();
    // Baseline circles (striker start lines) on each side
    [[CX, SIZE - 52], [CX, 52], [52, CX], [SIZE - 52, CX]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fillStyle = "#dc2626"; ctx.fill();
    });
    // Pockets — black hole + gold ring + shadow
    POCKETS.forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fillStyle = "#f5c518"; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fillStyle = "#0b0b0b"; ctx.fill();
      ctx.beginPath(); ctx.arc(x - 4, y - 4, 6, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fill();
    });
    // Glossy coins with shadow + highlight (Carrom Pool look)
    coinsRef.current.forEach((coin) => {
      ctx.beginPath(); ctx.arc(coin.x + 2, coin.y + 3, coin.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fill();
      const g = ctx.createRadialGradient(coin.x - 3, coin.y - 4, 1, coin.x, coin.y, coin.r);
      if (coin.color === "white") { g.addColorStop(0, "#ffffff"); g.addColorStop(0.6, "#f1f5f9"); g.addColorStop(1, "#cbd5e1"); }
      else if (coin.color === "black") { g.addColorStop(0, "#475569"); g.addColorStop(0.6, "#1f2937"); g.addColorStop(1, "#020617"); }
      else { g.addColorStop(0, "#fca5a5"); g.addColorStop(0.6, "#dc2626"); g.addColorStop(1, "#7f1d1d"); }
      ctx.beginPath(); ctx.arc(coin.x, coin.y, coin.r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = coin.color === "red" ? "#fde68a" : "#92400e"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(coin.x, coin.y, coin.r - 4, 0, Math.PI * 2); ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 1; ctx.stroke();
    });
    // Striker — ivory with red ring + gold edge
    const s = strikerRef.current;
    ctx.beginPath(); ctx.arc(s.x + 2, s.y + 3, s.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fill();
    const sg = ctx.createRadialGradient(s.x - 4, s.y - 5, 1, s.x, s.y, s.r);
    sg.addColorStop(0, "#fffbeb"); sg.addColorStop(0.7, "#fde68a"); sg.addColorStop(1, "#d97706");
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fillStyle = "#dc2626"; ctx.fill();
    // Aim guide — dotted line + arrowhead, length grows with power
    if (!moving && !winnerRef.current) {
      const rad = (angle * Math.PI) / 180;
      const len = 50 + (power / 100) * 50;
      const ex = s.x + Math.cos(rad - Math.PI / 2) * len, ey = s.y + Math.sin(rad - Math.PI / 2) * len;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(ex, ey);
      ctx.strokeStyle = "rgba(220,38,38,.85)"; ctx.lineWidth = 2.5; ctx.setLineDash([7, 5]); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(ex, ey, 6, 0, Math.PI * 2); ctx.fillStyle = "#dc2626"; ctx.fill();
      ctx.beginPath(); ctx.arc(ex, ey, 2.5, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
    }
  }

  // Tap the board to aim: angle follows the tap point from the striker.
  function aimFromTap(e) {
    if (moving || turn !== "you" || winner) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scale = SIZE / rect.width;
    const x = (e.clientX - rect.left) * scale;
    const y = (e.clientY - rect.top) * scale;
    const s = strikerRef.current;
    const deg = (Math.atan2(y - s.y, x - s.x) * 180) / Math.PI + 90;
    setAngle(Math.max(10, Math.min(170, Math.round(deg))));
  }

  useEffect(() => { draw(); });
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  function step() {
    const bodies = [...coinsRef.current, strikerRef.current];
    bodies.forEach((b) => {
      b.x += b.vx; b.y += b.vy; b.vx *= 0.982; b.vy *= 0.982;
      if (Math.abs(b.vx) < 0.05) b.vx = 0;
      if (Math.abs(b.vy) < 0.05) b.vy = 0;
      if (b.x - b.r < MARGIN) { b.x = MARGIN + b.r; b.vx = Math.abs(b.vx) * 0.8; }
      if (b.x + b.r > SIZE - MARGIN) { b.x = SIZE - MARGIN - b.r; b.vx = -Math.abs(b.vx) * 0.8; }
      if (b.y - b.r < MARGIN) { b.y = MARGIN + b.r; b.vy = Math.abs(b.vy) * 0.8; }
      if (b.y + b.r > SIZE - MARGIN) { b.y = SIZE - MARGIN - b.r; b.vy = -Math.abs(b.vy) * 0.8; }
    });
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i], b = bodies[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
      if (d > 0 && d < min) {
        const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
        a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
        const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (p > 0) { a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; }
      }
    }
    // Pockets
    const pocketed = [];
    coinsRef.current = coinsRef.current.filter((coin) => {
      const hit = POCKETS.some(([px, py]) => Math.hypot(coin.x - px, coin.y - py) < 20);
      if (hit) pocketed.push(coin.color);
      return !hit;
    });
    const s = strikerRef.current;
    const strikerPocketed = POCKETS.some(([px, py]) => Math.hypot(s.x - px, s.y - py) < 20);
    const still = bodies.some((b) => b.vx !== 0 || b.vy !== 0);
    draw();
    if (still) { rafRef.current = requestAnimationFrame(step); return; }
    resolveShot(pocketed, strikerPocketed);
  }

  function resolveShot(pocketed, strikerPocketed) {
    const me = turnRef.current;
    const myColor = me === "you" ? "white" : "black";
    let { you, bot } = scoreRef.current;
    let pocketedMine = false;
    pocketed.forEach((color) => {
      if (color === "white") { you += 1; if (me === "you") pocketedMine = true; }
      if (color === "black") { bot += 1; if (me === "bot") pocketedMine = true; }
      if (color === "red") { if (me === "you") you += 2; else bot += 2; pocketedMine = true; }
    });
    if (strikerPocketed) { if (me === "you") you = Math.max(0, you - 1); else bot = Math.max(0, bot - 1); }
    scoreRef.current = { you, bot }; setScore({ you, bot });
    strikerRef.current = { x: SIZE / 2, y: SIZE - 45, vx: 0, vy: 0, r: 13 };
    shotsRef.current += 1; setShots(shotsRef.current);
    setMoving(false);
    const myLeft = coinsRef.current.filter((c) => c.color === myColor).length;
    const oppLeft = coinsRef.current.filter((c) => c.color === (myColor === "white" ? "black" : "white")).length;
    const over = myLeft === 0 || oppLeft === 0 || shotsRef.current >= 30 || coinsRef.current.length === 0;
    let next = pocketedMine && !strikerPocketed ? me : me === "you" ? "bot" : "you";
    if (over) {
      const w = you === bot ? "draw" : you > bot ? "you" : "bot";
      endMatch(w, you, bot);
      return;
    }
    turnRef.current = next; setTurn(next);
    setMsg(pocketed.length ? `${me === "you" ? "You" : "Rival"} pocketed ${pocketed.join(", ")}! ${next === me ? "Shoot again." : next === "you" ? "Your turn." : "Rival's turn…"}` : `${next === "you" ? "Your turn — aim and flick!" : "Rival's turn…"}`);
    if (next === "bot" && mode === "bot") setTimeout(botShoot, 1000);
  }

  function botShoot() {
    if (winnerRef.current) return;
    const blacks = coinsRef.current.filter((c) => c.color === "black");
    const s = strikerRef.current;
    let a = 90, p = 55;
    if (blacks.length) {
      const t = blacks[0];
      a = (Math.atan2(s.y - t.y, t.x - s.x) * 180) / Math.PI + 90;
      p = 45 + Math.random() * 35;
    }
    if (mode === "bot") {
      // Hidden luck: balance kom hole bot kharap khelbe (aim-e vul + durbol
      // shot), 250-er kachakachi hole bot nikhut khelbe — player-ke harabe.
      const { balance, ceiling } = luckContext();
      const force = luckForce(balance, ceiling);
      if (force === "win") {
        a += (Math.random() - 0.5) * 50;
        p = 25 + Math.random() * 20;
      } else if (force === "loss") {
        p = 60 + Math.random() * 20;
      }
    }
    shoot(a, p);
  }

  function shoot(a, p) {
    const rad = (a * Math.PI) / 180;
    const speed = 4 + (p / 100) * 14;
    const s = strikerRef.current;
    s.vx = Math.cos(rad - Math.PI / 2) * speed;
    s.vy = Math.sin(rad - Math.PI / 2) * speed;
    setMoving(true);
    rafRef.current = requestAnimationFrame(step);
  }

  function flick() {
    if (moving || turn !== "you" || winner) return;
    shoot(angle, power);
  }

  function endMatch(w, you, bot) {
    winnerRef.current = w; setWinner(w);
    if (w === "draw") { setMsg(" Draw! Stake returned."); if (mode === "bot") settle({ game: "Carrom", bet: Number(stake), winAmount: Number(stake), result: "Draw — stake returned" }); return; }
    const youWon = w === "you";
    const winAmount = mode === "bot" && youWon ? potRef.current : 0;
    setMsg(youWon ? `YOU WIN the pot ${potRef.current ? CURRENCY + potRef.current : "fun"}! (${you}–${bot})` : mode === "bot" ? `Rival wins ${bot}–${you} — you lost your stake.` : `Rival wins ${bot}–${you} in the fun match!`);
    if (mode === "bot") settle({ game: "Carrom", bet: Number(stake), winAmount, result: youWon ? `Won the Carrom pot ${CURRENCY}${potRef.current}` : "Lost the Carrom match" });
  }

  function startMatch() {
    const s = Number(stake);
    if (mode === "bot") {
      const placed = placeBet(s);
      if (!placed.ok) { setMsg(placed.error); return; }
      potRef.current = s * 2;
    } else potRef.current = 0;
    coinsRef.current = freshCoins();
    strikerRef.current = { x: SIZE / 2, y: SIZE - 45, vx: 0, vy: 0, r: 13 };
    scoreRef.current = { you: 0, bot: 0 }; setScore({ you: 0, bot: 0 });
    shotsRef.current = 0; setShots(0);
    turnRef.current = "you"; setTurn("you");
    winnerRef.current = null; setWinner(null);
    setMsg(`Match started! Pot ${CURRENCY}${potRef.current || "fun"} — you are white, rival is black. Aim and flick!`);
    setStarted(true);
    setTimeout(draw, 50);
  }

  if (!loaded) return <p>Loading…</p>;
  if (!user) return <div className="card"><h1> Carrom</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;
  if (!started) return (
    <div>
      <div className="card"><h1> Carrom — 2 Player</h1><p className="muted">You are  white, rival is  black. Pocket your coins, queen is +2, most points wins the pot.</p></div>
      <StakeMatch stake={stake} setStake={setStake} mode={mode} setMode={setMode} onStart={startMatch} disabled={false} />
      {msg && <p className="result lose">{msg}</p>}
      <Link href="/games"> All games</Link>
    </div>
  );

  const youLeft = coinsRef.current.filter((c) => c.color === "white").length;
  const botLeft = coinsRef.current.filter((c) => c.color === "black").length;
  return (
    <div>
      <div className="card carrom-pool-card">
        <h1>Carrom Pool — {mode === "bot" ? `Pot ${CURRENCY}${potRef.current}` : "Fun Match"}</h1>
        <p className="muted">Balance: {CURRENCY}{balance} · Queen (red) = +2 pts</p>
        <div className="ludo-scoreboard">
          <div className={`ludo-player ${turn === "you" && !winner ? "turn-active" : ""}`}>
            <span className="carrom-coin-dot coin-white">●</span>
            <div><strong>You · White</strong><span className="muted" style={{ display: "block", fontSize: 12 }}>{score.you} pts · {youLeft} coins left</span></div>
            {turn === "you" && !winner && <span className="ludo-turn-dot">YOUR TURN</span>}
          </div>
          <div className="ludo-vs">{score.you} : {score.bot}</div>
          <div className={`ludo-player ${turn === "bot" && !winner ? "turn-active" : ""}`}>
            <span className="carrom-coin-dot coin-black">●</span>
            <div><strong>{mode === "bot" ? "Rival" : "Friend"} · Black</strong><span className="muted" style={{ display: "block", fontSize: 12 }}>{score.bot} pts · {botLeft} coins left</span></div>
            {turn === "bot" && !winner && <span className="ludo-turn-dot blue-dot">RIVAL TURN</span>}
          </div>
        </div>
        <p className="muted" style={{ textAlign: "center", fontSize: 13, margin: "4px 0 8px" }}>Shots: {shots}/30 · Board-e tap kore aim korun, ba slider use korun</p>
        <div className="carrom-board-frame">
          <canvas ref={canvasRef} width={SIZE} height={SIZE} onClick={aimFromTap} style={{ maxWidth: "100%", borderRadius: 10, display: "block", cursor: turn === "you" && !moving && !winner ? "crosshair" : "default" }} />
        </div>
        <label>Aim angle: {angle}°</label>
        <input type="range" min="10" max="170" value={angle} disabled={moving || turn !== "you" || !!winner} onChange={(e) => setAngle(Number(e.target.value))} />
        <label>Power: {power}%</label>
        <div className="carrom-power"><div className="carrom-power-fill" style={{ width: `${power}%`, background: power > 75 ? "#dc2626" : power > 45 ? "#f59e0b" : "#16a34a" }} /></div>
        <input type="range" min="10" max="100" value={power} disabled={moving || turn !== "you" || !!winner} onChange={(e) => setPower(Number(e.target.value))} />
        <button type="button" className="btn carrom-flick-btn" disabled={moving || turn !== "you" || !!winner} onClick={flick}>
          {turn === "you" ? "FLICK STRIKER" : "Rival's turn…"}
        </button>
        {msg && <p className="result">{msg}</p>}
        {winner && <button type="button" className="btn" onClick={() => setStarted(false)}>Play Again</button>}
      </div>
      <Link href="/games">All games</Link>
    </div>
  );
}
