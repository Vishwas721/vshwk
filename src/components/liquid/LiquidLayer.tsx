"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { LiquidRenderer, MAX_BLOBS, type Blob } from "@/lib/liquid/LiquidRenderer";
import { scrollVelocityNorm } from "@/lib/scrollVelocity";

/**
 * LiquidLayer — renders the `[data-liquid]` shapes of its parent as liquid.
 *
 * The DOM shapes stay where they are and keep every animation (entrances,
 * parallax, scroll scaling); they only turn invisible once WebGL is running
 * (the parent gets `data-liquid-on`). Each frame the layer reads their boxes
 * and colours and draws them as one merging, undulating liquid. Without
 * WebGL nothing changes: the DOM shapes simply stay visible.
 *
 * Shapes are drawn in DOM order (later ones on top), like the DOM itself.
 *
 * `fixed`: the canvas covers the viewport instead of the parent. For parents
 * much taller than the screen (pinned sections), where a parent-sized canvas
 * would be huge. It only shows while the parent is on screen.
 */
export default function LiquidLayer({ className = "", fixed = false }: { className?: string; fixed?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const renderer = LiquidRenderer.create(canvas, dpr);
    if (!renderer) return;
    host.setAttribute("data-liquid-on", "");

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Cursor (viewport px) and its eased speed
    const mouse = { x: -1e4, y: -1e4, speed: 0, lastX: 0, lastY: 0 };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    if (fine) window.addEventListener("mousemove", onMove, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      canvas.style.visibility = visible ? "" : "hidden";
    });
    io.observe(host);

    const parse = (c: string): [number, number, number] => {
      const m = c.match(/[\d.]+/g);
      if (!m || m.length < 3) return [0, 0, 0];
      return [+m[0] / 255, +m[1] / 255, +m[2] / 255];
    };

    let lost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      host.removeAttribute("data-liquid-on");
    };
    canvas.addEventListener("webglcontextlost", onLost);

    // Hosts marked data-liquid-cursor grow a trail of droplets behind the
    // cursor; they merge into the shapes when they get close
    const droplets = fine && !reduced && host.hasAttribute("data-liquid-cursor");
    const TRAIL = [
      { f: 0.42, r: 30 },
      { f: 0.26, r: 23 },
      { f: 0.17, r: 17 },
      { f: 0.11, r: 12 },
    ].map((d) => ({ ...d, x: -1e4, y: -1e4, cur: 0 }));

    let clock = 0;
    const blobs: Blob[] = [];
    const tick = (_t: number, deltaMs: number) => {
      if (!visible || lost) return;
      clock += (deltaMs / 1000) * (reduced ? 0.15 : 1);

      const box = canvas.getBoundingClientRect();
      renderer.resize(box.width, box.height);

      blobs.length = 0;
      host.querySelectorAll<HTMLElement>("[data-liquid]").forEach((el) => {
        if (blobs.length >= MAX_BLOBS) return;
        const r = el.getBoundingClientRect();
        if (r.width < 1) return;
        blobs.push({
          x: r.left + r.width / 2 - box.left,
          y: r.top + r.height / 2 - box.top,
          r: r.width / 2,
          color: parse(getComputedStyle(el).backgroundColor),
        });
      });

      const dx = mouse.x - mouse.lastX;
      const dy = mouse.y - mouse.lastY;
      mouse.lastX = mouse.x;
      mouse.lastY = mouse.y;
      const inst = Math.min(Math.hypot(dx, dy), 80);
      mouse.speed += (inst - mouse.speed) * 0.08;

      const mx = mouse.x - box.left;
      const my = mouse.y - box.top;
      if (droplets && blobs.length) {
        const inside = mx > -40 && my > -40 && mx < box.width + 40 && my < box.height + 40;
        // Droplets wear the colour of the shape nearest to the cursor
        let near = blobs[0];
        let nd = Infinity;
        for (const b of blobs) {
          const d = Math.hypot(mx - b.x, my - b.y) - b.r;
          if (d < nd) {
            nd = d;
            near = b;
          }
        }
        TRAIL.forEach((d, i) => {
          const lead = i === 0 ? { x: mx, y: my } : TRAIL[i - 1];
          if (d.x < -9e3) {
            d.x = lead.x;
            d.y = lead.y;
          }
          d.x += (lead.x - d.x) * d.f;
          d.y += (lead.y - d.y) * d.f;
          // swell a little with speed, vanish when the cursor leaves
          const target = inside ? d.r * (1 + Math.min(mouse.speed, 40) / 50) : 0;
          d.cur += (target - d.cur) * 0.12;
          if (d.cur > 0.5 && blobs.length < MAX_BLOBS) {
            blobs.push({ x: d.x, y: d.y, r: d.cur, color: near.color, mess: 0 });
          }
        });
      }

      renderer.render({
        blobs,
        time: clock,
        mouse: [mx, my],
        // The edge always leans toward the cursor and is dragged out while it moves
        pull: fine && !reduced ? Math.min(28 + mouse.speed * 3.2, 170) : 0,
        velocity: reduced ? 0 : scrollVelocityNorm(),
      });
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      window.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("webglcontextlost", onLost);
      host.removeAttribute("data-liquid-on");
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none ${fixed ? "fixed left-0 top-0 h-screen w-screen" : "absolute inset-0 h-full w-full"} ${className}`}
    />
  );
}
