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
      // Real auth via Supabase FIRST. If Supabase fails for ANY reason
      // (email rate limit, email not confirmed, network), fall back to
      // a local account in this browser — so Sign Up / Sign In NEVER
      // blocks the user. No limit: local auth needs no email and has
      // no rate limit — logout/login as many times as you like.
      // When Supabase works again, sign-in tries Supabase first and
      // the local mirror keeps the wallet working the same.
      const fn =
        mode === "signup"
          ? supabase.auth.signUp({ email, password })
          : supabase.auth.signInWithPassword({ email, password });
      const { data, error } = await fn;

      if (!error && !(mode === "signup" && !data?.session)) {
        // Supabase worked — make sure a profile row exists, with
        // id = the auth user id (RLS needs auth.uid() = id).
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

      // ---- Local fallback: Supabase could not complete this ----
      // error = rate limit / invalid credentials / not confirmed, or
      // signup returned no session (email confirmation is ON).
      const supaWhy = error
        ? error.message
        : "Email confirmation is ON — Supabase needs the email link clicked first.";
      if (mode === "signup") {
        const local = signUpDemo({ email, phone, password });
        if (!local.error) {
          setMsg(
            "Supabase limit-er karone local account-e dhuka hoise (" +
              supaWhy +
              ") — ekhon khelte parben, kono limit nai. Balance ৳0."
          );
          router.push("/account");
          return;
        }
        // This email already has a local account — sign in with it.
        const li = signInDemo({ email, password });
        if (!li.error) {
          setMsg("Local account-e sign in kora hoise — Supabase ekhon limit-e ache.");
          router.push("/account");
          return;
        }
        setErr("Sign Up holona: " + local.error + " (Supabase: " + supaWhy + ")");
        return;
      }
      // mode === "signin": try the local account with this password.
      const local = signInDemo({ email, password });
      if (!local.error) {
        setMsg(
          "Local account-e sign in kora hoise — Supabase ekhon limit-e ache (" +
            supaWhy +
            ")."
        );
        router.push("/account");
        return;
      }
      // No local account either — show the Supabase reason clearly.
      const m = (error?.message || "").toLowerCase();
      if (m.includes("rate limit")) {
        setErr(
          "Supabase email limit lege geche — ar ei email-e age kono local account khola hoyni. Natun email diye Sign Up koro (local account khule jabe), naile ~1 ghonta por abar try koro."
        );
      } else if (m.includes("not confirmed") || m.includes("email not confirmed")) {
        setErr(
          "Email confirm kora hoyni — inbox-er link-e click koro, tarpor Sign In koro. Naile natun email diye Sign Up koro (local account khule jabe)."
        );
      } else if (m.includes("invalid login") || m.includes("invalid credentials")) {
        setErr("Wrong email or password. (Supabase: " + (error?.message || "") + ")");
      } else {
        setErr(error?.message || "Sign In holona — abar try koro.");
      }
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
          Live mode — Supabase connected. Sign Up / Sign In sob somoy kaj
          korbe — Supabase limit-e thakleo local account-e dhuke jabe, kono
          limit nai, jotobar essa logout/login korte parben. Natun balance ৳0.
          Demo accounts (demo@demo.com) Supabase-e nai, kintu local-e ache —
          demo diye dhukleo kaj korbe.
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
