"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ADMIN_PAYMENT_NUMBERS, isDemoNumber, MIN_ADD, CURRENCY } from "../../config";
import { getCurrentUser, createDeposit, getDeposits, seedDemoData } from "../../lib/store";
import { notifyAdminRequest } from "../../lib/notify";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";

const METHODS = [
  { id: "bkash", name: "bKash" },
  { id: "rocket", name: "Rocket" },
];

export default function AddMoneyPage() {
  const [user, setUser] = useState(null);
  const [method, setMethod] = useState("bkash");
  const [amount, setAmount] = useState("");
  const [trxid, setTrxid] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [pending, setPending] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    seedDemoData();
    const u = getCurrentUser();
    setUser(u);
    if (u) setPending(getDeposits(u.id));
  }, []);

  async function copyNumber() {
    const num = ADMIN_PAYMENT_NUMBERS[method];
    try {
      await navigator.clipboard.writeText(num);
    } catch {
      // Fallback for older browsers / non-secure contexts.
      const ta = document.createElement("textarea");
      ta.value = num;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function submit(e) {
    e.preventDefault();
    setErr(""); setMsg("");
    const amt = Number(amount);
    if (!user) { setErr("Please sign in first."); return; }
    if (!amt || amt < MIN_ADD) { setErr(`Minimum Add Money is ${CURRENCY}${MIN_ADD}.`); return; }
    if (!trxid.trim()) { setErr("Please enter your TrxID (transaction ID)."); return; }
    createDeposit({ userId: user.id, method, amount: amt, trxid: trxid.trim() });
    notifyAdminRequest("Add Money", user.email, amt);
    if (isSupabaseConfigured) {
      await supabase.from("deposits").insert({ user_id: user.id, method, amount: amt, trxid: trxid.trim(), status: "pending" }).then(() => {});
    }
    setMsg("Request sent to admin. Admin will check your TrxID and add the amount to your account.");
    setAmount(""); setTrxid("");
    setPending(getDeposits(user.id));
  }

  if (!user) {
    return (
      <div className="card">
        <h1>Add Money</h1>
        <p>Please sign in first.</p>
        <Link href="/auth" className="btn">Sign In / Sign Up</Link>
      </div>
    );
  }

  const number = ADMIN_PAYMENT_NUMBERS[method];

  return (
    <div>
      <div className="card">
        <h1>Add Money</h1>
        <p className="muted">
          1. Send money to the admin number below. 2. Enter the amount and your
          TrxID. 3. Submit — admin will check and add it to your balance.
        </p>
        <label>Payment method</label>
        <div>
          {METHODS.map((m) => (
            <button key={m.id} type="button" className="chip" style={method === m.id ? { borderColor: "#4ade80" } : {}} onClick={() => setMethod(m.id)}>
              {m.name}
            </button>
          ))}
        </div>
        <p>
          Send money to this {METHODS.find((m) => m.id === method).name} number:
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div className="balance" style={{ margin: 0 }}>{number}</div>
          <button type="button" className="btn" onClick={copyNumber} style={{ padding: "8px 16px", whiteSpace: "nowrap" }}>
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        {isDemoNumber(number) ? (
          <p><span className="badge">DEMO NUMBER</span> <span className="muted">Change it in src/config.js (ADMIN_PAYMENT_NUMBERS).</span></p>
        ) : (
          <p><span className="badge badge-green">OFFICIAL NUMBER</span> <span className="muted">Send Money to this number.</span></p>
        )}
        <form onSubmit={submit}>
          <label>Amount ({CURRENCY}) — minimum {CURRENCY}{MIN_ADD}</label>
          <input type="number" min={MIN_ADD} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`e.g. ${MIN_ADD}`} />
          <label>Write your Transaction ID (TrxID) here</label>
          <input type="text" value={trxid} onChange={(e) => setTrxid(e.target.value)} placeholder="e.g. 9HX7K2LMNP" />
          {err && <p className="lose">{err}</p>}
          {msg && <p className="win">{msg}</p>}
          <button className="btn" type="submit">Submit Add Money Request</button>
        </form>
      </div>

      <div className="card">
        <h2>My Add Money Requests</h2>
        {pending.length === 0 ? (
          <p className="muted">No requests yet.</p>
        ) : (
          <div className="table-scroll">
          <table>
            <thead><tr><th>Method</th><th>Amount</th><th>TrxID</th><th>Status</th></tr></thead>
            <tbody>
              {pending.map((d) => (
                <tr key={d.id}><td>{d.method}</td><td>{CURRENCY}{d.amount}</td><td>{d.trxid}</td><td>{d.status}</td></tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
}
