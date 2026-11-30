"use client";
import { usePathname } from "next/navigation";
import { GameScene } from "../../components/GameScene";
import { GAMES } from "../../lib/games";
import GameInfo from "../../components/GameInfo";
import SimilarGames from "../../components/SimilarGames";

// Shared layout for all /games/* pages: a cinematic SVG scene header above
// the game itself, matched from the URL slug. The /games list page gets the
// casino-hall scene. Pure vector art — no photos, no videos.
// Ludo, Wheel and Spin have NO scene header — the game itself (board / wheel /
// reels) is the page's main visual, big like the scene was. The 10 newer
// games (plinko … baccarat) also have no scene header, same reason.
// Under every game page: an info strip (RTP / Min Bet / Max Win / Category /
// Playing) and Similar Games, so a player keeps playing instead of leaving.
const GAME_SLUGS = ["fly", "spin", "dice", "mines", "wheel", "coin", "color", "number", "hilo", "rps", "ludo", "carrom", "plinko", "andar-bahar", "dragon-tiger", "limbo", "tower", "keno", "jhandi-munda", "roulette", "penalty", "baccarat"];
const NO_SCENE_GAMES = ["ludo", "wheel", "spin", "fly", "plinko", "andar-bahar", "dragon-tiger", "limbo", "tower", "keno", "jhandi-munda", "roulette", "penalty", "baccarat"];

export default function GamesLayout({ children }) {
  const path = usePathname();
  const slug = (path || "").split("/").filter(Boolean).pop();
  const game = GAME_SLUGS.includes(slug) ? slug : slug === "games" ? "casino-hall" : null;
  const showScene = game && !NO_SCENE_GAMES.includes(game);
  const gameObj = game && game !== "casino-hall" ? GAMES.find((g) => g.slug === game) : null;
  return (
    <div>
      {showScene && (
        <div className="game-scene">
          <GameScene game={game} />
        </div>
      )}
      {children}
      {gameObj && (
        <>
          <GameInfo game={gameObj} />
          <SimilarGames game={gameObj} />
        </>
      )}
    </div>
  );
}
