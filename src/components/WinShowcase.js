"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { GameScene } from "./GameScene";

// WIN BIG showcase — rotating celebration scenes, one per game.
// Renders nothing for a scene that has no art file yet.
const GAMES = [
  { slug: "fly", name: "FLY", href: "/games/fly" },
  { slug: "spin", name: "SPIN", href: "/games/spin" },
  { slug: "dice", name: "DICE", href: "/games/dice" },
  { slug: "mines", name: "MINES", href: "/games/mines" },
  { slug: "wheel", name: "WHEEL", href: "/games/wheel" },
  { slug: "coin", name: "COIN FLIP", href: "/games/coin" },
  { slug: "color", name: "COLOR", href: "/games/color" },
  { slug: "number", name: "NUMBER", href: "/games/number" },
  { slug: "hilo", name: "HI-LO", href: "/games/hilo" },
  { slug: "rps", name: "RPS", href: "/games/rps" },
  { slug: "ludo", name: "LUDO", href: "/games/ludo" },
  { slug: "carrom", name: "CARROM", href: "/games/carrom" },
];

export default function WinShowcase() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % GAMES.length), 6000);
    return () => clearInterval(t);
  }, []);
  const g = GAMES[i];
  return (
    <div className="win-showcase">
      <div className="section-head">
        <h2>WIN BIG</h2>
        <span className="muted">Every game pays — pick yours</span>
      </div>
      <div className="game-scene win-scene" key={g.slug}>
        <GameScene game={`win-${g.slug}`} alt={`Win big on ${g.name}`} />
      </div>
      <div className="win-showcase-foot">
        <span className="win-showcase-name">{g.name}</span>
        <Link href={g.href} className="btn">Play {g.name}</Link>
        <div className="banner-dots">
          {GAMES.map((_, d) => (
            <button key={d} type="button" aria-label={`Win scene ${d + 1}`} className={d === i ? "banner-dot active" : "banner-dot"} onClick={() => setI(d)} />
          ))}
        </div>
      </div>
    </div>
  );
}
