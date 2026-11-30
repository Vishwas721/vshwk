"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { scrollVelocityNorm } from "@/lib/scrollVelocity";

/**
 * KineticLetters — moves every letter rendered by <KineticText>.
 *
 *  - Scrolling sends a wave through the letters: they bob and rock, harder
 *    the faster the page moves.
 *  - The cursor lifts and stretches the letters near it, like a finger
 *    pushing up through liquid type; they spring back as it leaves.
 *
 * One loop for the site; letters off screen are skipped and nothing is
 * written once everything has settled. Off for reduced motion.
 */
type Letter = { el: HTMLElement; i: number; x: number; y: number; ty: number; rot: number; sy: number };

export default function KineticLetters() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let letters: Letter[] = [];
    // Letter centres in page coordinates (re-measured regularly: entrances
    // and layout changes move them)
    const measure = () => {
      const sx = window.scrollX;
      const sy = window.scrollY;
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-kinetic-chars] .kc"));
      const prev = new Map(letters.map((l) => [l.el, l]));
      letters = els.map((el, i) => {
        const r = el.getBoundingClientRect();
        const old = prev.get(el);
        return {
          el,
          i,
          x: r.left + r.width / 2 + sx,
          y: r.top + r.height / 2 + sy - (old?.ty ?? 0),
          ty: old?.ty ?? 0,
          rot: old?.rot ?? 0,
          sy: old?.sy ?? 1,
        };
      });
    };
    measure();

    const mouse = { x: -1e4, y: -1e4 };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    if (fine) window.addEventListener("mousemove", onMove, { passive: true });

    let clock = 0;
    let frame = 0;
    let settled = true;
    const R = 190;
    const tick = (_t: number, deltaMs: number) => {
      clock += deltaMs / 1000;
      if (++frame % 20 === 0) measure();
      const v = scrollVelocityNorm(30);
      const sx = window.scrollX;
      const sy = window.scrollY;
      const vh = window.innerHeight;
      let moving = false;

      for (const l of letters) {
        const cy = l.y - sy;
        if (cy < -300 || cy > vh + 300) continue;
        const cx = l.x - sx;
        const phase = l.i * 0.55 + clock * 7;
        let ty = v * 24 * Math.sin(phase);
        let rot = v * 7 * Math.cos(phase);
        let sY = 1 + Math.abs(v) * 0.12;
        const dx = mouse.x - cx;
        const dy = mouse.y - cy;
        const d = Math.hypot(dx, dy);
        if (d < R) {
          const f = (1 - d / R) ** 2;
          ty -= f * 38;
          sY += f * 0.32;
          rot -= Math.sign(dx) * f * 9;
        }
        // springy follow
        l.ty += (ty - l.ty) * 0.2;
        l.rot += (rot - l.rot) * 0.2;
        l.sy += (sY - l.sy) * 0.2;
        const active = Math.abs(l.ty) > 0.05 || Math.abs(l.rot) > 0.02 || Math.abs(l.sy - 1) > 0.001;
        if (active || !settled) {
          l.el.style.transform = active
            ? `translateY(${l.ty.toFixed(2)}px) rotate(${l.rot.toFixed(2)}deg) scaleY(${l.sy.toFixed(3)})`
            : "";
        }
        if (active) moving = true;
      }
      settled = !moving;
    };
    gsap.ticker.add(tick);
    window.addEventListener("resize", measure);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", measure);
      letters.forEach((l) => (l.el.style.transform = ""));
    };
  }, [pathname]);

  return null;
}
