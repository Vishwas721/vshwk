"use client";

import React, { useEffect, useRef, useState } from "react";
import type { MotifKind, ProjectTheme } from "@/data/projects";
import s from "./motifs.module.css";

interface ProjectMotifProps {
  kind: MotifKind;
  theme: ProjectTheme;
  /** Freeze animations (thumbnails, idle cards) */
  still?: boolean;
  className?: string;
  title?: string;
}

/**
 * ProjectMotif — one animated SVG illustration per project, built from what
 * the project actually does. SVG + CSS/SMIL animation, themed through CSS
 * variables so it works as hero art, card art or thumbnail.
 *
 * Animated SVG re-runs style + layout every frame, so a motif only plays while
 * it is on screen and not `still` (several playing at once made phone
 * scrolling stutter).
 */
export default function ProjectMotif({ kind, theme, still = false, className = "", title }: ProjectMotifProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(false);
  const playing = inView && !still;

  // Track visibility (with a margin so motifs are already running as they scroll in)
  useEffect(() => {
    const el = svgRef.current;
    if (!el || still) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, [still]);

  // SMIL motion (animateMotion) isn't paused by CSS
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    if (playing) el.unpauseAnimations();
    else el.pauseAnimations();
  }, [playing]);

  const vars = {
    "--ink": theme.ink,
    "--muted": theme.muted,
    "--accent": theme.accent,
    "--accent2": theme.accent2,
    "--bg": theme.bg,
    "--surface": theme.surface,
  } as React.CSSProperties;

  const Art = MOTIFS[kind];
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 400"
      className={`${s.root} ${playing ? "" : s.still} ${className}`}
      style={vars}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      preserveAspectRatio="xMidYMid meet"
    >
      <Art />
    </svg>
  );
}

const css = (v: Record<string, string>) => v as React.CSSProperties;

/* ── 01 SummAID: report pages → cited summary card ── */
function SummAID() {
  const pages = [
    { x: 40, y: 70, r: "-7deg", hl: 2 },
    { x: 62, y: 150, r: "4deg", hl: 4 },
    { x: 36, y: 232, r: "-3deg", hl: 1 },
  ];
  return (
    <g>
      {pages.map((p, i) => (
        <g key={i} className={s.pageFloat} style={css({ "--r": p.r, animationDelay: `${i * 0.6}s` })}>
          <rect x={p.x} y={p.y} width="118" height="86" rx="6" fill="var(--surface)" stroke="var(--muted)" strokeOpacity="0.35" />
          {[0, 1, 2, 3, 4, 5].map((l) => (
            <rect
              key={l}
              x={p.x + 12}
              y={p.y + 14 + l * 11}
              width={l === p.hl ? 80 : 94 - (l % 3) * 14}
              height="4"
              rx="2"
              fill={l === p.hl ? "var(--accent2)" : "var(--muted)"}
              className={l === p.hl ? s.citeMark : undefined}
              opacity={l === p.hl ? 1 : 0.3}
            />
          ))}
        </g>
      ))}
      <g>
        <rect x="236" y="96" width="132" height="208" rx="10" fill="var(--accent)" />
        <circle cx="254" cy="116" r="4" fill="var(--surface)" />
        {[0, 1, 2].map((l) => (
          <g key={l}>
            <rect x="252" y={146 + l * 46} width="100" height="5" rx="2.5" fill="var(--surface)" opacity="0.95" />
            <rect x="252" y={158 + l * 46} width="72" height="5" rx="2.5" fill="var(--surface)" opacity="0.55" />
          </g>
        ))}
      </g>
      {[
        "M248 148 C 200 148, 190 92, 140 92",
        "M248 194 C 196 194, 200 200, 162 208",
        "M248 240 C 190 240, 170 260, 128 255",
      ].map((d, i) => (
        <path key={i} d={d} pathLength={1} fill="none" stroke="var(--accent2)" strokeWidth="2" className={s.draw} style={{ animationDelay: `${i * 0.35}s` }} />
      ))}
    </g>
  );
}

