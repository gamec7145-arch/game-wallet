"use client";
import { useEffect, useState } from "react";
import NotificationSettings from "./NotificationSettings";

// "Download the app" section — sits BEFORE How it works on the home page,
// like the CMA mobile-app banner in the user's screenshot.
// Install Now:
//  - Android Chrome: triggers the real install prompt (beforeinstallprompt)
//    → Install korle RN777 phone-er home screen-e chole ashbe, app-er moto khulbe.
//  - Jodi browser prompt na dey (iPhone / already installed): step-by-step
//    "Add to Home Screen" instructions dekhay.
// This is a PWA install, not a Play-Store APK file — same home-screen
// result, no APK download needed. A real .apk needs an Android build
// (Capacitor / Play Store) — that is a separate build if the user wants it.
export default function AppInstall() {
  const [deferred, setDeferred] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) setInstalled(true);
    const onPrompt = (e) => { e.preventDefault(); setDeferred(e); };
    const onInstalled = () => { setInstalled(true); setDeferred(null); setMsg("Installed! RN777 ekhon apnar phone-er home screen-e ache."); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function installNow() {
    if (installed) { setMsg("RN777 already installed — home screen-e check korun."); return; }
    if (deferred) {
      deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") setMsg("Installing… home screen-e RN777 icon ashbe.");
      else setMsg("Install cancel korsen — chaile abar Install-e click korun.");
      setDeferred(null);
      return;
    }
    setShowHelp(true);
  }

  return (
    <div className="app-install card">
      <div className="app-install-inner">
        <div className="app-install-text">
          <span className="app-install-pill">RN777 APP</span>
          <h2>মোবাইল অ্যাপ<br />এখনি ডাউনলোড করো<br />আমাদের এন্ড্রয়েড অ্যাপ</h2>
          <p className="muted">
            Install korle RN777 apnar phone-er home screen-e chole ashbe — app-er moto khulbe, ar balance / request-er notification paben.
          </p>
          <button type="button" className="btn btn-gold app-install-btn" onClick={installNow}>
            {installed ? "Installed — Home Screen-e Dekhun" : "Install Now"}
          </button>
          {msg && <p className="win" style={{ margin: "8px 0 0" }}>{msg}</p>}
          {showHelp && !installed && (
            <div className="app-install-help">
              <strong>Home screen-e anar upay:</strong>
              <p className="muted" style={{ margin: "6px 0" }}>
                <strong>Android (Chrome):</strong> upore ⋮ menu → <strong>“Add to Home screen” / “Install app”</strong> → Add / Install.
                <br />
                <strong>iPhone (Safari):</strong> Share button → <strong>“Add to Home Screen”</strong> → Add.
                <br />
                <span style={{ fontSize: 13 }}>Chrome-e Install prompt ashle uporer Install Now button-ei kaj hobe.</span>
              </p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowHelp(false)}>Close</button>
            </div>
          )}
        </div>
        <div className="app-install-phone" aria-hidden="true">
          <div className="phone-mock">
            <div className="phone-notch" />
            <div className="phone-screen">
              <div className="phone-logo">RN<span>777</span></div>
              <div className="phone-tag">Learn • Play • Win</div>
              <div className="phone-install">Install Now</div>
              <div className="phone-games"><span>FLY 100x</span><span>SPIN 10x</span><span>LUDO 2x</span></div>
            </div>
          </div>
        </div>
      </div>
      <NotificationSettings compact />
    </div>
  );
}
