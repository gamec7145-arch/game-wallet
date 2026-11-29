"use client";
import { useEffect, useState } from "react";
import { notifEnabled, setNotifEnabled, notifPermission, requestNotifPermission, getInbox, markInboxRead } from "../lib/notify";

// Notification ON/OFF switch + inbox.
// Used on the home install section, My Account and Admin Panel.
export default function NotificationSettings({ compact } = {}) {
  const [on, setOn] = useState(false);
  const [perm, setPerm] = useState("default");
  const [msg, setMsg] = useState("");
  const [inbox, setInbox] = useState([]);

  useEffect(() => {
    setOn(notifEnabled());
    setPerm(notifPermission());
    setInbox(getInbox());
    const onEv = () => setInbox(getInbox());
    window.addEventListener("rn777-notif", onEv);
    return () => window.removeEventListener("rn777-notif", onEv);
  }, []);

  async function toggle() {
    if (!on) {
      const p = await requestNotifPermission();
      setPerm(p);
      if (p !== "granted") {
        setMsg("Browser notification blocked — allow notifications for this site in your browser settings, then turn it ON again.");
        return;
      }
      setNotifEnabled(true);
      setOn(true);
      setMsg("Notifications ON — balance add hole ar admin request ashle phone-e notification ashbe.");
      if ("serviceWorker" in navigator) {
        try {
          const reg = await navigator.serviceWorker.ready;
          await reg.showNotification("RN777 notifications ON", { body: "Balance add ba admin request ashle ekhane notification ashbe.", icon: "/icon-192.png" });
        } catch {}
      }
    } else {
      setNotifEnabled(false);
      setOn(false);
      setMsg("Notifications OFF.");
    }
  }

  const unread = inbox.filter((n) => !n.read).length;

  return (
    <div className={compact ? "notif-box notif-compact" : "notif-box"}>
      <div className="notif-row">
        <div>
          <strong>Notifications {on ? "ON" : "OFF"}</strong>
          <p className="muted" style={{ margin: "4px 0 0" }}>
            Balance add hole, Add Money / Withdraw approve hole, ar admin panel-e notun request ashle shathe shathe notification ashbe.
          </p>
          {perm === "denied" && <p className="lose" style={{ margin: "4px 0 0" }}>Browser-e notification block kora — site settings theke Allow korte hobe.</p>}
          {perm === "unsupported" && <p className="muted" style={{ margin: "4px 0 0" }}>Ei browser-e notification support kore na — inbox-e tao dekhte parben.</p>}
        </div>
        <button type="button" onClick={toggle} className={on ? "notif-toggle on" : "notif-toggle"} aria-pressed={on}>
          <span className="notif-knob" />
          <span className="notif-label">{on ? "ON" : "OFF"}</span>
        </button>
      </div>
      {msg && <p className="muted" style={{ margin: "8px 0 0" }}>{msg}</p>}
      {inbox.length > 0 && (
        <div className="notif-inbox">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>Notifications {unread > 0 ? `(${unread} new)` : ""}</strong>
            {unread > 0 && <button type="button" className="btn btn-secondary btn-sm" onClick={() => { markInboxRead(); setInbox(getInbox()); }}>Mark read</button>}
          </div>
          {inbox.slice(0, 5).map((n) => (
            <div key={n.id} className="notif-item" style={{ opacity: n.read ? 0.65 : 1 }}>
              <strong>{n.title}</strong>
              <span className="muted"> — {n.body}</span>
              <span className="muted" style={{ display: "block", fontSize: 12 }}>{new Date(n.at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