/* ── 02 Privex: screen with secrets being redacted ── */
function Privex() {
  const lines = [
    { y: 108, words: [["const", 46], ["user", 40], ["=", 12], ["'vishwas'", 70]] },
    { y: 140, words: [["API_KEY", 62, 1], ["=", 12], ["sk-9f2a…", 96, 1]] },
    { y: 172, words: [["db.connect(", 92], ["host", 38]] },
    { y: 204, words: [["password:", 74, 1], ["hunter2!", 70, 1]] },
    { y: 236, words: [["// meeting", 82], ["live", 40]] },
    { y: 268, words: [["SECRET_TOKEN", 102, 1], ["=", 12], ["ghp_x…", 64, 1]] },
  ] as const;
  return (
    <g>
      <rect x="48" y="62" width="304" height="260" rx="12" fill="var(--surface)" stroke="var(--accent)" strokeOpacity="0.35" />
      <circle cx="68" cy="80" r="4" fill="var(--accent)" opacity="0.8" />
      <circle cx="82" cy="80" r="4" fill="var(--muted)" opacity="0.5" />
      <circle cx="96" cy="80" r="4" fill="var(--muted)" opacity="0.5" />
      {lines.map((line, li) => {
        let x = 70;
        return (
          <g key={li}>
            {line.words.map((w, wi) => {
              const [, width, secret] = w as readonly [string, number, number?];
              const el = (
                <g key={wi}>
                  <rect x={x} y={line.y} width={width} height="8" rx="2" fill={secret ? "var(--accent)" : "var(--muted)"} opacity={secret ? 0.9 : 0.35} />
                  {secret ? (
                    <rect x={x - 3} y={line.y - 5} width={width + 6} height="18" rx="2" fill="#000" className={s.redact} style={{ animationDelay: `${li * 0.12}s` }} />
                  ) : null}
                </g>
              );
              x += width + 10;
              return el;
            })}
          </g>
        );
      })}
      <g className={s.scan}>
        <rect x="48" y="92" width="304" height="2" fill="var(--accent)" />
        <rect x="48" y="72" width="304" height="20" fill="var(--accent)" opacity="0.08" />
      </g>
      <path d="M200 330 l22 8 v14 c0 12 -10 20 -22 26 c-12 -6 -22 -14 -22 -26 v-14 z" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
      <path d="M190 352 l7 7 l14 -14" fill="none" stroke="var(--accent)" strokeWidth="2.5" pathLength={1} className={s.draw} />
    </g>
  );
}

/* ── 03 NagarikOne: city grid, pins drop, a duplicate merges into an upvote ── */
function Pin({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <path d={`M${x} ${y} c -14 -18 -18 -26 -18 -34 a18 18 0 1 1 36 0 c0 8 -4 16 -18 34z`} fill={color} />
      <circle cx={x} cy={y - 34} r="6.5" fill="var(--surface)" />
    </g>
  );
}
function NagarikOne() {
  return (
    <g>
      {[60, 120, 180, 240, 300, 340].map((v, i) => (
        <g key={i} stroke="var(--muted)" strokeOpacity="0.25" strokeWidth={i % 2 ? 1 : 3}>
          <line x1={v} y1="40" x2={v} y2="360" />
          <line x1="40" y1={v} x2="360" y2={v} />
        </g>
      ))}
      <path d="M40 300 Q 160 250 220 160 T 360 70" fill="none" stroke="var(--accent2)" strokeOpacity="0.35" strokeWidth="10" strokeLinecap="round" />
      <g className={s.pinDrop} style={{ animationDelay: "0s" }}><Pin x={110} y={150} color="var(--accent2)" /></g>
      <g className={s.pinDrop} style={{ animationDelay: "0.25s" }}><Pin x={290} y={300} color="var(--muted)" /></g>
      <circle cx="210" cy="232" r="16" fill="none" stroke="var(--accent)" strokeWidth="2" className={s.pulse} />
      <circle cx="210" cy="232" r="16" fill="none" stroke="var(--accent)" strokeWidth="2" className={s.pulse} style={{ animationDelay: "1.2s" }} />
      <g className={s.pinDrop} style={{ animationDelay: "0.1s" }}><Pin x={210} y={232} color="var(--accent)" /></g>
      <g className={s.pinMerge}><Pin x={244} y={214} color="var(--accent)" /></g>
      <g className={s.upvote}>
        <rect x="226" y="164" width="48" height="24" rx="12" fill="var(--ink)" />
        <text x="250" y="181" textAnchor="middle" fontSize="13" fontFamily="ui-monospace, monospace" fontWeight="700" fill="var(--surface)">+1 ▲</text>
      </g>
    </g>
  );
}

