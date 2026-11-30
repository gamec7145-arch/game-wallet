"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { MIN_WITHDRAW, CURRENCY } from "../../config";
import { getCurrentUser, createWithdrawal, getWithdrawals, seedDemoData } from "../../lib/store";
import { notifyAdminRequest } from "../../lib/notify";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";

const METHODS = [
  { id: "bkash", name: "bKash" },
  { id: "nagad", name: "Nagad" },
  { id: "rocket", name: "Rocket" },
];

export default function WithdrawPage() {
  const [user, setUser] = useState(null);
  const [method, setMethod] = useState("bkash");
  const [amount, setAmount] = useState("");
  const [number, setNumber] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [pending, setPending] = useState([]);

  useEffect(() => {
    seedDemoData();
    const u = getCurrentUser();
    setUser(u);
    if (u) setPending(getWithdrawals(u.id));
  }, []);

  async function submit(e) {
    e.preventDefault();
    setErr(""); setMsg("");
    const amt = Number(amount);
    if (!user) { setErr("Please sign in first."); return; }
    if (!amt || amt < MIN_WITHDRAW) {
      setErr(`Minimum withdraw is ${CURRENCY}${MIN_WITHDRAW}. Please enter ${MIN_WITHDRAW} or more.`);
      return;
    }
    if (!number.trim()) { setErr("Please enter your bKash / Nagad / Rocket number."); return; }
    if (amt > (user.balance || 0)) { setErr("Not enough balance."); return; }
    const res = createWithdrawal({ userId: user.id, method, amount: amt, number: number.trim() });
    if (res.error) { setErr(res.error); return; }
    notifyAdminRequest("Withdraw", user.email, amt);
    if (isSupabaseConfigured) {
      await supabase.from("withdrawals").insert({ user_id: user.id, method, amount: amt, number: number.trim(), status: "pending" }).then(() => {});
    }
    setMsg("Withdraw request sent to admin. Admin will check and send the money to your number.");
    setAmount(""); setNumber("");
    setPending(getWithdrawals(user.id));
    // Refresh balance shown on this page
    setUser(getCurrentUser());
  }

  if (!user) {
    return (
      <div className="card">
        <h1>Withdraw Money</h1>
        <p>Please sign in first.</p>
        <Link href="/auth" className="btn">Sign In / Sign Up</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <h1>Withdraw Money</h1>
        <p>
          Balance: <span className="balance">{CURRENCY}{user.balance ?? 0}</span>
        </p>
        <p className="muted">
          Minimum withdraw: <strong>{CURRENCY}{MIN_WITHDRAW}</strong>. Enter that
          amount or more, pick a method, enter your number, and submit. Admin
          will send the money manually.
        </p>
        <label>Payment method</label>
        <div>
          {METHODS.map((m) => (
            <button key={m.id} type="button" className="chip" style={method === m.id ? { borderColor: "#4ade80" } : {}} onClick={() => setMethod(m.id)}>
              {m.name}
            </button>
          ))}
        </div>
        <form onSubmit={submit}>
          <label>Amount ({CURRENCY}) — minimum {CURRENCY}{MIN_WITHDRAW}</label>
          <input type="number" min={MIN_WITHDRAW} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`e.g. ${MIN_WITHDRAW}`} />
          <label>Your {METHODS.find((m) => m.id === method).name} number</label>
          <input type="tel" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="01XXXXXXXXX" />
          {err && <p className="lose">{err}</p>}
          {msg && <p className="win">{msg}</p>}
          <button className="btn btn-gold" type="submit">Submit Withdraw Request</button>
        </form>
      </div>

      <div className="card">
        <h2>My Withdraw Requests</h2>
        {pending.length === 0 ? (
          <p className="muted">No requests yet.</p>
        ) : (
          <div className="table-scroll">
          <table>
            <thead><tr><th>Method</th><th>Amount</th><th>Number</th><th>Status</th></tr></thead>
            <tbody>
              {pending.map((w) => (
                <tr key={w.id}><td>{w.method}</td><td>{CURRENCY}{w.amount}</td><td>{w.number}</td><td>{w.status}</td></tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
}
