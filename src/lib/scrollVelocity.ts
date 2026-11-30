/**
 * Shared, smoothed scroll velocity (px per frame from Lenis, eased).
 *
 * SmoothScrollProvider feeds raw Lenis velocity in; the liquid and the kinetic
 * type read the eased value every frame. Kept outside React on purpose: it
 * changes every frame and nothing should re-render because of it.
 */
let raw = 0;
let eased = 0;

export function feedScrollVelocity(v: number) {
  raw = Number.isFinite(v) ? v : 0;
}

/** Call once per frame (gsap.ticker). Eases toward the raw value. */
export function stepScrollVelocity() {
  eased += (raw - eased) * 0.12;
  // Lenis stops reporting when scrolling ends: let the value decay to rest
  raw *= 0.9;
  if (Math.abs(eased) < 0.001) eased = 0;
}

/** Eased velocity in px/frame (signed: + is scrolling down) */
export function scrollVelocity() {
  return eased;
}

/** Eased velocity squashed into -1..1 */
export function scrollVelocityNorm(scale = 40) {
  return Math.max(-1, Math.min(1, eased / scale));
}
