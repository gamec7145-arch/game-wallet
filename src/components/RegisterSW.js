"use client";
import { useEffect } from "react";

// Register the service worker so the site is installable
// (Add to Home Screen) and can show notifications.
export default function RegisterSW() {
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
