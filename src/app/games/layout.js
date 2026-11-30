"use client";
import { usePathname } from "next/navigation";
import { GameScene, SCENES } from "../../components/GameScene";
import GoldDust from "../../components/GoldDust";

// Shared layout for all /games/* pages.
// Ludo, Wheel and Spin use their scene as the FULL-PAGE background (like the
// home banner: the scene is the BG and the game plays on top of it) — so no
// separate scene banner is needed at the top of those pages. The other games
// keep the scene header image. Pure vector art — no photos, no videos.
const GAME_SLUGS = ["fly", "spin", "dice", "mines", "wheel", "coin", "color", "number", "hilo", "rps", "ludo", "carrom"];
const BG_GAMES = ["ludo", "wheel", "spin"];

export default function GamesLayout({ children }) {
  const path = usePathname();
  const slug = (path || "").split("/").filter(Boolean).pop();
  const game = GAME_SLUGS.includes(slug) ? slug : slug === "games" ? "casino-hall" : null;
  const useBg = game && BG_GAMES.includes(game);
  return (
    <div>
      {useBg ? (
        <div className="game-page-bg" style={{ backgroundImage: `url(/art/${SCENES[game]})` }} aria-hidden="true">
          <div className="game-page-bg-veil" />
          <GoldDust count={50} opacity={0.4} className="game-page-bg-dust" />
        </div>
      ) : game ? (
        <div className="game-scene">
          <GameScene game={game} />
        </div>
      ) : null}
      {children}
    </div>
  );
}
