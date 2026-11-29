import Link from "next/link";
import { APP_NAME, CURRENCY, MIN_WITHDRAW, DEMO_USER, DEMO_ADMIN } from "../config";
import { GAMES } from "../lib/games";
import GameCard from "../components/GameCard";
import Banner from "../components/Banner";

export default function Home() {
  return (
    <div>
      <Banner />

      <div className="hero card rn-hero">
        <div className="hero-badge">12 Games · Instant Withdraw</div>
        <h1>{APP_NAME} <span className="gold-text">— Play. Win. Withdraw.</span></h1>
        <p>
          Sign up, add money with bKash / Nagad / Rocket, play games with your
          balance, and withdraw your winnings. Minimum withdraw is{" "}
          {CURRENCY}
          {MIN_WITHDRAW}.
        </p>
        <div className="hero-actions">
          <Link href="/auth" className="btn btn-glow">Sign Up / Sign In</Link>
          <Link href="/games" className="btn btn-secondary">Play Games</Link>
          <Link href="/account" className="btn btn-secondary">My Account</Link>
        </div>
        <div className="hero-stats">
          <span><strong>12</strong> Games</span>
          <span><strong>৳{MIN_WITHDRAW}</strong> Min Withdraw</span>
          <span><strong>24/7</strong> Admin Support</span>
        </div>
      </div>

      <div className="card">
        <h2>How it works</h2>
        <ol className="steps">
          <li><strong>Sign Up / Sign In</strong><span className="muted"> — create your account in seconds</span></li>
          <li>
            <strong>Add Money</strong><span className="muted"> — send money to the admin number, enter amount + TrxID, submit. Admin checks and adds it to your account.</span>
          </li>
          <li><strong>Choose a game, choose your amount, play</strong><span className="muted"> — winnings go back to your balance.</span></li>
          <li>
            <strong>Withdraw</strong><span className="muted"> — minimum {CURRENCY}{MIN_WITHDRAW}. Pick bKash / Nagad / Rocket, enter your number, submit. Admin sends the money manually.</span>
          </li>
        </ol>
      </div>

      <div className="section-head">
        <h2>Popular Games ({GAMES.length})</h2>
        <Link href="/games" className="muted">View all </Link>
      </div>
      <div className="grid grid-games">
        {GAMES.map((g, i) => (
          <GameCard key={g.slug} g={g} index={i} />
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
