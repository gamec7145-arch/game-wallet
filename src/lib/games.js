// Central list of all games — the home page and games index both read this.
// Each game carries the detail other gaming sites show on a card:
// a short description, how to win, max multiplier, min bet and a badge.
export const GAMES = [
  {
    slug: "spin", name: "Spin", icon: "🎰", tagline: "3 matching symbols = 10x",
    desc: "Spin the slots and match 3 symbols to hit the jackpot.",
    how: "Bet, press Spin, match 3 symbols to win.",
    maxWin: "10x", minBet: 10, players: "12.4k playing", badge: "HOT", color: "#f59e0b",
  },
  {
    slug: "fly", name: "Fly", icon: "🚀", tagline: "Cash out before it crashes",
    desc: "The multiplier flies up — cash out before it crashes.",
    how: "Bet, watch the multiplier rise, cash out in time.",
    maxWin: "100x", minBet: 10, players: "9.8k playing", badge: "HOT", color: "#8b5cf6",
  },
  {
    slug: "dice", name: "Dice", icon: "🎲", tagline: "High / Low / Seven",
    desc: "Roll the dice and call High, Low or exactly Seven.",
    how: "Pick High, Low or Seven, then roll the dice.",
    maxWin: "6x", minBet: 10, players: "7.2k playing", badge: "POPULAR", color: "#ef4444",
  },
  {
    slug: "mines", name: "Mines", icon: "💣", tagline: "Avoid the mines, cash out",
    desc: "Open safe tiles and grow your win — one mine ends it.",
    how: "Tap tiles to reveal safe spots, cash out anytime.",
    maxWin: "24x", minBet: 10, players: "8.6k playing", badge: "NEW", color: "#10b981",
  },
  {
    slug: "wheel", name: "Lucky Wheel", icon: "🎡", tagline: "Spin the wheel, up to 10x",
    desc: "Spin the big wheel and land on a multiplier up to 10x.",
    how: "Bet, spin the wheel, win the landed multiplier.",
    maxWin: "10x", minBet: 10, players: "6.1k playing", badge: "", color: "#eab308",
  },
  {
    slug: "coin", name: "Coin Flip", icon: "🪙", tagline: "Heads or Tails, 2x",
    desc: "The classic 50/50 — call Heads or Tails and double up.",
    how: "Pick Heads or Tails, flip the coin.",
    maxWin: "2x", minBet: 10, players: "5.4k playing", badge: "", color: "#f97316",
  },
  {
    slug: "color", name: "Color Prediction", icon: "🔴", tagline: "Red / Green / Violet",
    desc: "Predict the next color — Red, Green or rare Violet.",
    how: "Pick a color, wait for the result.",
    maxWin: "9x", minBet: 10, players: "11.3k playing", badge: "HOT", color: "#ec4899",
  },
  {
    slug: "number", name: "Number Guess", icon: "🔢", tagline: "Guess 1–10, win 8x",
    desc: "Guess the secret number from 1 to 10 and win 8x.",
    how: "Pick a number 1–10, see if it matches.",
    maxWin: "8x", minBet: 10, players: "4.7k playing", badge: "", color: "#06b6d4",
  },
  {
    slug: "hilo", name: "Hi-Lo Card", icon: "🃏", tagline: "Next card higher or lower?",
    desc: "Call the next card higher or lower and keep the streak going.",
    how: "Guess if the next card is higher or lower.",
    maxWin: "5x", minBet: 10, players: "3.9k playing", badge: "NEW", color: "#6366f1",
  },
  {
    slug: "rps", name: "Rock Paper Scissors", icon: "✊", tagline: "Beat the computer, 2x",
    desc: "Rock beats Scissors, Scissors beats Paper, Paper beats Rock.",
    how: "Pick Rock, Paper or Scissors and beat the computer.",
    maxWin: "2x", minBet: 10, players: "6.8k playing", badge: "", color: "#14b8a6",
  },
  {
    slug: "ludo", name: "Ludo", icon: "🏁", tagline: "2-player — winner takes the pot",
    desc: "Race your tokens home. Capture rivals, roll a 6 for an extra turn.",
    how: "Stake, roll the dice, move your tokens home first.",
    maxWin: "2x pot", minBet: 10, players: "15.2k playing", badge: "NEW", color: "#dc2626",
  },
  {
    slug: "carrom", name: "Carrom", icon: "🎯", tagline: "2-player — winner takes the pot",
    desc: "Flick the striker, pocket your coins, beat your rival.",
    how: "Aim, set power, flick the striker into the pockets.",
    maxWin: "2x pot", minBet: 10, players: "9.3k playing", badge: "NEW", color: "#92400e",
  },
];
