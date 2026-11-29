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
      // Two bugs fixed here (2026-11-30, signup was failing):
      // 1) When "Confirm email" is ON in Supabase, signUp returns NO
      //    session until the user clicks the confirmation link. The old
      //    code pretended the user was signed in anyway and redirected
      //    to /account — then Sign In failed with "Email not confirmed".
      //    Now it says so clearly and does NOT redirect.
      // 2) The profiles upsert had no id, so RLS ("auth.uid() = id")
      //    always rejected it. Now it upserts with id = the auth user id.
      const fn =
        mode === "signup"
          ? supabase.auth.signUp({ email, password })
          : supabase.auth.signInWithPassword({ email, password });
      const { data, error } = await fn;
      if (error) {
        const m = (error.message || "").toLowerCase();
        if (m.includes("rate limit")) {
          setErr(
            "Supabase email limit lege geche (email rate limit exceeded). " +
              "Dashboard-e giye Authentication → Providers → Email → “Confirm email” OFF koro, ar Rate Limits barao — tarpor abar try koro. Naile ~1 ghonta por limit nije theke charbe."
          );
        } else if (m.includes("already registered") || m.includes("already exists")) {
          setErr("Ei email diye account agei khola hoise — Sign In koro. Password mone na thakle Sign In page theke reset korte hobe.");
        } else if (m.includes("not confirmed") || m.includes("email not confirmed")) {
          setErr("Email confirm kora hoyni — inbox-e (spam soho) confirmation link-e click koro, tarpor Sign In koro.");
        } else {
          setErr(error.message);
        }
        return;
      }
      if (mode === "signup" && !data?.session) {
        // Email confirmation is ON: account created, but no session yet.
        setMsg(
          "Account khola hoise! Email check koro — inbox-e (spam-eo dekho) confirmation link-e click koro, tarpor Sign In koro."
        );
        setMode("signin");
        return;
      }
      // Session exists (signup with confirmation OFF, or sign-in).
      // Make sure a profile row exists, with id = auth user id (RLS needs it).
      const uid = data?.user?.id;
      if (uid) {
        await supabase
          .from("profiles")
          .upsert({ id: uid, email, phone: phone || null, balance: 0 });
      }
      if (mode === "signup") {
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
          email instead — new balance is ৳0. Sign Up-er por jodi email
          confirm korte bole, inbox-e (spam-eo) link-e click kore tarpor
          Sign In koro — naile Supabase dashboard theke “Confirm email” OFF
          kore dao, tahole ar confirm kora lagbe na.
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
