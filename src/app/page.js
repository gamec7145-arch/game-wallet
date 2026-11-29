import Link from "next/link";
import { APP_NAME, CURRENCY, MIN_WITHDRAW, DEMO_USER, DEMO_ADMIN } from "../config";
import { GAMES } from "../lib/games";

export default function Home() {
  return (
    <div>
      <div className="card">
        <h1>🎮 {APP_NAME}</h1>
        <p>
          Sign up, add money with bKash / Nagad / Rocket, play games with your
          balance, and withdraw your winnings. Minimum withdraw is{" "}
          {CURRENCY}
          {MIN_WITHDRAW}.
        </p>
        <Link href="/auth" className="btn">Sign Up / Sign In</Link>
        <Link href="/games" className="btn btn-secondary">Play Games</Link>
        <Link href="/account" className="btn btn-secondary">My Account</Link>
      </div>

      <div className="card">
        <h2>How it works</h2>
        <ol>
          <li>Sign Up / Sign In</li>
          <li>
            Add Money — send money to the admin number, enter amount + TrxID,
            submit. Admin checks and adds it to your account.
          </li>
          <li>Choose a game, choose your amount, play. Winnings go back to your balance.</li>
          <li>
            Withdraw — minimum {CURRENCY}
            {MIN_WITHDRAW}. Pick bKash / Nagad / Rocket, enter your number,
            submit. Admin sends the money manually.
          </li>
        </ol>
      </div>

      <h2>Games ({GAMES.length})</h2>
      <div className="grid">
        {GAMES.map((g) => (
          <Link key={g.slug} href={`/games/${g.slug}`} className="game-card">
            <div className="icon">{g.icon}</div>
            <div><strong>{g.name}</strong></div>
            <div className="muted">{g.tagline}</div>
          </Link>
        ))}
      </div>

      <div className="card">
        <h2>Demo Mode — try it now, no setup</h2>
        <p className="muted">
          Supabase is not configured yet, so the app runs in Demo Mode
          (data saved in your browser only).
        </p>
        <p>
          Player login: <strong>{DEMO_USER.email}</strong> /{" "}
          <strong>{DEMO_USER.password}</strong>
          <br />
          Admin login: <strong>{DEMO_ADMIN.email}</strong> /{" "}
          <strong>{DEMO_ADMIN.password}</strong>
        </p>
        <Link href="/admin" className="btn btn-gold">Open Admin Panel</Link>
      </div>
    </div>
  );
}
