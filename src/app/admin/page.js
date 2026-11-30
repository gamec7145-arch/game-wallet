"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CURRENCY, isDesignatedAdmin } from "../../config";
import NotificationSettings from "../../components/NotificationSettings";
import { notifyBonus, notifyDepositApproved, notifyWithdrawalApproved, notifyAdminRequest } from "../../lib/notify";
import {
  seedDemoData, getSession, getCurrentUser, signInDemo,
  getDeposits, getWithdrawals, getGameHistory, getAllUsers,
  searchUsers, adjustBalance, setDepositStatus, setWithdrawalStatus,
} from "../../lib/store";

// Admin Panel (/admin) — ONLY the designated admin email (ADMIN_EMAIL
// in src/config.js) can enter. Any other account is refused, even if
// it somehow has an admin flag.
// Demo Mode: sign in as the designated admin email / its password.
// - See all pending Add Money + Withdraw requests, Approve / Reject.
//   Approving a deposit credits the user's wallet; rejecting a
//   withdrawal refunds the held amount.
// - Search user by email/phone and manually add an amount.
export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [deposits, setDeposits] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState([]);
  // Manual Add flow: selected user -> click Add -> type amount -> click Add again.
  const [selectedUser, setSelectedUser] = useState(null);
  const [showAddBox, setShowAddBox] = useState(false);
  const [addAmount, setAddAmount] = useState("");
  const [notice, setNotice] = useState("");
  const [games, setGames] = useState([]);

  function refreshAll() {
    setDeposits(getDeposits());
    setWithdrawals(getWithdrawals());
    setUsers(getAllUsers());
    setGames(getGameHistory());
  }

  const prevPendingRef = useRef(0);
  useEffect(() => {
    seedDemoData();
    const s = getSession();
    setSession(s);
    setLoaded(true);
    if (s && isDesignatedAdmin(s.email)) {
      refreshAll();
      prevPendingRef.current = getDeposits().filter((d) => d.status === "pending").length + getWithdrawals().filter((w) => w.status === "pending").length;
    }
    // Poll while Admin Panel is open: a new Add Money / Withdraw request
    // arriving notifies the admin instantly (if Notifications are ON).
    const t = setInterval(() => {
      const cur = getSession();
      if (!cur || !isDesignatedAdmin(cur.email)) return;
      const deps = getDeposits();
      const withs = getWithdrawals();
      const pending = deps.filter((d) => d.status === "pending").length + withs.filter((w) => w.status === "pending").length;
      if (pending > prevPendingRef.current) {
        const newDep = deps.find((d) => d.status === "pending");
        const newWith = withs.find((w) => w.status === "pending");
        const item = newDep || newWith;
        const users = getAllUsers();
        const who = users.find((u) => u.id === item?.userId)?.email || "A user";
        notifyAdminRequest(newDep ? "Add Money" : "Withdraw", who, item?.amount || 0);
      }
      prevPendingRef.current = pending;
      refreshAll();
    }, 8000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function login(e) {
    e.preventDefault();
    setErr("");
    const res = signInDemo({ email, password });
    if (res.error) { setErr(res.error); return; }
    const u = getCurrentUser();
    if (!u || !isDesignatedAdmin(u.email)) { setErr("Access denied — only the designated admin email can open this panel."); return; }
    setSession({ id: u.id, email: u.email, isAdmin: true });
    refreshAll();
  }

  function handleDeposit(id, status) {
    const item = getDeposits().find((d) => d.id === id);
    setDepositStatus(id, status);
    if (status === "approved" && item) notifyDepositApproved(item.amount);
    setNotice(`Deposit ${status}. ${status === "approved" ? "Amount added to user balance." : ""}`);
    refreshAll();
  }

  function handleWithdrawal(id, status) {
    const item = getWithdrawals().find((w) => w.id === id);
    setWithdrawalStatus(id, status);
    if (status === "approved" && item) notifyWithdrawalApproved(item.amount);
    setNotice(`Withdrawal ${status}. ${status === "rejected" ? "Amount refunded to user." : "Send the money manually to the user's number."}`);
    refreshAll();
  }

  function doSearch(e) {
    e.preventDefault();
    setFound(searchUsers(query));
    setSelectedUser(null);
    setShowAddBox(false);
  }

  // Step 1: click a user in the search results to open their account.
  function selectUser(u) {
    setSelectedUser(u);
    setShowAddBox(false);
    setAddAmount("");
    setNotice("");
  }

  // Step 2: click "Add" once to open the amount box.
  // Step 3: type the amount, then click "Add" again to add it immediately.
  function confirmAdd() {
    if (!selectedUser) return;
    const amt = Number(addAmount);
    if (!amt || amt <= 0) { setNotice("Enter an amount greater than 0."); return; }
    const updated = adjustBalance(selectedUser.id, amt);
    notifyBonus(amt);
    const fresh = getAllUsers().find((u) => u.id === selectedUser.id);
    setSelectedUser(fresh || { ...selectedUser, balance: updated });
    setNotice(`Added ${CURRENCY}${amt} to ${selectedUser.email}. New balance: ${CURRENCY}${fresh?.balance ?? updated}.`);
    setAddAmount("");
    setShowAddBox(false);
    refreshAll();
  }

  if (!loaded) return <p>Loading…</p>;

  if (!session || !isDesignatedAdmin(session.email)) {
    return (
      <div className="card">
        <h1>Admin Panel</h1>
        <p className="muted">Only the designated admin email can open this panel. Sign in with that account to manage deposits, withdrawals and users.</p>
        <form onSubmit={login}>
          <label>Admin email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin email" />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
          {err && <p className="lose">{err}</p>}
          <button className="btn" type="submit">Admin Sign In</button>
        </form>
        <p className="muted">
          Not an admin? <Link href="/account">Go to your account</Link>
        </p>
      </div>
    );
  }

  const pendingDeposits = deposits.filter((d) => d.status === "pending");
  const pendingWithdrawals = withdrawals.filter((w) => w.status === "pending");
  const userById = Object.fromEntries(users.map((u) => [u.id, u]));

  return (
    <div>
      <div className="card">
        <h1>Admin Panel</h1>
        <p className="muted">Signed in as {session.email}</p>
        <p>
          Pending deposits: <strong>{pendingDeposits.length}</strong> · Pending
          withdrawals: <strong>{pendingWithdrawals.length}</strong> · Users:{" "}
          <strong>{users.length}</strong>
        </p>
        {notice && <p className="win">{notice}</p>}
      </div>

      <div className="card">
        <h2>Notifications</h2>
        <NotificationSettings />
        <p className="muted" style={{ margin: "8px 0 0" }}>ON thakle notun Add Money / Withdraw request ashle shathe shathe phone-e notification ashbe.</p>
      </div>

      <div className="card">
        <h2>Search User — add money manually</h2>
        <p className="muted">
          Search  click the user  click <strong>Add</strong>  type the
          amount  click <strong>Add</strong> again. The amount is added
          immediately.
        </p>
        <form onSubmit={doSearch}>
          <label>Search by email or phone</label>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. demo@demo.com or 01900…" />
          <button className="btn" type="submit">Search</button>
        </form>
        {found.map((u) => (
          <button
            key={u.id}
            type="button"
            onClick={() => selectUser(u)}
            style={{ display: "block", width: "100%", textAlign: "left", background: selectedUser?.id === u.id ? "#16a34a" : "#1e293b", color: "#fff", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", margin: "6px 0", cursor: "pointer", fontSize: 16, overflowWrap: "anywhere", whiteSpace: "normal", wordBreak: "break-word" }}
          >
             {u.email} · {u.phone || "no phone"} · Balance: {CURRENCY}{u.balance ?? 0}
            {" "}— click to open
          </button>
        ))}
        {query && found.length === 0 && <p className="muted">No user found.</p>}

        {selectedUser && (
          <div style={{ border: "2px solid #4ade80", borderRadius: 12, padding: 16, marginTop: 12 }}>
            <h3 style={{ marginTop: 0, overflowWrap: "anywhere", wordBreak: "break-all" }}> {selectedUser.email}</h3>
            <p className="muted">{selectedUser.phone || "no phone"}</p>
            <p>
              Current Balance: <span className="balance">{CURRENCY}{selectedUser.balance ?? 0}</span>
            </p>
            {!showAddBox ? (
              <button className="btn" onClick={() => setShowAddBox(true)} style={{ fontSize: 18, padding: "12px 28px" }}>
                 Add
              </button>
            ) : (
              <div>
                <label>Type amount to add ({CURRENCY})</label>
                <input
                  type="number"
                  min="1"
                  autoFocus
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  placeholder="e.g. 500"
                  style={{ maxWidth: 250 }}
                />
                <button className="btn" onClick={confirmAdd} style={{ fontSize: 18, padding: "12px 28px" }}>
                   Add
                </button>
                <button className="btn btn-secondary" onClick={() => { setShowAddBox(false); setAddAmount(""); }}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <h2>Pending Add Money Requests</h2>
        {pendingDeposits.length === 0 ? <p className="muted">No pending deposits.</p> : (<>
          <div className="table-scroll admin-table-desktop">
          <table>
            <thead><tr><th>User</th><th>Method</th><th>Amount</th><th>TrxID</th><th>Action</th></tr></thead>
            <tbody>
              {pendingDeposits.map((d) => (
                <tr key={d.id}>
                  <td>{userById[d.userId]?.email || d.userId}</td>
                  <td>{d.method}</td>
                  <td>{CURRENCY}{d.amount}</td>
                  <td>{d.trxid}</td>
                  <td>
                    <button className="btn" onClick={() => handleDeposit(d.id, "approved")}>Approve</button>
                    <button className="btn btn-danger" onClick={() => handleDeposit(d.id, "rejected")}>Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <div className="req-cards">
            {pendingDeposits.map((d) => (
              <div className="req-card" key={d.id}>
                <div className="req-row"><span className="req-label">User</span><span className="req-value">{userById[d.userId]?.email || d.userId}</span></div>
                <div className="req-row"><span className="req-label">Method</span><span className="req-value">{d.method}</span></div>
                <div className="req-row"><span className="req-label">Amount</span><span className="req-value">{CURRENCY}{d.amount}</span></div>
                <div className="req-row"><span className="req-label">TrxID</span><span className="req-value">{d.trxid}</span></div>
                <div className="req-actions">
                  <button className="btn" onClick={() => handleDeposit(d.id, "approved")}>Approve</button>
                  <button className="btn btn-danger" onClick={() => handleDeposit(d.id, "rejected")}>Reject</button>
                </div>
              </div>
            ))}
          </div>
        </>)}
      </div>

      <div className="card">
        <h2>Pending Withdraw Requests</h2>
        {pendingWithdrawals.length === 0 ? <p className="muted">No pending withdrawals.</p> : (<>
          <div className="table-scroll admin-table-desktop">
          <table>
            <thead><tr><th>User</th><th>Method</th><th>Amount</th><th>Number</th><th>Action</th></tr></thead>
            <tbody>
              {pendingWithdrawals.map((w) => (
                <tr key={w.id}>
                  <td>{userById[w.userId]?.email || w.userId}</td>
                  <td>{w.method}</td>
                  <td>{CURRENCY}{w.amount}</td>
                  <td>{w.number}</td>
                  <td>
                    <button className="btn" onClick={() => handleWithdrawal(w.id, "approved")}>Approve (send money)</button>
                    <button className="btn btn-danger" onClick={() => handleWithdrawal(w.id, "rejected")}>Reject (refund)</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <div className="req-cards">
            {pendingWithdrawals.map((w) => (
              <div className="req-card" key={w.id}>
                <div className="req-row"><span className="req-label">User</span><span className="req-value">{userById[w.userId]?.email || w.userId}</span></div>
                <div className="req-row"><span className="req-label">Method</span><span className="req-value">{w.method}</span></div>
                <div className="req-row"><span className="req-label">Amount</span><span className="req-value">{CURRENCY}{w.amount}</span></div>
                <div className="req-row"><span className="req-label">Number</span><span className="req-value">{w.number}</span></div>
                <div className="req-actions">
                  <button className="btn" onClick={() => handleWithdrawal(w.id, "approved")}>Approve (send money)</button>
                  <button className="btn btn-danger" onClick={() => handleWithdrawal(w.id, "rejected")}>Reject (refund)</button>
                </div>
              </div>
            ))}
          </div>
        </>)}
      </div>

      <div className="card">
        <h2>All Users</h2>
        <div className="table-scroll">
        <table>
          <thead><tr><th>Email</th><th>Phone</th><th>Balance</th><th>Admin</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.email}</td><td>{u.phone || "-"}</td>
                <td>{CURRENCY}{u.balance ?? 0}</td><td>{u.isAdmin ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      <div className="card">
        <h2>Recent Game History (all users)</h2>
        {games.length === 0 ? <p className="muted">No games yet.</p> : (
          <div className="table-scroll">
          <table>
            <thead><tr><th>User</th><th>Game</th><th>Bet</th><th>Won</th><th>Result</th></tr></thead>
            <tbody>
              {games.slice(0, 20).map((g) => (
                <tr key={g.id}>
                  <td>{userById[g.userId]?.email || g.userId}</td>
                  <td>{g.game}</td><td>{CURRENCY}{g.bet}</td>
                  <td>{CURRENCY}{g.winAmount}</td><td>{g.result}</td>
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
