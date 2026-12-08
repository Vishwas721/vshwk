/**
 * "Meet me": the facts the cube on /about lands on, one per scroll step.
 * Every value comes from the site's own content. A fact whose value is null
 * is left out until it's filled in.
 */
export type Fact = {
  id: string;
  /** small label on the face and in the caption */
  label: string;
  /** what the face shows, set huge */
  value: string | null;
  /** the caption's sentence */
  detail: string;
  /** giant word behind the cube */
  word: string;
  /** page colour, cube face colour, face text colour */
  page: string;
  face: string;
  ink: string;
  /** true when `page` is dark (caption and word switch to light) */
  dark: boolean;
};

const ALL: Fact[] = [
  {
    id: "name",
    label: "Name",
    value: "VISHWAS K",
    detail: "AI & full-stack engineer. Hello, world.",
    word: "HELLO, WORLD",
    page: "#f0efeb",
    face: "#1338E6",
    ink: "#F3F6FF",
    dark: false,
  },
  {
    id: "born",
    label: "Born",
    value: "05.03.2006",
    detail: "5 March 2006.",
    word: "BORN",
    page: "#FF6A1A",
    face: "#1A0E05",
    ink: "#FF6A1A",
    dark: false,
  },
  {
    id: "college",
    label: "College",
    value: "REVA",
    detail: "B.Tech in Information Science & Engineering at REVA University, 2023 — 2027.",
    word: "B.TECH ISE",
    page: "#ffd955",
    face: "#302c1a",
    ink: "#ffd955",
    dark: false,
  },
  {
    id: "cgpa",
    label: "CGPA",
    // Fill in to show this face (e.g. "8.9")
    value: null,
    detail: "Cumulative grade point average at REVA University.",
    word: "CGPA",
    page: "#C2361F",
    face: "#F1EBDD",
    ink: "#C2361F",
    dark: true,
  },
  {
    id: "base",
    label: "Based in",
    value: "BENGALURU",
    detail: "Karnataka, India — on IST.",
    word: "INDIA",
    page: "#1D4ED8",
    face: "#f0efeb",
    ink: "#1D4ED8",
    dark: true,
  },
  {
    id: "hackathons",
    label: "Hackathons",
    value: "06",
    detail: "Microsoft, Google Cloud, Adobe India and more — finalist at Code Cubicle 5.0.",
    word: "HACKATHONS",
    page: "#F37021",
    face: "#0a0a0a",
    ink: "#F37021",
    dark: false,
  },
  {
    id: "projects",
    label: "Projects",
    value: "12",
    detail: "Twelve builds, each with its own case study on this site.",
    word: "PROJECTS",
    page: "#E0F4E8",
    face: "#13a874",
    ink: "#f0efeb",
    dark: false,
  },
  {
    id: "now",
    label: "Now building",
    value: "KRAMA",
    detail: "A tutorial engine that only keeps the steps it can prove.",
    word: "NOW",
    page: "#0A0716",
    face: "#FF4FD8",
    ink: "#0A0716",
    dark: true,
  },
];

export const FACTS = ALL.filter((f) => f.value !== null);

/** Screens of scroll per fact */
export const SCREENS_PER_FACT = 0.85;
export const STORY_SCREENS = FACTS.length * SCREENS_PER_FACT;

/** Shared with the canvas, mutated every frame (never rendered by React) */
export const meet = { s: 0, target: 0, mx: 0, my: 0, tx: 0, ty: 0, landed: 0, landAt: -10, clock: 0, drop: 0 };
