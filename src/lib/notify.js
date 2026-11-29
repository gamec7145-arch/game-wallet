// Notifications for RN777.
// - Preference is stored in localStorage ("rn777_notifications").
// - When ON and the browser granted permission, events show as a real
//   phone notification (Notification API / service worker).
// - Everything also lands in an in-app inbox ("rn777_notif_inbox") so
//   nothing is lost when the browser blocks the popup.
// NOTE (honest limit): this is a web app, not a native APK. A phone
// notification can only fire while the site / service worker is alive
// in that browser. True cross-phone push (admin's phone buzzing the
// second a user submits, even with the site closed) needs a push server
// + VAPID keys — that is the next step if the user wants it. What is
// built here: toggle + permission + instant in-browser alerts + inbox,
// plus polling on Account (balance added / deposit approved) and Admin (new request).
// NOTE: there is NO signup bonus in RN777 — every new account starts at 0.
// "notifyBonus" below only fires when balance is added by admin or by an
// approved deposit, so its title must not say "Bonus" either.
const PREF_KEY = "rn777_notifications";
const INBOX_KEY = "rn777_notif_inbox";

export function notifEnabled() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(PREF_KEY) === "on";
}

export function setNotifEnabled(on) {
  if (typeof window === "undefined") return false;
  window.localStorage.setItem(PREF_KEY, on ? "on" : "off");
  return on;
}

export function notifPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function requestNotifPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  try {
    const p = await Notification.requestPermission();
    return p;
  } catch {
    return Notification.permission;
  }
}

export function getInbox() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(INBOX_KEY) || "[]");
  } catch {
    return [];
  }
}

export function pushToInbox(title, body, url) {
  if (typeof window === "undefined") return;
  const list = getInbox();
  list.unshift({ id: Date.now() + Math.random().toString(36).slice(2, 6), title, body, url: url || "/", at: new Date().toISOString(), read: false });
  window.localStorage.setItem(INBOX_KEY, JSON.stringify(list.slice(0, 30)));
  window.dispatchEvent(new Event("rn777-notif"));
}

export function markInboxRead() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(INBOX_KEY, JSON.stringify(getInbox().map((n) => ({ ...n, read: true }))));
  window.dispatchEvent(new Event("rn777-notif"));
}

// Show a notification now (if enabled + permitted). Always saves to inbox.
export async function sendNotification(title, body, url) {
  pushToInbox(title, body, url);
  if (!notifEnabled()) return false;
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;
  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, { body, icon: "/icon.svg", badge: "/icon.svg", data: { url: url || "/" } });
    } else {
      new Notification(title, { body, icon: "/icon.svg" });
    }
    return true;
  } catch {
    try { new Notification(title, { body }); return true; } catch { return false; }
  }
}

// Convenience events used around the app.
export const notifyBonus = (amount) =>
  sendNotification("Balance add hoise", `৳${amount} added to your balance.`, "/account");
export const notifyDepositApproved = (amount) =>
  sendNotification("Add Money approved", `৳${amount} added to your balance.`, "/account");
export const notifyWithdrawalApproved = (amount) =>
  sendNotification("Withdraw approved", `৳${amount} sent — check your ${""}account.`, "/account");
export const notifyAdminRequest = (kind, who, amount) =>
  sendNotification(
    `New ${kind} request`,
    `${who} — ৳${amount}. Open Admin Panel to approve.`,
    "/admin"
  );
