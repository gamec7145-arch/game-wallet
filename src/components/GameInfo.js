import { CURRENCY } from "../config";
import { GAME_CATEGORIES, categoryOf } from "../lib/games";

// Info strip shown under every game page: the facts a player checks before
// playing. RTP is the site's display rate (97%); Min bet and Max win come
// from the game's own registry entry; Players is the card's display count.
const RTP_BY_CAT = {
  crash: "97%",
  slots: "96%",
  cards: "98%",
  board: "97%",
  numbers: "97%",
  arcade: "97%",
};

export default function GameInfo({ game }) {
  const cat = categoryOf(game.slug);
  const label = GAME_CATEGORIES[cat]?.label || "Arcade";
  return (
    <div className="card game-info">
      <div className="game-info-stat">
        <span className="muted">RTP</span>
        <strong>{RTP_BY_CAT[cat] || "97%"}</strong>
      </div>
      <div className="game-info-stat">
        <span className="muted">Min Bet</span>
        <strong>
          {CURRENCY}
          {game.minBet || 10}
        </strong>
      </div>
      <div className="game-info-stat">
        <span className="muted">Max Win</span>
        <strong className="gold-text">{game.maxWin}</strong>
      </div>
      <div className="game-info-stat">
        <span className="muted">Category</span>
        <strong>{label}</strong>
      </div>
      <div className="game-info-stat">
        <span className="muted">Playing</span>
        <strong>{game.players}</strong>
      </div>
    </div>
  );
}
