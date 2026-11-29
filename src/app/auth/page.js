"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signUpDemo, signInDemo } from "../../lib/store";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import { DEMO_USER, ADMIN_EMAIL } from "../../config";

// Sign Up / Sign In.
// Supabase mode: uses Supabase Auth when env vars are set.
// Demo Mode: local accounts stored in the browser (localStorage).
export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    setErr("");
    setMsg("");
    if (!email.includes("@") || password.length < 4) {
      setErr("Enter a valid email and a password of at least 4 characters.");
      return;
    }

    if (isSupabaseConfigured) {
      // Real auth via Supabase. A matching local demo profile is also
      // created so the wallet works the same in this prototype.
      const fn =
        mode === "signup"
          ? supabase.auth.signUp({ email, password })
          : supabase.auth.signInWithPassword({ email, password });
      const { error } = await fn;
      if (error) {
        setErr(error.message);
        return;
      }
      if (mode === "signup") {
        await supabase.from("profiles").upsert({ email, phone, balance: 0 });
        signUpDemo({ email, phone, password });
      } else {
        // Keep a matching local profile so the wallet works the same.
        // (signInDemo returns {error} on miss, which is truthy — so
        // check .error explicitly instead of using ||.)
        const local = signInDemo({ email, password });
        if (local.error) signUpDemo({ email, phone: phone || "", password });
      }
      setMsg("Signed in with Supabase. Redirecting…");
      router.push("/account");
      return;
    }

    const res =
      mode === "signup"
        ? signUpDemo({ email, phone, password })
        : signInDemo({ email, password });
    if (res.error) {
      setErr(res.error);
      return;
    }
    router.push("/account");
  }

  function fillDemo(which) {
    if (which === "admin") {
      // Admin: fill the designated admin email only. There is no preset
      // password — sign up once with this email and a password you choose,
      // then sign in with it. That account is the admin.
      setEmail(ADMIN_EMAIL);
      setPassword("");
      setMode("signup");
      return;
    }
    setEmail(DEMO_USER.email);
    setPassword(DEMO_USER.password);
    setMode("signin");
  }

  return (
    <div className="card">
      <h1>{mode === "signup" ? "Sign Up" : "Sign In"}</h1>
      <p className="muted">
        {isSupabaseConfigured
          ? "Supabase mode — real accounts."
          : "Demo Mode — accounts are saved in this browser only."}
      </p>
      <div>
        <button className="btn btn-secondary" onClick={() => setMode("signin")}>
          Sign In
        </button>
        <button className="btn btn-secondary" onClick={() => setMode("signup")}>
          Sign Up
        </button>
      </div>
      <form onSubmit={submit}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        {mode === "signup" && (
          <>
            <label>Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" />
          </>
        )}
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        {err && <p className="lose">{err}</p>}
        {msg && <p className="win">{msg}</p>}
        <button className="btn" type="submit">
          {mode === "signup" ? "Create Account" : "Sign In"}
        </button>
      </form>
      {isSupabaseConfigured ? (
        <p className="muted">
          Live mode — Supabase connected. Demo accounts (demo@demo.com) do not
          exist in Supabase, so they cannot sign in here. Sign up with a real
          email instead — new balance is ৳0.
        </p>
      ) : (
        <>
          <p className="muted">Try the demo accounts:</p>
          <button className="btn btn-secondary" onClick={() => fillDemo("user")}>
            Fill demo player ({DEMO_USER.email})
          </button>
        </>
      )}
      <button className="btn btn-secondary" onClick={() => fillDemo("admin")}>
        Fill admin email ({ADMIN_EMAIL})
      </button>
      <p className="muted">Admin: sign up once with {ADMIN_EMAIL} and a password you choose — that account is the admin. Afterwards, sign in with it.</p>
    </div>
  );
}
