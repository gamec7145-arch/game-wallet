"use client";
import { usePathname } from "next/navigation";
import { GameScene } from "../../components/GameScene";

// Shared layout for all /games/* pages: a cinematic SVG scene header above
// the game itself, matched from the URL slug. The /games list page gets the
// casino-hall scene. Pure vector art — no photos, no videos.
const GAME_SLUGS = ["fly", "spin", "dice", "mines", "wheel", "coin", "color", "number", "hilo", "rps", "ludo", "carrom"];

export default function GamesLayout({ children }) {
  const path = usePathname();
  const slug = (path || "").split("/").filter(Boolean).pop();
  const game = GAME_SLUGS.includes(slug) ? slug : slug === "games" ? "casino-hall" : null;
  return (
    <div>
      {game && (
        <div className="game-scene">
          <GameScene game={game} />
        </div>
      )}
      {children}
    </div>
  );
}
