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
  return (
    <div className="game-art" style={bg}><div className="art-big">{glyph}</div></div>
  );
}