/* ── 04 Glacies: hex city, transit lines, passenger trails ── */
function Glacies() {
  const hexes: [number, number][] = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) hexes.push([40 + c * 40 + (r % 2) * 20, 40 + r * 35]);
  const routes = [
    { d: "M30 330 C 120 300, 140 220, 200 200 S 300 120, 380 70", dur: 5 },
    { d: "M20 120 C 110 140, 160 190, 200 200 S 300 290, 390 300", dur: 6.5 },
    { d: "M200 20 C 190 120, 210 160, 200 200 S 170 320, 210 390", dur: 5.8 },
  ];
  const hexPath = (x: number, y: number) =>
    `M${x} ${y - 18} l15.6 9 v18 l-15.6 9 l-15.6 -9 v-18 z`;
  return (
    <g>
      {hexes.map(([x, y], i) => (
        <path key={i} d={hexPath(x, y)} fill="var(--accent)" fillOpacity={((i * 37) % 11) / 90} stroke="var(--muted)" strokeOpacity="0.14" />
      ))}
      {routes.map((r, i) => (
        <g key={i}>
          <path d={r.d} fill="none" stroke="var(--accent)" strokeWidth={i === 1 ? 3 : 2.2} strokeOpacity="0.8" className={i === 1 ? s.routeEdit : undefined} strokeDasharray={i === 1 ? "8 6" : undefined} />
          {[0, 1, 2, 3].map((k) => (
            <circle key={k} r="3.2" fill={i === 1 ? "var(--accent2)" : "var(--accent)"}>
              <animateMotion dur={`${r.dur}s`} begin={`${-k * (r.dur / 4)}s`} repeatCount="indefinite" path={r.d} />
            </circle>
          ))}
        </g>
      ))}
      <circle cx="200" cy="200" r="9" fill="var(--bg)" stroke="var(--accent)" strokeWidth="3" />
      <circle cx="200" cy="200" r="12" fill="none" stroke="var(--accent)" className={s.pulse} />
    </g>
  );
}

/* ── 05 Panenka: floodlit goal, the chipped penalty ── */
function Panenka() {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const chip = "M200 352 C 200 250, 206 160, 200 150";
  return (
    <g>
      <defs>
        <radialGradient id={`pkl${uid}`} cx="0" cy="0" r="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`pkr${uid}`} cx="1" cy="0" r="1">
          <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.5" />
          <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="400" height="400" fill={`url(#pkl${uid})`} className={s.flood} />
      <rect x="0" y="0" width="400" height="400" fill={`url(#pkr${uid})`} className={s.flood} style={{ animationDelay: "1.3s" }} />
      <g className={s.net}>
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={`v${i}`} x1={80 + i * 20} y1="120" x2={92 + i * 18} y2="216" stroke="var(--ink)" strokeOpacity="0.16" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1={80 + i * 2} y1={130 + i * 17} x2={320 - i * 2} y2={130 + i * 17} stroke="var(--ink)" strokeOpacity="0.16" />
        ))}
      </g>
      <path d="M76 220 V 116 H 324 V 220" fill="none" stroke="var(--ink)" strokeWidth="6" strokeLinejoin="round" />
      <line x1="30" y1="222" x2="370" y2="222" stroke="var(--ink)" strokeOpacity="0.4" strokeWidth="2" />
      <path d="M120 222 V 196 H 280 V 222" fill="none" stroke="var(--ink)" strokeOpacity="0.25" strokeWidth="2" />
      {/* keeper diving the wrong way */}
      <g transform="rotate(-28 128 196)" opacity="0.9">
        <rect x="104" y="186" width="50" height="14" rx="7" fill="var(--accent2)" />
        <circle cx="160" cy="193" r="8" fill="var(--accent2)" />
      </g>
      <path d={chip} fill="none" stroke="var(--ink)" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="4 7" />
      <circle cx="200" cy="356" r="3" fill="var(--ink)" opacity="0.5" />
      <circle r="9" fill="var(--accent)">
        <animateMotion dur="4.2s" repeatCount="indefinite" path={chip} keyPoints="0;1;1" keyTimes="0;0.62;1" calcMode="spline" keySplines="0.3 0 0.4 1;0 0 1 1" />
      </circle>
    </g>
  );
}

