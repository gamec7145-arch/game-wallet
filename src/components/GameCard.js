import Link from "next/link";
import { CURRENCY } from "../config";
import GameArt from "./GameArt";

// Detailed game card, like real gambling sites: big cinematic visual
// area with CSS/SVG artwork (no emoji), badge, name, description,
// how-to, max win, min bet, players online, and a Play button.
export default function GameCard({ g, index = 0 }) {
  return (
    <Link href={`/games/${g.slug}`} className="game-card game-card-detailed fade-up" style={{ animationDelay: `${index * 0.05}s` }}>
      <div className="game-visual">
        {g.badge && <span className="game-badge">{g.badge}</span>}
        <GameArt art={g.art} glyph={g.glyph} color={g.color} color2={g.color2} />
        <span className="game-maxwin">Win up to {g.maxWin}</span>
      </div>
      <div className="game-body">
        <div className="game-name">{g.name}</div>
        <p className="game-desc">{g.desc}</p>
        <p className="muted game-how">{g.how}</p>
        <div className="game-meta">
          <span>Min bet {CURRENCY}{g.minBet}</span>
          <span>{g.players}</span>
        </div>
        <span className="btn btn-block game-play">Play Now</span>
      </div>
    </Link>
  );
}
