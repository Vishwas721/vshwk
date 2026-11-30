/**
 * Motion vocabulary — one curve for (almost) everything, so every element
 * decelerates the same way and transitions blend into each other.
 *
 * kurita:      starts slow, sprints through the middle, then a very long,
 *              gentle arrival (79% done at half time, 98% at 80%).
 * kuritaColor: softer — colour and opacity fades only.
 *
 * Use "none" only for scroll-scrubbed / pointer-follow motion.
 */
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

export const EASE = "kurita";
export const EASE_COLOR = "kuritaColor";

/** Same curves for CSS and framer-motion */
export const EASE_BEZIER = [0.44, 0.05, 0.17, 1] as const;
export const EASE_COLOR_BEZIER = [0.26, 0.16, 0.1, 1] as const;

/** Duration scale (seconds) */
export const DUR = {
  /** Most movement */
  base: 1,
  /** Slow settles, e.g. the untilt of a revealed line */
  full: 2,
  /** Hover and small UI */
  half: 0.5,
  /** Growing circles */
  circle: 1.2,
} as const;

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase);
  CustomEase.create(EASE, "M0,0 C0.44,0.05 0.17,1 1,1");
  CustomEase.create(EASE_COLOR, "M0,0 C0.26,0.16 0.1,1 1,1");
  gsap.defaults({ ease: EASE, duration: DUR.base });

  // Reduced motion: every timed animation (entrances, curtain, wipes catching
  // up with the scroll) runs 3x faster, so movement is brief instead of absent
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const applyRm = () => gsap.globalTimeline.timeScale(rm.matches ? 3 : 1);
  applyRm();
  rm.addEventListener("change", applyRm);
}