/* ── 06 Preuve: case board — quotes stamped verified, one rejected ── */
function Preuve() {
  const cards = [
    { x: 46, y: 64, r: "-4deg", ok: true, d: "0s" },
    { x: 222, y: 52, r: "3deg", ok: true, d: "0.5s" },
    { x: 220, y: 228, r: "-2deg", ok: true, d: "1s" },
  ];
  return (
    <g>
      <g stroke="var(--accent)" strokeOpacity="0.55" strokeWidth="1.5" fill="none">
        <path d="M200 205 L 110 110" />
        <path d="M200 205 L 290 100" />
        <path d="M200 205 L 290 272" />
        <path d="M200 205 L 108 285" strokeDasharray="4 5" />
      </g>
      {cards.map((c, i) => (
        <g key={i}>
          <g transform={`rotate(${parseFloat(c.r)} ${c.x + 66} ${c.y + 46})`}>
            <rect x={c.x} y={c.y} width="132" height="92" rx="4" fill="var(--surface)" stroke="var(--ink)" strokeOpacity="0.15" />
            <text x={c.x + 12} y={c.y + 30} fontSize="34" fontFamily="Georgia, serif" fill="var(--ink)" opacity="0.35">“</text>
            {[0, 1, 2].map((l) => (
              <rect key={l} x={c.x + 14} y={c.y + 38 + l * 12} width={100 - l * 18} height="5" rx="2.5" fill="var(--ink)" opacity="0.3" />
            ))}
            <circle cx={c.x + 66} cy={c.y + 4} r="5" fill="var(--accent)" />
          </g>
          <g className={s.stamp} style={css({ "--d": c.d, "--r": "-10deg" })}>
            <rect x={c.x + 62} y={c.y + 58} width="72" height="24" rx="4" fill="none" stroke="var(--accent2)" strokeWidth="2.5" />
            <text x={c.x + 98} y={c.y + 75} textAnchor="middle" fontSize="11" fontWeight="800" letterSpacing="1.5" fontFamily="ui-monospace, monospace" fill="var(--accent2)">VERIFIED</text>
          </g>
        </g>
      ))}
      <g className={s.reject}>
        <rect x="46" y="244" width="124" height="84" rx="4" fill="var(--surface)" stroke="var(--accent)" strokeOpacity="0.6" />
        {[0, 1, 2].map((l) => (
          <rect key={l} x="60" y={268 + l * 12} width={92 - l * 20} height="5" rx="2.5" fill="var(--ink)" opacity="0.25" />
        ))}
        <text x="108" y="320" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="1.5" fontFamily="ui-monospace, monospace" fill="var(--accent)">QUOTE NOT FOUND</text>
      </g>
      <circle cx="200" cy="205" r="26" fill="var(--ink)" />
      <text x="200" y="210" textAnchor="middle" fontSize="11" fontWeight="800" letterSpacing="2" fontFamily="ui-monospace, monospace" fill="var(--surface)">IDEA</text>
    </g>
  );
}

