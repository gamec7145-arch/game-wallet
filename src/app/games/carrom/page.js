"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useGame } from "../../../components/useGame";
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
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.fillStyle = "#d9a066";
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = "#8b5a2b"; ctx.lineWidth = 4;
    ctx.strokeRect(MARGIN, MARGIN, SIZE - 2 * MARGIN, SIZE - 2 * MARGIN);
    ctx.beginPath(); ctx.arc(SIZE / 2, SIZE / 2, 45, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(SIZE / 2, SIZE / 2, 12, 0, Math.PI * 2); ctx.fillStyle = "#e11d48"; ctx.fill();
    POCKETS.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fillStyle = "#111"; ctx.fill(); });
    coinsRef.current.forEach((coin) => {
      ctx.beginPath(); ctx.arc(coin.x, coin.y, coin.r, 0, Math.PI * 2);
      ctx.fillStyle = coin.color === "white" ? "#f8fafc" : coin.color === "black" ? "#1f2937" : "#dc2626";
      ctx.fill(); ctx.strokeStyle = "#92400e"; ctx.lineWidth = 1.5; ctx.stroke();
    });
    const s = strikerRef.current;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = "#fbbf24"; ctx.fill(); ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2; ctx.stroke();
    if (!moving && !winnerRef.current) {
      const rad = (angle * Math.PI) / 180;
      ctx.beginPath(); ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + Math.cos(rad - Math.PI / 2) * 70, s.y + Math.sin(rad - Math.PI / 2) * 70);
      ctx.strokeStyle = "rgba(220,38,38,.7)"; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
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
    if (w === "draw") { setMsg("🤝 Draw! Stake returned."); if (mode === "bot") settle({ game: "Carrom", bet: Number(stake), winAmount: Number(stake), result: "Draw — stake returned" }); return; }
    const youWon = w === "you";
    const winAmount = mode === "bot" && youWon ? potRef.current : 0;
    setMsg(youWon ? `🏆 YOU WIN the pot ${CURRENCY}${potRef.current}! (${you}–${bot})` : mode === "bot" ? `😞 Rival wins ${bot}–${you} — you lost your stake.` : `🏆 Rival wins ${bot}–${you} in the fun match!`);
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
  if (!user) return <div className="card"><h1>🎯 Carrom</h1><p>Please sign in first.</p><Link href="/auth" className="btn">Sign In</Link></div>;
  if (!started) return (
    <div>
      <div className="card"><h1>🎯 Carrom — 2 Player</h1><p className="muted">You are ⚪ white, rival is ⚫ black. Pocket your coins, queen is +2, most points wins the pot.</p></div>
      <StakeMatch stake={stake} setStake={setStake} mode={mode} setMode={setMode} onStart={startMatch} disabled={false} />
      {msg && <p className="result lose">{msg}</p>}
      <Link href="/games">← All games</Link>
    </div>
  );

  return (
    <div>
      <div className="card">
        <h1>🎯 Carrom — {mode === "bot" ? `Pot ${CURRENCY}${potRef.current}` : "Fun Match"}</h1>
        <p className="muted">⚪ You: {score.you} pts · ⚫ Rival: {score.bot} pts · Shots: {shots}/30 · Balance: {CURRENCY}{balance}</p>
        <div style={{ textAlign: "center" }}>
          <canvas ref={canvasRef} width={SIZE} height={SIZE} style={{ maxWidth: "100%", borderRadius: 12 }} />
        </div>
        <label>Aim angle: {angle}°</label>
        <input type="range" min="10" max="170" value={angle} disabled={moving || turn !== "you" || !!winner} onChange={(e) => setAngle(Number(e.target.value))} />
        <label>Power: {power}%</label>
        <input type="range" min="10" max="100" value={power} disabled={moving || turn !== "you" || !!winner} onChange={(e) => setPower(Number(e.target.value))} />
        <button type="button" className="btn" disabled={moving || turn !== "you" || !!winner} onClick={flick}>
          {turn === "you" ? "🎯 FLICK STRIKER" : "Rival's turn…"}
        </button>
        {msg && <p className="result">{msg}</p>}
        {winner && <button type="button" className="btn" onClick={() => setStarted(false)}>Play Again</button>}
      </div>
      <Link href="/games">← All games</Link>
    </div>
  );
}
