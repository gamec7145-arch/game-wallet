// RN777 scene artwork — pure-vector SVG scenes in /public/art/.
// Renders a scene by game name. No photos, no raster images.
export const SCENES = {
  fly: "fly.svg",
  spin: "spin.svg",
  dice: "dice.svg",
  mines: "mines.svg",
  wheel: "wheel.svg",
  coin: "coin.svg",
  color: "color.svg",
  number: "number.svg",
  hilo: "hilo.svg",
  rps: "rps.svg",
  ludo: "ludo.svg",
  carrom: "carrom.svg",
  "banner-fly": "banner-fly.svg",
  "banner-spin": "banner-spin.svg",
  "banner-table": "banner-table.svg",
  "gold-foil": "gold-foil.svg",
  "casino-felt": "casino-felt.svg",
  "deco-border": "deco-border.svg",
  "win-fly": "win-fly.svg",
  "win-spin": "win-spin.svg",
  "win-dice": "win-dice.svg",
  "win-mines": "win-mines.svg",
  "win-wheel": "win-wheel.svg",
  "win-coin": "win-coin.svg",
  "win-color": "win-color.svg",
  "win-number": "win-number.svg",
  "win-hilo": "win-hilo.svg",
  "win-rps": "win-rps.svg",
  "win-ludo": "win-ludo.svg",
  "win-carrom": "win-carrom.svg",
  "casino-hall": "casino-hall.svg",
};

export function GameScene({ game, className, alt }) {
  const file = SCENES[game];
  if (!file) return null;
  return (
    <img
      src={`/art/${file}`}
      alt={alt || `RN777 ${game}`}
      className={className}
      loading="lazy"
      draggable={false}
    />
  );
}

export default GameScene;