/* ── 07 Sisu: radar sweep over a city, blips with audit tags ── */
function Sisu() {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const blips = [
    { x: 262, y: 128, tag: "NOT SECURE", d: "-3.5s" },
    { x: 290, y: 262, tag: "© 2017", d: "-2.6s" },
    { x: 128, y: 290, tag: "NO BOOKING", d: "-1.4s" },
    { x: 118, y: 142, tag: "", d: "-0.6s" },
    { x: 214, y: 312, tag: "", d: "-1.9s" },
  ];
  return (
    <g>
      <defs>
        <linearGradient id={`sisu${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} stroke="var(--muted)" strokeOpacity="0.16">
          <line x1={80 + i * 80} y1="40" x2={80 + i * 80} y2="360" />
          <line x1="40" y1={80 + i * 80} x2="360" y2={80 + i * 80} />
        </g>
      ))}
      {[60, 110, 160].map((r) => (
        <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="var(--accent)" strokeOpacity="0.3" />
      ))}
      <g className={s.sweep}>
        <path d="M200 200 L 360 200 A160 160 0 0 0 313 87 Z" fill={`url(#sisu${uid})`} />
        <line x1="200" y1="200" x2="360" y2="200" stroke="var(--accent)" strokeWidth="2" />
      </g>
      {blips.map((b, i) => (
        <g key={i} className={s.blip} style={css({ "--d": b.d })}>
          <circle cx={b.x} cy={b.y} r="6" fill="var(--accent)" />
          {b.tag ? (
            <g>
              <rect x={b.x + 10} y={b.y - 20} width={b.tag.length * 7.4 + 14} height="20" rx="3" fill="var(--accent2)" />
              <text x={b.x + 17} y={b.y - 6} fontSize="10.5" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#111">{b.tag}</text>
            </g>
          ) : null}
        </g>
      ))}
      <circle cx="200" cy="200" r="5" fill="var(--accent)" />
    </g>
  );
}

/* ── 08 Prism: one beam in, three decisions out ── */
function Prism() {
  const rays = [
    { d: "M232 200 L 372 118", c: "#22c55e", label: "APPROVED", y: 108 },
    { d: "M236 208 L 376 208", c: "var(--accent2)", label: "ACTION", y: 198 },
    { d: "M232 216 L 372 298", c: "#ef4444", label: "DENIED", y: 316 },
  ];
  return (
    <g>
      <line x1="24" y1="212" x2="168" y2="204" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
      <line x1="24" y1="212" x2="168" y2="204" stroke="var(--surface)" strokeWidth="2" strokeLinecap="round" pathLength={1} className={s.draw} />
      <path d="M200 112 L 262 262 H 138 Z" fill="var(--accent)" fillOpacity="0.14" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M200 112 L 230 186 L 170 186 Z" fill="var(--surface)" opacity="0.5" />
      {rays.map((r, i) => (
        <g key={i}>
          <path d={r.d} stroke={r.c} strokeWidth="7" strokeLinecap="round" pathLength={1} className={s.ray} style={css({ "--d": `${i * 0.18}s` })} />
          <text x="384" y={r.y} textAnchor="end" fontSize="11" fontWeight="800" letterSpacing="1.6" fontFamily="ui-monospace, monospace" fill={r.c}>{r.label}</text>
        </g>
      ))}
      <rect x="30" y="250" width="96" height="62" rx="4" fill="var(--surface)" stroke="var(--ink)" strokeOpacity="0.2" />
      {[0, 1, 2].map((l) => (
        <rect key={l} x="40" y={262 + l * 14} width={72 - l * 14} height="5" rx="2.5" fill="var(--ink)" opacity="0.3" />
      ))}
    </g>
  );
}

/* ── 09 FreelanceHub: bids fly in, one locks ── */
function FreelanceHub() {
  const bids = [
    { x: 56, y: 70, fx: "-120px", fy: "-40px", amt: "₹18k", d: "0s" },
    { x: 266, y: 66, fx: "120px", fy: "-60px", amt: "₹22k", d: "0.12s" },
    { x: 278, y: 262, fx: "140px", fy: "60px", amt: "₹19k", d: "0.24s" },
  ];
  return (
    <g>
      <rect x="128" y="138" width="144" height="124" rx="10" fill="var(--ink)" />
      <text x="146" y="168" fontSize="10" fontWeight="700" letterSpacing="1.6" fontFamily="ui-monospace, monospace" fill="var(--accent)">PROJECT</text>
      {[0, 1, 2].map((l) => (
        <rect key={l} x="146" y={182 + l * 14} width={104 - l * 24} height="6" rx="3" fill="var(--surface)" opacity={0.75 - l * 0.2} />
      ))}
      {bids.map((b, i) => (
        <g key={i} className={s.bid} style={css({ "--fx": b.fx, "--fy": b.fy, "--d": b.d })}>
          <rect x={b.x} y={b.y} width="78" height="52" rx="6" fill="var(--surface)" stroke="var(--ink)" strokeOpacity="0.2" />
          <text x={b.x + 12} y={b.y + 33} fontSize="18" fontWeight="800" fontFamily="ui-sans-serif, system-ui" fill="var(--ink)">{b.amt}</text>
        </g>
      ))}
      <g className={s.winner} style={css({ "--fx": "-140px", "--fy": "80px", "--wx": "88px", "--wy": "-74px" })}>
        <rect x="52" y="274" width="88" height="56" rx="6" fill="var(--accent)" />
        <text x="66" y="309" fontSize="19" fontWeight="800" fontFamily="ui-sans-serif, system-ui" fill="var(--ink)">₹16k</text>
        <circle cx="132" cy="282" r="11" fill="var(--accent2)" />
        <path d="M127 282 l4 4 l7 -8" fill="none" stroke="#fff" strokeWidth="2.4" />
      </g>
    </g>
  );
}

/* ── 10 ArtisanAI: a vase drawn in one line, story in two scripts, wax seal ── */
function ArtisanAI() {
  return (
    <g>
      <path
        d="M168 92 h64 M176 92 c -4 18 -2 26 10 34 c -40 18 -58 58 -50 102 c 8 46 34 70 64 74 c 30 -4 56 -28 64 -74 c 8 -44 -10 -84 -50 -102 c 12 -8 14 -16 10 -34"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className={s.draw}
      />
      <path d="M150 210 c 30 -14 70 -14 100 0 M146 240 c 34 12 74 12 108 0" fill="none" stroke="var(--accent2)" strokeWidth="2.5" strokeLinecap="round" pathLength={1} className={s.draw} style={{ animationDelay: "0.6s" }} />
      <text x="40" y="350" fontSize="20" fontStyle="italic" fontFamily="Georgia, serif" fill="var(--ink)" opacity="0.75">crafted by hand…</text>
      <text x="360" y="380" textAnchor="end" fontSize="20" fontFamily="'Noto Sans Devanagari', 'Nirmala UI', sans-serif" fill="var(--ink)" opacity="0.75">हाथ से बना</text>
      <g className={s.seal}>
        <circle cx="300" cy="300" r="30" fill="#9b2c22" />
        <circle cx="300" cy="300" r="21" fill="none" stroke="#f3d3c6" strokeOpacity="0.6" strokeWidth="1.5" />
        <text x="300" y="306" textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="Georgia, serif" fill="#f3d3c6">A</text>
      </g>
    </g>
  );
}

/* ── 11 Honesta: risk line crosses warning, hits the lock ── */
function Honesta() {
  const risk = "M40 330 H 92 V 312 H 134 V 300 H 168 V 236 H 206 V 222 H 240 V 158 H 278 V 120 H 330";
  return (
    <g>
      <line x1="40" y1="340" x2="360" y2="340" stroke="var(--muted)" strokeOpacity="0.4" />
      <line x1="40" y1="60" x2="40" y2="340" stroke="var(--muted)" strokeOpacity="0.4" />
      <line x1="40" y1="240" x2="360" y2="240" stroke="var(--accent2)" strokeWidth="1.5" strokeDasharray="6 6" />
      <text x="356" y="232" textAnchor="end" fontSize="11" fontWeight="800" letterSpacing="1.5" fontFamily="ui-monospace, monospace" fill="var(--accent2)">WARN · 20</text>
      <line x1="40" y1="140" x2="360" y2="140" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="6 6" />
      <text x="48" y="132" textAnchor="start" fontSize="11" fontWeight="800" letterSpacing="1.5" fontFamily="ui-monospace, monospace" fill="var(--accent)">LOCK · 50</text>
      <path d={risk} fill="none" stroke="var(--ink)" strokeWidth="3.5" strokeLinejoin="round" pathLength={1} className={s.draw} />
      {[
        [168, 268, "TAB"],
        [240, 190, "TAB"],
        [278, 139, "KEYS"],
      ].map(([x, y, t], i) => (
        <text key={i} x={Number(x) + 6} y={Number(y)} fontSize="9" fontWeight="700" letterSpacing="1.2" fontFamily="ui-monospace, monospace" fill="var(--muted)">{t}</text>
      ))}
      <g transform="translate(340 98)">
        <path d="M-12 0 v-10 a12 12 0 0 1 24 0 v10" fill="none" stroke="var(--ink)" strokeWidth="4" />
        <rect x="-18" y="0" width="36" height="28" rx="4" className={s.lock} />
      </g>
    </g>
  );
}

function Krama() {
  // One stage colour per pipeline step: ask, plan, approve, run, verify
  const STAGES = ["#FF4FD8", "#FFB020", "#8B5CF6", "#22D3EE", "#A3E635"];
  const rows = [112, 146, 180, 214, 248];
  const cursor = rows.map((y) => `${96} ${y + 4}`).join(" L ");
  return (
    <g>
      {/* the real app, as a wireframe browser */}
      <rect x="48" y="58" width="304" height="232" rx="12" fill="var(--surface)" stroke="var(--muted)" strokeOpacity="0.35" />
      <circle cx="66" cy="76" r="4" fill="#FF4D6D" opacity="0.85" />
      <circle cx="80" cy="76" r="4" fill="#FFB020" opacity="0.85" />
      <circle cx="94" cy="76" r="4" fill="#A3E635" opacity="0.85" />
      <rect x="112" y="70" width="190" height="12" rx="6" fill="var(--muted)" opacity="0.18" />
      <line x1="48" y1="92" x2="352" y2="92" stroke="var(--muted)" strokeOpacity="0.25" />
      {rows.map((y, i) => (
        <g key={i}>
          <circle cx="80" cy={y} r="11" fill={STAGES[i]} className={s.kStep} style={{ animationDelay: `${i * 0.9}s` }} />
          <text x="80" y={y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#07060F">{i + 1}</text>
          <rect x="102" y={y - 4} width={150 - ((i * 37) % 60)} height="8" rx="4" fill="var(--ink)" opacity="0.28" />
          <path d={`M${300} ${y} l6 6 l12 -13`} fill="none" stroke="#A3E635" strokeWidth="3" strokeLinecap="round" pathLength={1} className={s.kCheck} style={{ animationDelay: `${i * 0.9 + 0.35}s` }} />
        </g>
      ))}
      {/* the agent's cursor walks the steps */}
      <path d="M0 0 l0 17 l4.5 -4.5 l3.2 7 l3 -1.4 l-3.2 -6.8 l6.3 0 z" fill="var(--ink)" stroke="#07060F" strokeWidth="1">
        <animateMotion dur="5.4s" repeatCount="indefinite" path={`M ${cursor}`} keyPoints="0;0;0.25;0.25;0.5;0.5;0.75;0.75;1;1" keyTimes="0;0.13;0.17;0.3;0.34;0.47;0.51;0.64;0.68;1" calcMode="linear" />
      </path>
      {/* Ask → Plan → Approve → Run → Verify → Learn */}
      {["#FF4FD8", "#FFB020", "#8B5CF6", "#22D3EE", "#A3E635", "#FF7A1A"].map((c, i) => (
        <rect key={c} x={48 + i * 51.5} y="312" width="46" height="10" rx="5" fill={c} className={s.kBand} style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
      <text x="48" y="344" fontSize="10" fontWeight="800" letterSpacing="2" fontFamily="ui-monospace, monospace" fill="var(--muted)">ASK · PLAN · APPROVE · RUN · VERIFY · LEARN</text>
    </g>
  );
}

const MOTIFS: Record<MotifKind, () => React.JSX.Element> = {
  summaid: SummAID,
  krama: Krama,
  privex: Privex,
  nagarikone: NagarikOne,
  glacies: Glacies,
  panenka: Panenka,
  preuve: Preuve,
  sisu: Sisu,
  prism: Prism,
  freelancehub: FreelanceHub,
  artisanai: ArtisanAI,
  honesta: Honesta,
};
