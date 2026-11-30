// Demo Mode data store (localStorage).
// Used when Supabase env vars are NOT set. Mirrors the Supabase tables
// in supabase/schema.sql so the UI works identically in both modes.
// NOTE: Demo Mode is for testing only — passwords are stored in plain
// text in the browser. In Supabase mode, auth is handled by Supabase Auth.
import { DEMO_STARTING_BALANCE, DEMO_ADMIN, DEMO_USER, MIN_WITHDRAW, DANGER_ZONE_GAP, DANGER_ZONE_NEAR_GAP } from "../config";

const KEYS = {
  users: "gw_users",
  session: "gw_session",
  deposits: "gw_deposits",
  withdrawals: "gw_withdrawals",
  games: "gw_games",
};

function read(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function uid() {
  return "id_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function seedDemoData() {
  if (typeof window === "undefined") return;
  const existing = read(KEYS.users, null);
  // Cleanup (2026-11-30): the old 500 signup bonus is gone for good.
  // No signup bonus exists any more — every new account starts at 0.
  // Any existing user who never had an APPROVED deposit gets balance 0:
  // their money could only have come from the old signup bonus (or
  // winnings made from it). Users with an approved deposit keep their
  // balance, because they paid real money for it.
  if (existing) {
    const deposits = read(KEYS.deposits, []);
    const paid = new Set(
      deposits.filter((d) => d.status === "approved").map((d) => d.userId)
    );
    const fixed = existing.map((u) =>
      !paid.has(u.id) && (u.balance || 0) !== 0 ? { ...u, balance: 0 } : u
    );
    if (JSON.stringify(fixed) !== JSON.stringify(existing)) write(KEYS.users, fixed);
    return;
  }
  if (!existing) {
    write(KEYS.users, [
      {
        id: "demo-user",
        email: DEMO_USER.email,
        password: DEMO_USER.password,
        phone: "01900-000001",
        balance: DEMO_STARTING_BALANCE,
        isAdmin: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: "demo-admin",
        email: DEMO_ADMIN.email,
        password: DEMO_ADMIN.password,
        phone: "01900-000000",
        balance: 0,
        isAdmin: true,
        createdAt: new Date().toISOString(),
      },
    ]);
    write(KEYS.deposits, []);
    write(KEYS.withdrawals, []);
    write(KEYS.games, []);
  }
}

// --- Auth ---
export function getSession() {
  return read(KEYS.session, null);
}

export function signUpDemo({ email, phone, password }) {
  const users = read(KEYS.users, []);
  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { error: "This email is already registered. Please sign in." };
  }
  const user = {
    id: uid(),
    email,
    phone,
    password,
    balance: DEMO_STARTING_BALANCE,
    isAdmin: false,
    createdAt: new Date().toISOString(),
  };
  write(KEYS.users, [...users, user]);
  const session = { id: user.id, email: user.email, isAdmin: false };
  write(KEYS.session, session);
  return { user: session };
}

export function signInDemo({ email, password }) {
  const users = read(KEYS.users, []);
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!user) return { error: "Wrong email or password." };
  const session = { id: user.id, email: user.email, isAdmin: !!user.isAdmin };
  write(KEYS.session, session);
  return { user: session };
}

export function signOutDemo() {
  if (typeof window !== "undefined") window.localStorage.removeItem(KEYS.session);
}

// --- Users / wallet ---
export function getCurrentUser() {
  const session = getSession();
  if (!session) return null;
  const users = read(KEYS.users, []);
  return users.find((u) => u.id === session.id) || null;
}

export function getAllUsers() {
  return read(KEYS.users, []);
}

export function searchUsers(query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return [];
  return getAllUsers().filter(
    (u) => u.email.toLowerCase().includes(q) || (u.phone || "").includes(q)
  );
}

function updateUser(id, patch) {
  const users = read(KEYS.users, []);
  write(
    KEYS.users,
    users.map((u) => (u.id === id ? { ...u, ...patch } : u))
  );
}

// Add (or subtract, with a negative amount) balance. Used by admin
// manual top-up and by game / deposit / withdraw flows.
export function adjustBalance(userId, delta) {
  const user = getAllUsers().find((u) => u.id === userId);
  if (!user) return null;
  const next = Math.max(0, (user.balance || 0) + delta);
  updateUser(userId, { balance: next });
  return next;
}

