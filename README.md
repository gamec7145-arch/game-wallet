# Game Wallet — Gaming Wallet App (Prototype)

Sign Up / Sign In → Account (Add Money / Withdraw Money) → 10 games →
Withdraw winnings. Admin panel approves deposits/withdrawals and can
manually top up any user.

**Tech:** Next.js 14 (App Router) + React, Supabase-ready, deploys on Vercel.
Works in all modern browsers, mobile + desktop responsive.

## Demo Mode (no setup — try it now)

If Supabase env vars are **not** set, the app runs in Demo Mode:
accounts, balances, requests and game history are saved in the browser
(localStorage). Nothing leaves your computer.

| Login | Email | Password |
|---|---|---|
| Player | `demo@demo.com` | `demo123` |
| Admin | `admin@demo.com` | `admin123` |

New sign-ups start with balance ৳0 — no signup bonus. Add Money first to play
(change it in `src/config.js` — `DEMO_STARTING_BALANCE`).

## The 10 games

All use the same flow: choose amount → bet is deducted → play →
result → winnings are added back to the balance → logged in game history.

| Game | How it pays |
|---|---|
| 🎰 Spin | 3 same symbols = 10x, 2 same = 2x |
| 🚀 Fly | Multiplier rises 1.00x → crash (random 1.1x–5x). Cash out in time |
| 🎲 Dice | High (8–12) / Low (2–6) = 2x, exact Seven = 4x |
| 💣 Mines | 5 mines in 25 tiles, each safe tile +0.5x, cash out any time |
| 🎡 Lucky Wheel | Land on 0x / 0.5x / 1x / 2x / 5x / 10x |
| 🪙 Coin Flip | Heads or Tails, correct = 2x |
| 🔴 Color Prediction | Red / Green = 2x, rare Violet (10%) = 9x |
| 🔢 Number Guess | Pick 1–10, exact match = 8x |
| 🃏 Hi-Lo Card | Next card higher/lower = 2x, tie refunds bet |
| ✊ Rock Paper Scissors | Beat computer = 2x, draw refunds bet |

Minimum bet per game: ৳10. Minimum Add Money: ৳50. Minimum Withdraw: **৳250**.

## Change your payment numbers (important)

**Only one file to edit: `src/config.js`**

```js
export const ADMIN_PAYMENT_NUMBERS = {
  bkash: "01616567996",    // ← real bKash number (set 2026-11-30)
  nagad: "01900-000000",   // ← your real Nagad number
  rocket: "01900-000000",  // ← your real Rocket number
};
export const PAYMENT_NUMBERS_ARE_REAL = false; // set to true when ALL are real
export const MIN_WITHDRAW = 250; // change the withdraw limit here
export const MIN_ADD = 50;
```

bKash now shows the real number **01616567996** with an "OFFICIAL NUMBER"
badge. Nagad / Rocket are still the demo number **01900-000000** and the
UI shows a "DEMO NUMBER" badge next to them.

## Run locally

```bash
cd gaming-wallet-app
npm install
npm run dev        # open http://localhost:3000
# production check:
npm run build
npm start
```

## Push to GitHub

```bash
cd gaming-wallet-app
git init
git add .
git commit -m "Game Wallet prototype"
git branch -M main
git remote add origin https://github.com/<your-username>/game-wallet.git
git push -u origin main
```

## Deploy on Vercel

1. Go to https://vercel.com → **Add New → Project** → **Import** your
   `game-wallet` GitHub repo.
2. Framework is auto-detected as **Next.js**. Leave build settings as-is
   (`npm run build`).
3. If you use Supabase, add env vars in Vercel → Project → Settings →
   Environment Variables (see below), then **Deploy**.
4. Every `git push` to `main` redeploys automatically.

## Connect Supabase (go live with a real database)

1. Create a project at https://supabase.com/dashboard.
2. **SQL Editor → New query** → paste `supabase/schema.sql` → **Run**.
   This creates `profiles`, `deposits`, `withdrawals`, `game_history`
   with Row Level Security starter policies (see the notes in the file —
   before going live, move balance changes into a Postgres/Edge Function
   so a client can never credit its own balance).
3. **Project Settings → API** → copy the Project URL and `anon` key.
4. Create `.env.local` (copy `.env.example`):
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
   Add the same two variables in Vercel env vars for production.
5. Restart `npm run dev`. Sign Up / Sign In now uses Supabase Auth,
   and deposits/withdrawals are also written to the Supabase tables.
   (Demo Mode localStorage wallet still mirrors the balance in this
   prototype.)

## Admin flow

1. Sign in at `/admin` as `admin@demo.com` / `admin123`.
2. **Pending Add Money Requests** — check the TrxID, then **Approve**
   (amount is added to the user's balance) or **Reject**.
3. **Pending Withdraw Requests** — **Approve** after you send the money
   manually to the user's bKash/Nagad/Rocket number, or **Reject**
   (amount is refunded to the user's balance).
4. **Search User (manual Add)** — the main flow: search by email/phone →
   **click the user** in the results to open their account → click the big
   **Add** button → type the amount in the box → click **Add** again.
   The amount is added to that user's balance immediately and the new
   balance shows on the spot. This is separate from approving deposits.

## Project structure

```
src/
  config.js            ← payment numbers, limits, game payouts (EDIT THIS)
  lib/supabase.js      ← Supabase client (null in Demo Mode)
  lib/store.js         ← Demo Mode data store (localStorage)
  lib/games.js         ← list of the 10 games
  components/Navbar.js, BetBox.js, useGame.js
  app/
    page.js            ← home / how it works
    auth/page.js       ← Sign Up / Sign In
    account/page.js    ← balance + transaction + game history
    add-money/page.js  ← bKash/Nagad/Rocket + TrxID
    withdraw/page.js   ← min 250, method + number
    games/page.js      ← game list
    games/<spin|fly|dice|mines|wheel|coin|color|number|hilo|rps>/page.js
    admin/page.js      ← admin panel
supabase/schema.sql    ← tables + RLS starter policies
```

## Notes / limits of this prototype

- Demo Mode stores passwords in plain text in the browser — test only.
  Supabase Auth replaces this in live mode.
- Real-money gaming has legal and payment-provider rules that vary by
  country. Check local rules and the bKash/Nagad/Rocket terms before
  taking real payments.
