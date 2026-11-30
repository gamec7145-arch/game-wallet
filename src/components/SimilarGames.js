import Link from "next/link";
import { GAMES, categoryOf } from "../lib/games";
import GameCard from "./GameCard";

// Similar games — 4 games from the same category, shown under every game
// page so a player keeps playing instead of leaving.
export default function SimilarGames({ game }) {
  const cat = categoryOf(game.slug);
  const similar = GAMES.filter((g) => g.slug !== game.slug && categoryOf(g.slug) === cat).slice(0, 4);
  const fill = GAMES.filter((g) => g.slug !== game.slug && categoryOf(g.slug) !== cat);
  const list = [...similar, ...fill].slice(0, 4);
  if (list.length === 0) return null;
  return (
    <div>
      <div className="section-head">
        <h2>Similar Games</h2>
        <Link href="/games" className="muted">
          View all →
        </Link>
      </div>
      <div className="grid grid-games">
        {list.map((g, i) => (
          <GameCard key={g.slug} g={g} index={i} />
        ))}
      </div>
    </div>
  );
}
