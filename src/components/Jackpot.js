"use client";
import { useEffect, useState } from "react";
import { CURRENCY } from "../config";

// MEGA JACKPOT — a ticking progressive number (display only, like the
// "playing" counts). It grows a little every couple of seconds so the home
// page always feels alive.
const START = 1247350;

export default function Jackpot() {
  const [value, setValue] = useState(START);
  useEffect(() => {
    const t = setInterval(() => {
      setValue((v) => v + 1 + Math.floor(Math.random() * 14));
    }, 2000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="card jackpot-card">
      <div className="jackpot-label">MEGA JACKPOT</div>
      <div className="jackpot-num gold-text">
        {CURRENCY}
        {value.toLocaleString()}
      </div>
      <p className="muted jackpot-sub">
        The jackpot grows with every bet on RN777. Play any game to win it.
      </p>
    </div>
  );
}
