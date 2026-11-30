"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { scrollVelocityNorm } from "@/lib/scrollVelocity";

/**
 * KineticDriver — big type reacts to scroll speed.
 *
 * Elements marked `data-kinetic` lean and stretch with the (eased) scroll
 * velocity, then settle back when scrolling stops:
 *   data-kinetic       vertical type: skewY + a slight vertical stretch
 *   data-kinetic="x"   horizontal marquees: skewX, leaning into the motion
 *
 * Put the attribute on a wrapper GSAP doesn't transform: this writes the
 * element's `transform` directly. One loop for the whole site; idle when the
 * page is still. Off for reduced motion.
 */
export default function KineticDriver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let els: HTMLElement[] = [];
    const collect = () => {
      els = Array.from(document.querySelectorAll<HTMLElement>("[data-kinetic]"));
    };
    collect();

    let last = 0;
    let resting = true;
    const tick = () => {
      const v = scrollVelocityNorm(36);
      if (Math.abs(v) < 0.004) {
        if (!resting) {
          els.forEach((el) => (el.style.transform = ""));
          resting = true;
        }
        last = 0;
        return;
      }
      // Pick up elements that mounted since (new route, lazy sections)
      if (resting) collect();
      resting = false;
      if (Math.abs(v - last) < 0.0015) return;
      last = v;
      const a = Math.abs(v);
      for (const el of els) {
        el.style.transform =
          el.dataset.kinetic === "x"
            ? `skewX(${(-v * 16).toFixed(3)}deg)`
            : `skewY(${(v * 4.5).toFixed(3)}deg) scaleY(${(1 + a * 0.16).toFixed(4)})`;
      }
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      els.forEach((el) => (el.style.transform = ""));
    };
  }, [pathname]);

  return null;
}
