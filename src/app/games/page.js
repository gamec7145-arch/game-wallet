import { GAMES } from "../../lib/games";
import GameGrid from "../../components/GameGrid";

export default function GamesPage() {
  return (
    <div>
      <GameGrid
        games={GAMES}
        title={
          <div className="card">
            <h1>All Games ({GAMES.length})</h1>
            <p className="muted">
              Choose a game, choose your amount, play. The bet is deducted from
              your balance when you play, and winnings are added back to your
              balance. All results are saved in your game history.
            </p>
          </div>
        }
      />
    </div>
  );
}
