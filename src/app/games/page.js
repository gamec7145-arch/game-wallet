import { GAMES } from "../../lib/games";
import GameCard from "../../components/GameCard";

export default function GamesPage() {
  return (
    <div>
      <div className="card">
        <h1>🎮 All Games ({GAMES.length})</h1>
        <p className="muted">
          Choose a game, choose your amount, play. The bet is deducted from
          your balance when you play, and winnings are added back to your
          balance. All results are saved in your game history.
        </p>
      </div>
      <div className="grid grid-games">
        {GAMES.map((g, i) => (
          <GameCard key={g.slug} g={g} index={i} />
        ))}
      </div>
    </div>
  );
}
