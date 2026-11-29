"use client";
import { CURRENCY } from "../config";

// Shared bet controls used by every game page:
// bet amount input + quick chips + current balance display.
export default function BetBox({ bet, setBet, balance, disabled }) {
  const quick = [10, 50, 100, 250, 500];
  return (
    <div className="card">
      <div>
        Your Balance: <span className="balance">{CURRENCY}{balance ?? 0}</span>
      </div>
      <label>Choose your amount ({CURRENCY})</label>
      <input
        type="number"
        min="10"
        value={bet}
        disabled={disabled}
        onChange={(e) => setBet(e.target.value)}
        placeholder="Enter bet amount"
      />
      <div>
        {quick.map((q) => (
          <button
            key={q}
            type="button"
            className="chip"
            disabled={disabled}
            onClick={() => setBet(String(q))}
          >
            {CURRENCY}{q}
          </button>
        ))}
        <button
          type="button"
          className="chip"
          disabled={disabled}
          onClick={() => setBet(String(balance || 0))}
        >
          All In
        </button>
      </div>
    </div>
  );
}
