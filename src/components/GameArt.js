// Game artwork for cards — pure CSS + SVG, no emoji anywhere.
// Each game gets its own little cinematic scene.
export default function GameArt({ art, glyph, color, color2 }) {
  const bg = { background: `linear-gradient(135deg, ${color}, ${color2} 75%)` };
  if (art === "spin") return (
    <div className="game-art" style={bg}>
      <div className="art-reels"><span>7</span><span className="art-star">BAR</span><span>◆</span></div>
      <div className="art-glow" />
    </div>
  );
  if (art === "fly") return (
    <div className="game-art art-fly" style={bg}>
      <svg className="art-plane" viewBox="0 0 64 32" width="72" height="36" aria-hidden="true">
        <path d="M2 18 L62 2 L44 30 L34 20 Z" fill="#fff" />
        <path d="M34 20 L44 30 L38 16 Z" fill="#fecdd3" />
      </svg>
      <div className="art-curve" />
      <div className="art-mult">100x</div>
    </div>
  );
  if (art === "dice") return (
    <div className="game-art" style={bg}>
      <div className="art-dice-row"><span className="art-die">5</span><span className="art-die art-die-2">2</span></div>
    </div>
  );
  if (art === "mines") return (
    <div className="game-art" style={bg}>
      <div className="art-mines">
        {["◆","·","·","◆","·","·","·","◆","·"].map((s, i) => (
          <span key={i} className={s === "◆" ? "art-gem" : "art-tile"}>{s === "◆" ? "◆" : ""}</span>
        ))}
      </div>
    </div>
  );
  if (art === "wheel") return (
    <div className="game-art" style={bg}>
      <div className="art-wheel"><span>10x</span></div>
    </div>
  );
  if (art === "coin") return (
    <div className="game-art" style={bg}>
      <div className="art-coin">৳</div>
    </div>
  );
  if (art === "color") return (
    <div className="game-art" style={bg}>
      <div className="art-dots"><span style={{ background: "#ef4444" }} /><span style={{ background: "#22c55e" }} /><span style={{ background: "#a855f7" }} /></div>
    </div>
  );
  if (art === "number") return (
    <div className="game-art" style={bg}>
      <div className="art-big">{glyph}</div>
      <div className="art-sub">1 — 10</div>
    </div>
  );
  if (art === "hilo") return (
    <div className="game-art" style={bg}>
      <div className="art-cards"><span className="art-card">A</span><span className="art-card art-card-2">K</span></div>
    </div>
  );
  if (art === "rps") return (
    <div className="game-art" style={bg}>
      <div className="art-rps"><span>R</span><span>P</span><span>S</span></div>
    </div>
  );
  if (art === "ludo") return (
    <div className="game-art" style={bg}>
      <div className="art-ludo"><span style={{ background: "#dc2626" }} /><span style={{ background: "#2563eb" }} /><span style={{ background: "#16a34a" }} /><span style={{ background: "#eab308" }} /></div>
    </div>
  );
  if (art === "carrom") return (
    <div className="game-art" style={bg}>
      <div className="art-carrom"><span className="art-pocket" /><span className="art-coin-sm" /><span className="art-coin-sm art-coin-sm2" /></div>
    </div>
  );
  if (art === "plinko") return (
    <div className="game-art" style={bg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, position: "relative", zIndex: 2 }}>
        <span style={{ color: "#fff", fontSize: 14, letterSpacing: 8 }}>●</span>
        <span style={{ color: "#fff", fontSize: 14, letterSpacing: 8, opacity: .8 }}>● ●</span>
        <span style={{ color: "#fff", fontSize: 14, letterSpacing: 8, opacity: .6 }}>● ● ●</span>
      </div>
      <div className="art-mult">10x</div>
    </div>
  );
  if (art === "andar-bahar") return (
    <div className="game-art" style={bg}>
      <div className="art-cards"><span className="art-card">A</span><span className="art-card art-card-2">B</span></div>
    </div>
  );
  if (art === "dragon-tiger") return (
    <div className="game-art" style={bg}>
      <div className="art-cards"><span className="art-card">D</span><span className="art-card art-card-2">T</span></div>
    </div>
  );
  if (art === "limbo") return (
    <div className="game-art" style={bg}>
      <div style={{ fontSize: 44, fontWeight: 900, color: "#fff", textShadow: "0 6px 22px rgba(0,0,0,.6)", position: "relative", zIndex: 2 }}>{glyph}</div>
      <div className="art-sub">1.5x — 10x</div>
    </div>
  );
  if (art === "tower") return (
    <div className="game-art" style={bg}>
      <div className="art-mines">
        {["·", "·", "·", "◆", "·", "·", "·", "·", "·"].map((s, i) => (
          <span key={i} className={s === "◆" ? "art-gem" : "art-tile"}>{s === "◆" ? "◆" : ""}</span>
        ))}
      </div>
    </div>
  );
  if (art === "keno") return (
    <div className="game-art" style={bg}>
      <div className="art-big">{glyph}</div>
      <div className="art-sub">1 — 20</div>
    </div>
  );
  if (art === "jhandi-munda") return (
    <div className="game-art" style={bg}>
      <div style={{ display: "flex", gap: 6, position: "relative", zIndex: 2 }}>
        {["♛", "⚓", "♥", "◆", "♣", "♠"].map((s, i) => (
          <span key={i} style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(0,0,0,.45)", border: "2px solid rgba(255,255,255,.4)", color: "#fff", fontSize: 17, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{s}</span>
        ))}
      </div>
    </div>
  );
  if (art === "roulette") return (
    <div className="game-art" style={bg}>
      <div className="art-wheel"><span>0</span></div>
    </div>
  );
  if (art === "penalty") return (
    <div className="game-art" style={bg}>
      <div style={{ width: 150, height: 64, border: "3px solid #fff", borderBottom: "none", borderRadius: "8px 8px 0 0", position: "relative", zIndex: 2, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <span style={{ width: 30, height: 30, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #fef3c7, #f5c518 55%, #b45309)", color: "#451a03", fontSize: 11, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 4 }}>GK</span>
        <span style={{ color: "#fff", fontSize: 22, fontWeight: 900, position: "absolute", right: 12, bottom: 2 }}>●</span>
      </div>
      <div style={{ width: 170, height: 8, background: "#16a34a", borderRadius: 4, position: "relative", zIndex: 2 }} />
    </div>
  );
  if (art === "baccarat") return (
    <div className="game-art" style={bg}>
      <div className="art-cards"><span className="art-card">P</span><span className="art-card art-card-2">B</span></div>
    </div>
  );
  return (
    <div className="game-art" style={bg}><div className="art-big">{glyph}</div></div>
  );
}
