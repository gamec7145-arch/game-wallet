"use client";
import { useState } from "react";
import { GAME_CATEGORIES, categoryOf } from "../lib/games";
import GameCard from "./GameCard";

// Filterable game grid — category chips (All + Crash/Slots/Cards/Board/
// Numbers/Arcade) above the cards. Used on Home and on /games.
export default function GameGrid({ games, title }) {
  const [cat, setCat] = useState("all");
  const shown = cat === "all" ? games : games.filter((g) => categoryOf(g.slug) === cat);
  return (
    <div>
      {title}
      <div className="cat-chips">
        <button type="button" className={`cat-chip${cat === "all" ? " active" : ""}`} onClick={() => setCat("all")}>
          All ({games.length})
        </button>
        {Object.entries(GAME_CATEGORIES).map(([key, c]) => (
          <button
            key={key}
            type="button"
            className={`cat-chip${cat === key ? " active" : ""}`}
            onClick={() => setCat(key)}
          >
            {c.label} ({c.slugs.length})
          </button>
        ))}
      </div>
      <div className="grid grid-games">
        {shown.map((g, i) => (
          <GameCard key={g.slug} g={g} index={i} />
        ))}
      </div>
    </div>
  );
}
