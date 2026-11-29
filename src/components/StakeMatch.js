"use client";
import { CURRENCY } from "../config";

// Shared stake setup for 2-player games (Ludo, Carrom):
// pick a stake, pick an opponent, start the match.
// Vs Computer = real stake: you stake S, the computer stakes S,
// winner takes the whole pot (2 x S).
// Pass & Play = fun mode on one phone, no stake.
export default function StakeMatch({ stake, setStake, mode, setMode, onStart, disabled }) {
  return (
    <div className="card">
      <h2>⚔️ 2-Player Match — Winner Takes The Pot</h2>
      <p className="muted">
        Both sides stake the same amount. Whoever wins takes the whole pot ({CURRENCY}2x stake).
        Vs Computer is a real-money match from your balance. Pass &amp; Play is fun mode on one phone, no stake.
      </p>
      <label>Stake amount ({CURRENCY})</label>
      <input type="number" min="10" value={stake} disabled={disabled} onChange={(e) => setStake(e.target.value)} />
      <div>
        {[10, 50, 100, 250, 500].map((q) => (
          <button key={q} type="button" className="chip" disabled={disabled} onClick={() => setStake(String(q))}>{CURRENCY}{q}</button>
        ))}
      </div>
      <label>Opponent</label>
      <div>
        <button type="button" className="chip" style={mode === "bot" ? { borderColor: "#4ade80" } : {}} onClick={() => setMode("bot")}>🤖 Vs Computer (real stake)</button>
        <button type="button" className="chip" style={mode === "friend" ? { borderColor: "#4ade80" } : {}} onClick={() => setMode("friend")}>👥 Pass &amp; Play (fun, no stake)</button>
      </div>
      <button type="button" className="btn" onClick={onStart} disabled={disabled}>
        {mode === "bot" ? `Start Match — Stake ${CURRENCY}${stake} (Pot ${CURRENCY}${Number(stake) * 2})` : "Start Fun Match"}
      </button>
    </div>
  );
}
