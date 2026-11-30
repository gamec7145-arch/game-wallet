"use client";
import { usePathname } from "next/navigation";
import { GameScene } from "../../components/GameScene";

// Shared layout for all /games/* pages: a cinematic SVG scene header above
// the game itself, matched from the URL slug. The /games list page gets the
// casino-hall scene. Pure vector art — no photos, no videos.
// Ludo, Wheel and Spin have NO scene header — the game itself (board / wheel /
// reels) is the page's main visual, big like the scene was.
const GAME_SLUGS = ["fly", "spin", "dice", "mines", "wheel", "coin", "color", "number", "hilo", "rps", "ludo", "carrom", "plinko", "andar-bahar", "dragon-tiger", "limbo", "tower", "keno", "jhandi-munda", "roulette", "penalty", "baccarat"];
const NO_SCENE_GAMES = ["ludo", "wheel", "spin", "plinko", "andar-bahar", "dragon-tiger", "limbo", "tower", "keno", "jhandi-munda", "roulette", "penalty", "baccarat"];

export default function GamesLayout({ children }) {
  const path = usePathname();
  const slug = (path || "").split("/").filter(Boolean).pop();
  const game = GAME_SLUGS.includes(slug) ? slug : slug === "games" ? "casino-hall" : null;
  const showScene = game && !NO_SCENE_GAMES.includes(game);
  return (
    <div>
      {showScene && (
        <div className="game-scene">
          <GameScene game={game} />
        </div>
      )}
      {children}
    </div>
  );
}
