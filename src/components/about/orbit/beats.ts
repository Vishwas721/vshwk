/**
 * The /about story beats, shared by the 3D scene and the caption beside it.
 * `at` is seconds after the page lands. Every line comes from the site's own
 * content (the about page, the events list and the project data).
 */
export const BEATS = [
  { id: "seed", at: 0.2, kicker: "2023", title: "One seed.", body: "Information Science & Engineering at REVA University, Bengaluru." },
  { id: "ignite", at: 1.9, kicker: "Summer of '24", title: "Found something.", body: "Started programming — later than most — and kept going every day." },
  { id: "moons", at: 3.7, kicker: "06 hackathons", title: "Tested in public.", body: "Microsoft, Google Cloud, Adobe India and more — finalist at Code Cubicle 5.0." },
  { id: "projects", at: 5.5, kicker: "12 projects", title: "Things that run.", body: "Clinical AI, civic platforms, agents, maps — each one is on this site." },
  { id: "now", at: 7.6, kicker: "Now", title: "Building Krama.", body: "A tutorial engine that only keeps the steps it can prove." },
] as const;

export const STORY_END = 9.4;

/** Mutable state shared with the canvas (never rendered by React) */
export type OrbitState = {
  /** story time, seconds since the page landed */
  t: number;
  /** free-running clock for idle motion */
  clock: number;
  running: boolean;
  /** cursor, -1..1, eased (mx, my) toward its target (tx, ty) */
  mx: number;
  my: number;
  tx: number;
  ty: number;
  hover: number;
  /** cursor in client pixels (for picking) */
  cx: number;
  cy: number;
  onHover?: (i: number) => void;
  onOpen?: (i: number) => void;
};

/** The one live story (a single /about page at a time); mutated every frame */
export const orbit: OrbitState = { t: 0, clock: 0, running: false, mx: 0, my: 0, tx: 0, ty: 0, hover: -1, cx: -1e4, cy: -1e4 };
