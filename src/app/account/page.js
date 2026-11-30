"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CURRENCY } from "../../config";
import {
  getCurrentUser, getDeposits, getWithdrawals, getGameHistory, seedDemoData,
} from "../../lib/store";
import NotificationSettings from "../../components/NotificationSettings";
import { notifyBonus, notifyDepositApproved } from "../../lib/notify";

function statusBadge(s) {
  const cls = s === "approved" ? "badge-green" : s === "rejected" ? "badge-red" : "badge";
  return <span className={`badge ${cls}`}>{s}</span>;
}

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [games, setGames] = useState([]);

  const prevBalRef = useRef(null);
  const prevDepRef = useRef({});
  useEffect(() => {
    seedDemoData();
    const u = getCurrentUser();
    setUser(u);
    setLoaded(true);
    if (u) {
      prevBalRef.current = u.balance ?? 0;
      setDeposits(getDeposits(u.id));
      setWithdrawals(getWithdrawals(u.id));
      setGames(getGameHistory(u.id));
      getDeposits(u.id).forEach((d) => { prevDepRef.current[d.id] = d.status; });
    }
    // Poll while the page is open: if admin adds money / approves a
    // balance added by admin / approved deposit — notify instantly (if Notifications are ON). There is no signup bonus.
    const t = setInterval(() => {
      const cur = getCurrentUser();
      if (!cur) return;
      const prevBal = prevBalRef.current;
      if (prevBal !== null && (cur.balance ?? 0) > prevBal) {
        notifyBonus((cur.balance ?? 0) - prevBal);
      }
      prevBalRef.current = cur.balance ?? 0;
      const deps = getDeposits(cur.id);
      deps.forEach((d) => {
        if (prevDepRef.current[d.id] === "pending" && d.status === "approved") {
          notifyDepositApproved(d.amount);
        }
        prevDepRef.current[d.id] = d.status;
      });
      setUser(cur);
      setDeposits(deps);
      setWithdrawals(getWithdrawals(cur.id));
      setGames(getGameHistory(cur.id));
    }, 8000);
    return () => clearInterval(t);
  }, []);

  if (!loaded) return <p>Loading…</p>;
  if (!user) {
    return (
      <div className="card">
        <h1>Account</h1>
        <p>Please sign in first.</p>
        <Link href="/auth" className="btn">Sign In / Sign Up</Link>
      </div>
    );
  }

  const txns = [
    ...deposits.map((d) => ({ ...d, kind: "Add Money", detail: `${d.method} · TrxID ${d.trxid}` })),
    ...withdrawals.map((w) => ({ ...w, kind: "Withdraw", detail: `${w.method} · ${w.number}` })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div>
      <div className="card">
        <h1>My Account</h1>
        <p className="muted">{user.email} · {user.phone || "no phone"}</p>
        <p>Balance</p>
        <div className="balance">{CURRENCY}{user.balance ?? 0}</div>
        <Link href="/add-money" className="btn">+ Add Money</Link>
        <Link href="/withdraw" className="btn btn-gold">Withdraw Money</Link>
        <Link href="/games" className="btn btn-secondary">Play Games</Link>
      </div>

      <div className="card">
        <h2>Notifications</h2>
        <NotificationSettings />
      </div>

      <div className="card">
        <h2>Transaction History</h2>
        {txns.length === 0 ? (
          <p className="muted">No transactions yet. Add money to start.</p>
        ) : (
          <div className="table-scroll">
          <table>
            <thead><tr><th>Type</th><th>Amount</th><th>Details</th><th>Status</th></tr></thead>
            <tbody>
              {txns.map((t) => (
                <tr key={t.id}>
                  <td>{t.kind}</td>
                  <td>{CURRENCY}{t.amount}</td>
                  <td>{t.detail}</td>
                  <td>{statusBadge(t.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Game History</h2>
        {games.length === 0 ? (
          <p className="muted">No games played yet.</p>
        ) : (
          <div className="table-scroll">
          <table>
            <thead><tr><th>Game</th><th>Bet</th><th>Result</th><th>Won</th><th>When</th></tr></thead>
            <tbody>
              {games.slice(0, 20).map((g) => (
                <tr key={g.id}>
                  <td>{g.game}</td>
                  <td>{CURRENCY}{g.bet}</td>
                  <td>{g.result}</td>
                  <td className={g.winAmount > 0 ? "win" : "lose"}>{CURRENCY}{g.winAmount}</td>
                  <td>{new Date(g.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
}
