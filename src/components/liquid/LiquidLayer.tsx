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

      renderer.render({
        blobs,
        time: clock,
        mouse: [mouse.x - box.left, mouse.y - box.top],
        // A gentle constant reach toward the cursor, stronger while it moves
        pull: fine && !reduced ? 10 + mouse.speed * 0.9 : 0,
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
