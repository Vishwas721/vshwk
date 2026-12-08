"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { LiquidRenderer, type Blob } from "@/lib/liquid/LiquidRenderer";

/**
 * LiquidCursor — a gooey drop that trails the mouse across the whole site.
 *
 * A chain of droplets follows the cursor at different lags; the liquid field
 * melts them together, so fast moves stretch it into a string that snaps back
 * into a drop. It swells over anything clickable and inverts whatever is
 * beneath it (difference blend), so it reads on every colour.
 *
 * Over the hero, the hero's own liquid grows droplets instead, so this one
 * steps aside there. Mouse/trackpad only; off for reduced motion.
 */
export default function LiquidCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const renderer = LiquidRenderer.create(canvas, 1);
    if (!renderer) return;

    const mouse = { x: -1e4, y: -1e4, in: false, hot: false, off: false, lastX: 0, lastY: 0, speed: 0 };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.in = true;
      const t = e.target as Element | null;
      mouse.hot = !!t?.closest?.("a, button, [role='link'], [role='button'], input, textarea, select, label");
      // Elements that draw their own cursor (data-cursor-off) hide this one
      mouse.off = !!t?.closest?.("[data-cursor-off]");
    };
    const onLeave = () => (mouse.in = false);
    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    const TRAIL = [
      { f: 0.5, r: 13 },
      { f: 0.32, r: 11 },
      { f: 0.22, r: 9 },
      { f: 0.15, r: 7.5 },
      { f: 0.1, r: 6 },
    ].map((d) => ({ ...d, x: -1e4, y: -1e4, cur: 0 }));

    // Hosts whose own liquid already reacts to the cursor
    const overLiquidHost = () => {
      for (const h of document.querySelectorAll<HTMLElement>("[data-liquid-on][data-liquid-cursor]")) {
        const r = h.getBoundingClientRect();
        if (mouse.x >= r.left && mouse.x <= r.right && mouse.y >= r.top && mouse.y <= r.bottom) return true;
      }
      return false;
    };

    let clock = 0;
    let idle = false;
    const blobs: Blob[] = [];
    const tick = (_t: number, deltaMs: number) => {
      clock += deltaMs / 1000;
      renderer.resize(window.innerWidth, window.innerHeight);

      const inst = Math.min(Math.hypot(mouse.x - mouse.lastX, mouse.y - mouse.lastY), 80);
      mouse.lastX = mouse.x;
      mouse.lastY = mouse.y;
      mouse.speed += (inst - mouse.speed) * 0.1;

      const show = mouse.in && !mouse.off && !overLiquidHost();
      blobs.length = 0;
      let any = false;
      TRAIL.forEach((d, i) => {
        const lead = i === 0 ? mouse : TRAIL[i - 1];
        if (d.x < -9e3) {
          d.x = lead.x;
          d.y = lead.y;
        }
        d.x += (lead.x - d.x) * d.f;
        d.y += (lead.y - d.y) * d.f;
        const grow = mouse.hot ? (i === 0 ? 3.2 : 1.6) : 1 + Math.min(mouse.speed, 40) / 60;
        const target = show ? d.r * grow : 0;
        d.cur += (target - d.cur) * 0.16;
        if (d.cur > 0.4) {
          any = true;
          blobs.push({ x: d.x, y: d.y, r: d.cur, color: [1, 1, 1], mess: 0 });
        }
      });

      if (!any) {
        if (!idle) renderer.clear();
        idle = true;
        return;
      }
      idle = false;
      renderer.render({ blobs, time: clock, mouse: [-1e4, -1e4], pull: 0, velocity: 0 });
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9995] h-screen w-screen mix-blend-difference"
    />
  );
}
