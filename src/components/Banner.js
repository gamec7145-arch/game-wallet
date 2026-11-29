"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

const SLIDES = [
  {
    kicker: "RN777 • AVIATOR",
    title: "FLY — Cash out before it crashes",
    sub: "Multiplier climbs to 100x. One tap to cash out.",
    cta: "Play Fly", href: "/games/fly", cls: "banner-slide-fly",
  },
  {
    kicker: "RN777 • SLOTS",
    title: "SPIN — Jackpot up to 10x",
    sub: "3 matching symbols on the middle line wins the jackpot.",
    cta: "Play Spin", href: "/games/spin", cls: "banner-slide-spin",
  },
  {
    kicker: "RN777 • 2-PLAYER",
    title: "LUDO & CARROM — Winner takes the pot",
    sub: "Both players stake. Winner takes 2x the stake.",
    cta: "Play Ludo", href: "/games/ludo", cls: "banner-slide-ludo",
  },
];

const TICKER = "SPIN 10x  •  FLY 100x  •  DICE 6x  •  MINES 24x  •  WHEEL 10x  •  COLOR 9x  •  NUMBER 8x  •  HI-LO 5x  •  LUDO 2x POT  •  CARROM 2x POT  •  ";

export default function Banner() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 4500);
    return () => clearInterval(t);
  }, []);
  const s = SLIDES[i];
  return (
    <div className="banner-wrap">
      <div key={i} className={`banner-slide ${s.cls}`}>
        <div className="banner-coins"><span>৳</span><span>৳</span><span>৳</span><span>৳</span><span>৳</span></div>
        <div className="banner-shine" />
        <div className="banner-content">
          <span className="banner-kicker">{s.kicker}</span>
          <h2 className="banner-title">{s.title}</h2>
          <p className="banner-sub">{s.sub}</p>
          <Link href={s.href} className="btn banner-cta">{s.cta}</Link>
          <Link href="/games" className="btn btn-secondary banner-cta2">All Games</Link>
        </div>
        <div className="banner-dots">
          {SLIDES.map((_, d) => (
            <button key={d} type="button" aria-label={`Banner ${d + 1}`} className={d === i ? "banner-dot active" : "banner-dot"} onClick={() => setI(d)} />
          ))}
        </div>
      </div>
      <div className="ticker" aria-hidden="true"><div className="ticker-track"><span>{TICKER}</span><span>{TICKER}</span></div></div>
    </div>
  );
}