// --- Deposits (Add Money requests) ---
export function createDeposit({ userId, method, amount, trxid }) {
  const list = read(KEYS.deposits, []);
  const item = {
    id: uid(),
    userId,
    method,
    amount,
    trxid,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  write(KEYS.deposits, [item, ...list]);
  return item;
}

export function getDeposits(userId) {
  const list = read(KEYS.deposits, []);
  return userId ? list.filter((d) => d.userId === userId) : list;
}

// Total APPROVED deposits for a user (real money they put in).
export function totalApprovedDeposits(userId) {
  const list = read(KEYS.deposits, []);
  return list
    .filter((d) => d.userId === userId && d.status === "approved")
    .reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
}

// Game theke balance koto porjonto uthte parbe (win-er line).
// Khele keu ei line touch korte parbe na — ৳250 minimum withdraw-er
// line, ar keu moat ৳250+ deposit korle line tar moat deposit-er
// soman (nijer joma taka kokhono kata hoy na).
export function playCeiling(userId) {
  return Math.max(MIN_WITHDRAW, totalApprovedDeposits(userId));
}

// Danger zone loss penalty: balance jokhon ceiling-er kachakachi,
// harle bet-er upore EXTRA kata hoy. preBetBalance = bet katar
// AGER balance. Zone-er baire (line-er 50 taka niche): 0. Zone-e:
// extra = bet ba balance-er 20%, jetai boro. Aro kache (line-er
// 20 taka niche): extra = 2x bet ba balance-er 30%, jetai boro.
// Pure (deposit read chara).
export function zoneLossExtra(preBetBalance, bet, ceiling) {
  const bal = Number(preBetBalance) || 0;
  const b = Math.max(0, Math.floor(Number(bet) || 0));
  const ceil = Number(ceiling) || MIN_WITHDRAW;
  if (bal < ceil - DANGER_ZONE_GAP) return 0;
  if (bal >= ceil - DANGER_ZONE_NEAR_GAP)
    return Math.max(2 * b, Math.floor(bal * 0.3));
  return Math.max(b, Math.floor(bal * 0.2));
}

export function setDepositStatus(id, status) {
  const list = read(KEYS.deposits, []);
  const item = list.find((d) => d.id === id);
  if (!item) return null;
  write(
    KEYS.deposits,
    list.map((d) => (d.id === id ? { ...d, status } : d))
  );
  // Approving a deposit credits the user's wallet.
  if (status === "approved") adjustBalance(item.userId, item.amount);
  return item;
}

// --- Withdrawals ---
export function createWithdrawal({ userId, method, amount, number }) {
  // Amount is held (deducted) at request time so it cannot be spent twice.
  // If admin rejects, the amount is refunded to the wallet.
  const user = getAllUsers().find((u) => u.id === userId);
  if (!user || (user.balance || 0) < amount) {
    return { error: "Not enough balance." };
  }
  adjustBalance(userId, -amount);
  const list = read(KEYS.withdrawals, []);
  const item = {
    id: uid(),
    userId,
    method,
    amount,
    number,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  write(KEYS.withdrawals, [item, ...list]);
  return { item };
}

export function getWithdrawals(userId) {
  const list = read(KEYS.withdrawals, []);
  return userId ? list.filter((w) => w.userId === userId) : list;
}

export function setWithdrawalStatus(id, status) {
  const list = read(KEYS.withdrawals, []);
  const item = list.find((w) => w.id === id);
  if (!item) return null;
  write(
    KEYS.withdrawals,
    list.map((w) => (w.id === id ? { ...w, status } : w))
  );
  // Rejecting refunds the held amount.
  if (status === "rejected") adjustBalance(item.userId, item.amount);
  return item;
}

// --- Game history ---
export function recordGame({ userId, game, bet, result, winAmount }) {
  const list = read(KEYS.games, []);
  const item = {
    id: uid(),
    userId,
    game,
    bet,
    result,
    winAmount,
    createdAt: new Date().toISOString(),
  };
  write(KEYS.games, [item, ...list]);
  return item;
}

export function getGameHistory(userId) {
  const list = read(KEYS.games, []);
  return userId ? list.filter((g) => g.userId === userId) : list;
}
