"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import GoldDust from "./GoldDust";

// Cinematic banner — live gold-dust canvas, a propeller plane flying across,
// rich SVG scene backgrounds (with gradient fallback), shine sweep + ticker.
// Same 3 slides and CTAs as before; only the visuals are upgraded.
const SLIDES = [
  {
    kicker: "RN777 • AVIATOR",
    title: "FLY — Cash out before it crashes",
    sub: "Multiplier climbs to 100x. One tap to cash out.",
    cta: "Play Fly", href: "/games/fly", cls: "banner-slide-fly",
    bg: "/art/banner-fly.svg",
  },
  {
    kicker: "RN777 • SLOTS",
    title: "SPIN — Jackpot up to 10x",
    sub: "3 matching symbols on the middle line wins the jackpot.",
    cta: "Play Spin", href: "/games/spin", cls: "banner-slide-spin",
    bg: "/art/banner-spin.svg",
  },
  {
    kicker: "RN777 • 2-PLAYER",
    title: "LUDO & CARROM — Winner takes the pot",
    sub: "Both players stake. Winner takes 2x the stake.",
    cta: "Play Ludo", href: "/games/ludo", cls: "banner-slide-ludo",
    bg: "/art/banner-table.svg",
  },
];

const TICKER = "SPIN 10x  •  FLY 100x  •  DICE 6x  •  MINES 24x  •  WHEEL 10x  •  COLOR 9x  •  NUMBER 8x  •  HI-LO 5x  •  LUDO 2x POT  •  CARROM 2x POT  •  ";

// The red propeller plane from the Fly stage, flying across the banner.
function BannerPlane() {
  return (
    <div className="banner-plane" aria-hidden="true">
      <svg viewBox="0 0 80 40" width="72" height="36">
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
    </div>
  );
}

export default function Banner() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 7000);
    return () => clearInterval(t);
  }, []);
  const s = SLIDES[i];
  return (
    <div className="banner-wrap">
      <div
        key={i}
        className={`banner-slide banner-cinematic ${s.cls}`}
        style={{ backgroundImage: `url(${s.bg})`, backgroundSize: "cover", backgroundPosition: "center" }}
      >
        <GoldDust count={110} className="banner-dust" />
        <BannerPlane />
        <div className="banner-vignette" />
        <div className="banner-coins"><span>৳</span><span>৳</span><span>৳</span><span>৳</span><span>৳</span></div>
        <div className="banner-shine" />
        <div className="banner-content">
          <span className="banner-kicker">{s.kicker}</span>
          <h2 className="banner-title font-display">{s.title}</h2>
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
