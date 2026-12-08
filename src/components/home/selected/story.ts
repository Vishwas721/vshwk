/**
 * "The table turns": the Selected Projects story.
 *
 * One pinned section, scroll progress p in 0..1:
 *   0 → INTRO           the turntable spins into place under "Selected work"
 *   then 3 chapters     each SPAN long, three beats: problem → machine → proof
 *   OUTRO → 1           the table pulls away, the page washes into the next section
 *
 * Both the 3D scene and the DOM overlay read the same numbers from here.
 */

export const INTRO = 0.07;
export const SPAN = 0.29;
export const OUTRO = INTRO + 3 * SPAN; // 0.94

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Where a chapter's local story is, 0..3 (one unit per beat) */
export const chapterT = (p: number, k: number) => clamp01((p - (INTRO + k * SPAN)) / SPAN) * 3;

/** Chapter boundaries, where the table turns */
export const TURNS = [INTRO + SPAN, INTRO + 2 * SPAN];

/** Scroll windows of the colour floods: intro→01, 01→02, 02→03, 03→outro */
export const FLOODS: [number, number][] = [
  [INTRO - 0.05, INTRO + 0.004],
  [TURNS[0] - 0.035, TURNS[0] + 0.035],
  [TURNS[1] - 0.035, TURNS[1] + 0.035],
  [OUTRO - 0.004, OUTRO + 0.045],
];

/** 0 intro … 4 outro, fractional while a flood is under way */
export const floodIndex = (p: number) => FLOODS.reduce((n, [a, b]) => n + smooth(a, b, p), 0);

/** Scroll stops for settling: the intro, the middle of each beat, the outro */
export const STOPS = [
  0,
  ...[0, 1, 2].flatMap((k) => [0, 1, 2].map((b) => INTRO + k * SPAN + ((b + 0.5) * SPAN) / 3)),
  OUTRO + 0.05,
];

/** Which chapter (-1 intro, 3 outro) and beat a progress value falls in */
export function locate(p: number) {
  if (p < INTRO - 0.02) return { chapter: -1, beat: 0, within: p / INTRO };
  if (p >= OUTRO) return { chapter: 3, beat: 0, within: (p - OUTRO) / (1 - OUTRO) };
  const k = Math.min(2, Math.max(0, Math.floor((p - INTRO) / SPAN)));
  const t = chapterT(p, k);
  const beat = Math.min(2, Math.floor(t));
  return { chapter: k, beat, within: t - beat };
}

export type Beat = { label: string; title: string; body: string; stat?: { value: string; label: string } };

export type Chapter = {
  slug: string;
  name: string;
  kicker: string;
  when: string;
  bg: string;
  ink: string;
  accent: string;
  /** Colour of the case-file drawer */
  beats: [Beat, Beat, Beat];
};

export const CHAPTERS: Chapter[] = [
  {
    slug: "summaid",
    name: "SummAID",
    kicker: "AI clinical intelligence",
    when: "Nov — Dec 2025",
    bg: "#1338E6",
    ink: "#F3F6FF",
    accent: "#F2B134",
    beats: [
      {
        label: "The problem",
        title: "A patient's history is a pile, not a page.",
        body: "Clinicians lose time reading long, multi-report histories — and cloud LLMs are off the table for protected health data.",
      },
      {
        label: "The machine",
        title: "Nothing leaves the hospital.",
        body: "Reports are parsed, encrypted with pgcrypto and embedded into pgvector. A local Llama 3 reads them through hybrid retrieval, on-premise.",
      },
      {
        label: "The proof",
        title: "One summary. Every line cites its source.",
        body: "Journey, status and plan are generated in parallel, schema-checked and filtered for stale items — each claim opens the PDF at the passage.",
        stat: { value: "85/86", label: "QA test cases passed" },
      },
    ],
  },
  {
    slug: "krama",
    name: "Krama",
    kicker: "Verified UI tutorial engine",
    when: "Oct 2026 — now",
    bg: "#0A0716",
    ink: "#F4F1FF",
    accent: "#FF4FD8",
    beats: [
      {
        label: "The problem",
        title: "Tutorials go stale. AI video invents buttons.",
        body: "Screen recordings age with every redesign, and generated video hallucinates interfaces — useless when someone has to click the exact button.",
      },
      {
        label: "The machine",
        title: "An agent clicks the real app, one action at a time.",
        body: "A human approves the outline, then Playwright drives an isolated Chromium: look at the page, act once, verify what actually changed.",
      },
      {
        label: "The proof",
        title: "Only proven steps make the tutorial.",
        body: "URL and DOM, then ARIA, then network — a step counts only at 0.8 confidence with real evidence. Built as a duo; I own the backend.",
        stat: { value: "9/10", label: "on the reliability gate" },
      },
    ],
  },
  {
    slug: "nagarikone",
    name: "NagarikOne",
    kicker: "Civic governance platform",
    when: "Sep — Nov 2025",
    bg: "#FF6A1A",
    ink: "#1A0E05",
    accent: "#1D4ED8",
    beats: [
      {
        label: "The problem",
        title: "The same pothole, reported again and again.",
        body: "Civic complaints arrive unstructured, duplicated and in any language — and tracking which department owns them is manual.",
      },
      {
        label: "The machine",
        title: "Gemini reads it. PostGIS merges the repeats.",
        body: "Text and photo are classified separately and must agree. Anything nearby in the same category within 24 hours becomes an upvote, not a new ticket.",
      },
      {
        label: "The proof",
        title: "Routed to the right department, on the clock.",
        body: "Admins set an SLA, departments resolve with a proof photo and climb a live leaderboard — bonus points for beating the deadline.",
        stat: { value: "+25", label: "points inside the SLA" },
      },
    ],
  },
];

/** Shared between the DOM overlay and the 3D scene (mutated every frame, never rendered) */
export type StoryState = { p: number; target: number; mouseX: number; mouseY: number; mobile: boolean };
