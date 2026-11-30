"use client";
import { useEffect, useRef } from "react";

// GoldDust — a live cinematic gold-particle field on a <canvas>.
// Particles rise, sway and twinkle (same feel as the RN777 promo opener).
// Pure code + canvas: no photos, no videos. Pauses when the tab is hidden.
export default function GoldDust({ count = 130, opacity = 1, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf = 0;
    let running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0;

    const resize = () => {
      const r = canvas.parentElement.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const P = Array.from({ length: count }, () => ({
      x: Math.random(), y: Math.random(),
      s: 0.6 + Math.random() * 2.4,
      v: 0.02 + Math.random() * 0.05,
      sway: 4 + Math.random() * 14,
      ph: Math.random() * Math.PI * 2,
      a: 0.35 + Math.random() * 0.6,
    }));
    let t = 0;
    const tick = () => {
      if (!running) return;
      t += 1 / 60;
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.v / 60; // rise (p.v is fraction of height per second)
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        const x = ((p.x * W) + p.sway * Math.sin(t * 0.7 + p.ph)) % W;
        const y = p.y * H;
        const tw = 0.55 + 0.45 * Math.sin(t * 1.6 + p.ph * 2);
        const alpha = Math.max(0, Math.min(1, p.a * tw)) * opacity;
        const r = p.s;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
        g.addColorStop(0, `rgba(255, 215, 90, ${alpha})`);
        g.addColorStop(1, "rgba(255, 215, 90, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(255, 236, 160, ${alpha})`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    const onVis = () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; raf = requestAnimationFrame(tick); }
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(tick);
    return () => {
      running = false; cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [count, opacity]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
