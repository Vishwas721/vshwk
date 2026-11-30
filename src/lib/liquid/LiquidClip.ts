import gsap from "gsap";
import { scrollVelocityNorm } from "@/lib/scrollVelocity";

/**
 * Liquid clip-paths for DOM wipes (project layers, page curtain).
 *
 * The edge undulates with the same waves as the WebGL liquid, surges while
 * the wipe moves fast, and wobbles harder with scroll speed. Fully hidden and
 * fully shown are plain values, so a resting layer costs nothing.
 */

export type Ellipse = { cx: number; cy: number; rx: number; ry: number };

// Uneven waves drifting at different speeds; `splash` adds choppy
// high ripples while the shape is moving fast
const wave = (a: number, t: number, s: number, splash: number) =>
  Math.sin(2 * a + t * 0.7 + s) * 0.42 +
  Math.sin(3 * a - t * 1.1 + s * 2) * 0.32 +
  Math.sin(5 * a + t * 1.6 + s * 3) * 0.22 +
  splash * (Math.sin(9 * a - t * 2.4 + s) * 0.2 + Math.sin(13 * a + t * 3.1 + s * 2) * 0.13);

/** Smooth closed wavy ellipse as an SVG path (quadratic spline through midpoints) */
export function liquidPath({ cx, cy, rx, ry }: Ellipse, t: number, amp: number, seed = 0, splash = 0, n = 120) {
  const xs = new Array<number>(n);
  const ys = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = amp * wave(a, t, seed, splash);
    xs[i] = cx + (rx + w) * Math.cos(a);
    ys[i] = cy + (ry + w) * Math.sin(a);
  }
  const mid = (i: number, j: number) => `${((xs[i] + xs[j]) / 2).toFixed(1)} ${((ys[i] + ys[j]) / 2).toFixed(1)}`;
  let d = `M${mid(n - 1, 0)}`;
  for (let i = 0; i < n; i++) {
    d += `Q${xs[i].toFixed(1)} ${ys[i].toFixed(1)} ${mid(i, (i + 1) % n)}`;
  }
  return `path("${d}Z")`;
}

type Options = {
  /** Shape at a given progress (0..1) for an element of size w×h */
  shape: (p: number, w: number, h: number) => Ellipse;
  /** Resting edge wobble in px */
  amp?: number;
  /** Extra wobble while the wipe moves fast */
  surge?: number;
  seed?: number;
};

/**
 * A clip whose `progress` (0 hidden → 1 fully shown) can be tweened by GSAP,
 * e.g. `tl.to(clip, { progress: 1 })`.
 */
export class LiquidClip {
  private p = 0;
  private lastP = 0;
  private rate = 0;
  private time = Math.random() * 10;
  private running = false;
  private reduced: boolean;

  constructor(private el: HTMLElement, private opts: Options) {
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.draw();
  }

  get progress() {
    return this.p;
  }

  set progress(v: number) {
    this.p = v;
    const moving = v > 0.0005 && v < 0.9995;
    if (moving && !this.running) {
      this.running = true;
      gsap.ticker.add(this.tick);
    }
    this.draw();
  }

  private tick = (_t: number, deltaMs: number) => {
    const dt = Math.max(deltaMs, 1) / 1000;
    if (!this.reduced) this.time += dt;
    const inst = Math.abs(this.p - this.lastP) / dt;
    this.lastP = this.p;
    this.rate += (inst - this.rate) * 0.2;
    this.draw();
    const moving = this.p > 0.0005 && this.p < 0.9995;
    if (!moving && this.rate < 0.01) {
      gsap.ticker.remove(this.tick);
      this.running = false;
      this.rate = 0;
    }
  };

  draw() {
    const { el, p } = this;
    if (p <= 0.0005) {
      el.style.clipPath = "circle(0px at 50% 50%)";
      return;
    }
    if (p >= 0.9995) {
      el.style.clipPath = "none";
      return;
    }
    const w = el.clientWidth;
    const h = el.clientHeight;
    const { amp = 18, surge = 30, seed = 0 } = this.opts;
    const live = this.reduced ? 0 : 1;
    const shape = this.opts.shape(p, w, h);
    // Small shapes wobble less, so a tiny circle never turns into a star
    const scale = Math.min(1, Math.min(shape.rx, shape.ry) / 260);
    const a = (amp * (1 + Math.abs(scrollVelocityNorm()) * 1.5) + surge * Math.min(this.rate, 1.2)) * live * scale;
    el.style.clipPath = liquidPath(shape, this.time, a, seed, Math.min(this.rate, 1.2) * live);
  }

  kill() {
    gsap.ticker.remove(this.tick);
    this.running = false;
  }
}

/** A circle growing from the centre until it covers the whole element */
export const growingCircle = (p: number, w: number, h: number): Ellipse => {
  const r = p * (Math.hypot(w, h) / 2 + 80);
  return { cx: w / 2, cy: h / 2, rx: r, ry: r };
};
