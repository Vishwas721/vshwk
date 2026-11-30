/**
 * Landing-page colour palettes. One is picked at random on every visit
 * (never the same as the visitor's previous one) and applied as CSS variables
 * before first paint, so the bubbles, the about intro, the projects backdrop,
 * the "about me" card and the contact bubble all change together.
 *
 * Pairings follow classic colour harmonies (complementary, split-complementary,
 * triadic). Every palette is contrast-checked:
 *   white headline on primary ≥ 2.0 (large display type, matches the original),
 *   dark logo (#302c1a) on primary ≥ 3.2, ink on primary ≥ 3,
 *   cardInk on card ≥ 3.
 */
export interface Palette {
  name: string;
  /** Big bubble, about-intro background, projects backdrop */
  primary: string;
  /** Small bubble */
  secondary: string;
  /** Deep shade of primary: about-intro text */
  ink: string;
  /** "About me" card and contact bubble */
  card: string;
  /** Text on the card and in the contact section */
  cardInk: string;
}

export const PALETTES: Palette[] = [
  { name: "Lagoon & Sunbeam", primary: "#55b1ff", secondary: "#ffd955", ink: "#0d4c82", card: "#ffabb7", cardInk: "#c21e4c" },
  { name: "Tangerine & Lilac", primary: "#ff7a45", secondary: "#c9b6ff", ink: "#6b1f00", card: "#b8f2e6", cardInk: "#0d6152" },
  { name: "Matcha & Peach", primary: "#5fae6f", secondary: "#ffc2a1", ink: "#173d20", card: "#ffe58f", cardInk: "#7a4f00" },
  { name: "Cobalt & Citrus", primary: "#4f6bff", secondary: "#d4ff3a", ink: "#0f1d6e", card: "#ffb3d1", cardInk: "#a3124f" },
  { name: "Coral & Mint", primary: "#ff6b6b", secondary: "#9ef0d0", ink: "#6b1010", card: "#ffe8a3", cardInk: "#7a5600" },
  { name: "Ultraviolet & Marigold", primary: "#8b6dff", secondary: "#ffb000", ink: "#25106b", card: "#a8ecff", cardInk: "#005466" },
  { name: "Teal & Blush", primary: "#1fa39a", secondary: "#ffc4d0", ink: "#063f3b", card: "#ffd59e", cardInk: "#7a4200" },
  { name: "Vermilion & Sky", primary: "#f0573a", secondary: "#9fd8ff", ink: "#5e1205", card: "#fff0a8", cardInk: "#6e5700" },
  { name: "Forest & Lemon", primary: "#3a9a63", secondary: "#f4e04d", ink: "#0b3520", card: "#ffb8a8", cardInk: "#8c2410" },
  { name: "Magenta & Lime", primary: "#e0449f", secondary: "#c6f432", ink: "#5e0b38", card: "#a9d8ff", cardInk: "#0a4478" },
  { name: "Ocean & Apricot", primary: "#3388dd", secondary: "#ffb77a", ink: "#0a2f5c", card: "#d7c4ff", cardInk: "#43238a" },
  { name: "Plum & Saffron", primary: "#ad66cc", secondary: "#ffc93c", ink: "#33104a", card: "#b9f3d8", cardInk: "#106142" },
  { name: "Rust & Sage", primary: "#d0603f", secondary: "#b7d3a8", ink: "#4f170c", card: "#f9e2b2", cardInk: "#6b480f" },
  { name: "Aqua & Grape", primary: "#19aec2", secondary: "#b49cff", ink: "#044049", card: "#ffd6a5", cardInk: "#7a3d00" },
  { name: "Cherry & Butter", primary: "#e84855", secondary: "#ffe08a", ink: "#5e0b13", card: "#a8dadc", cardInk: "#164f52" },
  { name: "Indigo & Peach", primary: "#7272ea", secondary: "#ffb4a2", ink: "#17175e", card: "#caffbf", cardInk: "#255c18" },
  { name: "Jade & Rose", primary: "#13a874", secondary: "#ff9eb5", ink: "#003d27", card: "#fdf0a6", cardInk: "#6b5c00" },
  { name: "Electric & Flame", primary: "#3d85ff", secondary: "#ff8f3d", ink: "#0a2a6e", card: "#e2c6ff", cardInk: "#4f1ca3" },
  { name: "Pumpkin & Teal", primary: "#f28c28", secondary: "#4fd1c5", ink: "#5c2a00", card: "#ffd1e8", cardInk: "#8c1443" },
  { name: "Berry & Sorbet", primary: "#de5288", secondary: "#ffcc80", ink: "#520a26", card: "#b3e5fc", cardInk: "#014a85" },
  { name: "Olive & Cream", primary: "#7a8f2e", secondary: "#ffe9a8", ink: "#262f0b", card: "#ffc6b8", cardInk: "#7d2716" },
  { name: "Flamingo & Gold", primary: "#ff5c8a", secondary: "#ffd23f", ink: "#6b0c2c", card: "#a0e7e5", cardInk: "#0c5250" },
  { name: "Lagoon & Coral", primary: "#00a6d6", secondary: "#ffb3a1", ink: "#00374a", card: "#ffe99e", cardInk: "#6b5200" },
  { name: "Mango & Iris", primary: "#ff9f1c", secondary: "#a5a6ff", ink: "#5e3000", card: "#cbf3f0", cardInk: "#175c56" },
  { name: "Grass & Sky", primary: "#4cae55", secondary: "#8ecdf7", ink: "#173f1a", card: "#fff3b0", cardInk: "#6b5300" },
  { name: "Lavender & Tomato", primary: "#8f7dff", secondary: "#ff6f59", ink: "#241a73", card: "#d8f3dc", cardInk: "#1b5e2c" },
  { name: "Seafoam & Raspberry", primary: "#20b2aa", secondary: "#ff7aa2", ink: "#073f3c", card: "#fff1c1", cardInk: "#6e5400" },
];

