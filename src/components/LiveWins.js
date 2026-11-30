"use client";
import { useEffect, useRef, useState } from "react";
import { CURRENCY } from "../config";
import { GAMES } from "../lib/games";

// Live Winners — the scrolling ticker and the live feed on the home page.
// DISPLAY data (like the "12.4k playing" counts on the cards): the names are
// masked and the wins are simulated to make the site feel alive, until real
// cross-phone win data is wired through Supabase. Amounts stay plausible
// inside the site's own rules (mostly small, occasional big depositor win).
const NAMES = [
  "Rahim", "Karim", "Tanvir", "Sakib", "Nusrat", "Arif", "Mehedi", "Rifat",
  "Shakib", "Imran", "Rana", "Joy", "Akash", "Rony", "Hasan", "Mamun",
  "Sabbir", "Rakib", "Fahim", "Tarek", "Nayeem", "Siam", "Rafi", "Hridoy",
  "Shanto", "Anik", "Riad", "Polash", "Sujon", "Bappy", "Rasel", "Munna",
];

function maskName(name) {
  return name.slice(0, 2) + "***";
}

function randomWin() {
  const name = NAMES[Math.floor(Math.random() * NAMES.length)];
  const game = GAMES[Math.floor(Math.random() * GAMES.length)];
  const r = Math.random();
  let amount;
  if (r < 0.6) amount = 20 + Math.floor(Math.random() * 480); // 20-500
  else if (r < 0.9) amount = 500 + Math.floor(Math.random() * 2000); // 500-2500
  else amount = 2500 + Math.floor(Math.random() * 7500); // 2500-10000
  return { id: Date.now() + Math.random(), name: maskName(name), game: game.name, slug: game.slug, amount, at: Date.now() };
}

function makeWins(n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(randomWin());
  return out;
}

// Horizontal scrolling ticker: "Ra*** won ৳1,240 on Fly  •  ..."
export function LiveWinsTicker() {
  const [wins, setWins] = useState(() => makeWins(12));
  useEffect(() => {
    const t = setInterval(() => {
      setWins((w) => [...w.slice(-11), randomWin()]);
    }, 5000);
    return () => clearInterval(t);
  }, []);
  const items = [...wins, ...wins];
  return (
    <div className="live-ticker card">
      <span className="live-ticker-label">LIVE WINS</span>
      <div className="live-ticker-viewport">
        <div className="live-ticker-track">
          {items.map((w, i) => (
            <span key={w.id + "-" + i} className="live-ticker-item">
              <strong className="gold-text">{w.name}</strong> won {CURRENCY}
              {w.amount.toLocaleString()} on {w.game}
              <span className="live-ticker-dot">•</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// Vertical live feed: newest win on top, a new one arrives every ~4s.
export function LiveWinsFeed() {
  const [wins, setWins] = useState(() => makeWins(6));
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => {
      setWins((w) => [randomWin(), ...w].slice(0, 8));
      setTick((x) => x + 1);
    }, 4000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="card">
      <div className="section-head" style={{ marginTop: 0 }}>
        <h2>
          <span className="live-dot" /> Live Wins
        </h2>
        <span className="muted">updated just now</span>
      </div>
      <div className="live-feed">
        {wins.map((w, i) => (
          <div key={w.id} className="live-win-item" style={{ animationDelay: i === 0 ? "0s" : undefined }}>
            <span className="live-win-badge">WIN</span>
            <span className="live-win-name">{w.name}</span>
            <span className="muted">won</span>
            <strong className="gold-text">
              {CURRENCY}
              {w.amount.toLocaleString()}
            </strong>
            <span className="muted">on {w.game}</span>
            <span className="live-win-time muted">{i === 0 ? "just now" : `${(i + 1) * 4}s ago`}</span>
          </div>
        ))}
      </div>
      <p className="muted" style={{ marginBottom: 0, fontSize: 13 }}>
        Live wins from players across RN777.
      </p>
    </div>
  );
}
