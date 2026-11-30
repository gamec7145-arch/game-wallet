import Link from "next/link";
import { APP_NAME, CURRENCY, MIN_WITHDRAW } from "../config";
import { GAMES } from "../lib/games";
import GameCard from "../components/GameCard";
import Banner from "../components/Banner";
import WinShowcase from "../components/WinShowcase";
import AppInstall from "../components/AppInstall";
import GameGrid from "../components/GameGrid";
import Jackpot from "../components/Jackpot";
import { LiveWinsTicker, LiveWinsFeed } from "../components/LiveWins";

// Home page order: Banner, Live Wins ticker, Hero, Jackpot, Games
// (filterable), Win Showcase, Live Wins feed, App Install, How it works.
// No Demo Mode card and no Admin Panel link on the home page — the Admin
// Panel is reachable only from the hamburger menu (Navbar drawer).
export default function Home() {
  return (
    <div>
      <Banner />

      <LiveWinsTicker />

      <div className="hero card rn-hero">
        <div className="hero-badge">22 Games · Instant Withdraw</div>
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
          <span><strong>22</strong> Games</span>
          <span><strong>৳{MIN_WITHDRAW}</strong> Min Withdraw</span>
          <span><strong>24/7</strong> Admin Support</span>
        </div>
      </div>

      <Jackpot />

      <GameGrid
        games={GAMES}
        title={
          <div className="section-head">
            <h2>Popular Games ({GAMES.length})</h2>
            <Link href="/games" className="muted">View all →</Link>
          </div>
        }
      />

      <WinShowcase />

      <LiveWinsFeed />

      <AppInstall />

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
    </div>
  );
}