const STORAGE_KEY = "vk-palette";
export const PALETTE_EVENT = "vk:palette";

const VARS: [keyof Palette, string][] = [
  ["primary", "--pal-primary"],
  ["secondary", "--pal-secondary"],
  ["ink", "--pal-ink"],
  ["card", "--pal-card"],
  ["cardInk", "--pal-card-ink"],
];

/**
 * Inline <head> script: runs before first paint, picks a palette different
 * from the visitor's last one and writes the CSS variables on <html>.
 */
export const paletteInitScript = `(function(){try{
var P=${JSON.stringify(PALETTES.map((p) => VARS.map(([k]) => p[k])))};
var N=${JSON.stringify(PALETTES.map((p) => p.name))};
var V=${JSON.stringify(VARS.map(([, v]) => v))};
var last=-1;try{last=parseInt(localStorage.getItem("${STORAGE_KEY}"),10);}catch(e){}
var i=Math.floor(Math.random()*P.length);
if(P.length>1&&i===last){i=(i+1+Math.floor(Math.random()*(P.length-1)))%P.length;}
try{localStorage.setItem("${STORAGE_KEY}",String(i));}catch(e){}
var s=document.documentElement.style;for(var k=0;k<V.length;k++){s.setProperty(V[k],P[i][k]);}
s.setProperty("--pal-name",JSON.stringify(N[i]));
document.documentElement.setAttribute("data-palette",String(i));
}catch(e){}})();`;

/** Index of the palette currently applied (0 = the original look) */
export function currentPaletteIndex(): number {
  if (typeof document === "undefined") return 0;
  const i = parseInt(document.documentElement.dataset.palette ?? "0", 10);
  return Number.isFinite(i) && PALETTES[i] ? i : 0;
}

/** Writes a palette's variables on <html> (callers may tween instead) */
export function setPaletteIndex(i: number) {
  const root = document.documentElement;
  VARS.forEach(([k, v]) => root.style.setProperty(v, PALETTES[i][k]));
  root.style.setProperty("--pal-name", JSON.stringify(PALETTES[i].name));
  root.dataset.palette = String(i);
  try {
    localStorage.setItem(STORAGE_KEY, String(i));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(PALETTE_EVENT));
}

/** Variable name / value pairs for a palette, for tweening with GSAP */
export function paletteVars(i: number): Record<string, string> {
  return Object.fromEntries(VARS.map(([k, v]) => [v, PALETTES[i][k]]));
}

/** A random palette index different from the current one */
export function nextRandomPalette(current: number): number {
  if (PALETTES.length < 2) return current;
  return (current + 1 + Math.floor(Math.random() * (PALETTES.length - 1))) % PALETTES.length;
}
