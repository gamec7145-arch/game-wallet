import Link from "next/link";
import { GAMES } from "../../lib/games";

export default function GamesPage() {
  return (
    <div>
      <div className="card">
        <h1>Games</h1>
        <p className="muted">
          Choose a game, choose your amount, play. The bet is deducted from
          your balance when you play, and winnings are added back to your
          balance. All results are saved in your game history.
        </p>
      </div>
      <div className="grid">
        {GAMES.map((g) => (
          <Link key={g.slug} href={`/games/${g.slug}`} className="game-card">
            <div className="icon">{g.icon}</div>
            <div><strong>{g.name}</strong></div>
            <div className="muted">{g.tagline}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
