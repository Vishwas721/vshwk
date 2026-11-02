"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { archivo, plexMono, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* Glacies — a transit control room, in Glacies' own identity (ADR 0023):
   ink surfaces, ice + amber, Archivo + Plex Mono with tabular figures. */

const K = {
  ink: "#06090D",
  s1: "#0A1016",
  s2: "#0F171F",
  line: "#1F2D38",
  text: "#E3EBF1",
  muted: "#94A6B3",
  ice: "#7FDCF2",
  amber: "#FFB454",
  gain: "#3987E5",
  loss: "#E34948",
  obs: "#8FD0FF",
  est: "#F1C66E",
  sim: "#C6A8FF",
  asm: "#A9B6C0",
};
const SANS = { fontFamily: "var(--f-archivo), Arial, sans-serif" };
const WIDE = { fontFamily: "var(--f-archivo), Arial, sans-serif", fontStretch: "125%" as const };
const MONO = { fontFamily: "var(--f-plex-mono), ui-monospace, monospace", fontVariantNumeric: "tabular-nums" as const };

// Deterministic "city" network for the map
const ROUTES = [
  "M-20 520 C 160 470, 260 380, 420 360 S 700 300, 820 180 S 1060 60, 1220 40",
  "M-20 160 C 180 200, 320 260, 420 360 S 560 520, 760 560 S 1040 600, 1220 640",
  "M420 -20 C 400 140, 440 260, 420 360 S 360 560, 440 720",
  "M60 700 C 220 600, 300 500, 560 460 S 900 420, 1220 300",
  "M880 -20 C 840 120, 820 180, 820 180 S 760 420, 900 720",
];

export default function GlaciesCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const heroSvgRef = useRef<SVGSVGElement>(null);
  const [lens, setLens] = useState(50);

  // Animated SVG costs style + layout every frame: only run the passengers while visible
  useEffect(() => {
    const svg = heroSvgRef.current;
    if (!svg) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations()));
    io.observe(svg);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".gl-rise"), { y: 26, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.2 });
      gsap.from(q(".gl-route"), { strokeDashoffset: 1, duration: 2.2, ease: "power2.inOut", stagger: 0.15 });
      // clock runs 07:30 → 09:30 while the hero scrolls away
      const t = { m: 0 };
      gsap.to(t, {
        m: 120, ease: "none",
        onUpdate: () => {
          if (!clockRef.current) return;
          const total = 7 * 60 + 30 + Math.round(t.m);
          clockRef.current.textContent = `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
        },
        scrollTrigger: { trigger: q(".gl-hero")[0], start: "top top", end: "bottom top", scrub: true },
      });
      // train runs the metro line
      // carrier spans the track; 100% of its own size = the track length (either axis)
      gsap.fromTo(q(".gl-train-carrier"), { xPercent: 0, yPercent: 0 }, {
        xPercent: 100, yPercent: 100, ease: "none",
        scrollTrigger: { trigger: q(".gl-line")[0], start: "top 70%", end: "bottom 50%", scrub: true },
      });
      gsap.fromTo(q(".gl-line-fill"), { scaleX: 0, scaleY: 0 }, {
        scaleX: 1, scaleY: 1, ease: "none",
        scrollTrigger: { trigger: q(".gl-line")[0], start: "top 70%", end: "bottom 50%", scrub: true },
      });
      return refreshAfterPins();
    },
    { scope: root }
  );

  return (
    <main ref={root} className={`${fontVars(archivo, plexMono)} relative min-h-screen w-full overflow-x-clip`} style={{ backgroundColor: K.ink, color: K.text, ...SANS }}>
      <HeaderLogo ink={K.text} />

      {/* ── Live map hero ── */}
      <section className="gl-hero relative min-h-screen overflow-hidden">
        <svg ref={heroSvgRef} className="absolute inset-0 h-full w-full" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <pattern id="gl-hex" width="34" height="30" patternUnits="userSpaceOnUse">
              <path d="M17 1 l15 8 v12 l-15 8 l-15 -8 v-12 z" fill="none" stroke={K.line} strokeWidth="1" />
            </pattern>
            <radialGradient id="gl-fade" cx="0.5" cy="0.5" r="0.7">
              <stop offset="0.4" stopColor={K.ink} stopOpacity="0" />
              <stop offset="1" stopColor={K.ink} stopOpacity="0.95" />
            </radialGradient>
          </defs>
          <rect width="1200" height="700" fill="url(#gl-hex)" />
          {ROUTES.map((d, i) => (
            <g key={i}>
              <path className="gl-route" d={d} pathLength={1} strokeDasharray="1" fill="none" stroke={i === 3 ? K.amber : K.ice} strokeWidth={i === 3 ? 3 : 2} strokeOpacity={i === 3 ? 0.9 : 0.55} />
              {Array.from({ length: 6 }).map((_, k) => (
                <circle key={k} r={2.6} fill={i === 3 ? K.amber : K.ice}>
                  <animateMotion dur={`${9 + i * 1.7}s`} begin={`${-k * 1.6}s`} repeatCount="indefinite" path={d} />
                </circle>
              ))}
            </g>
          ))}
          {[[420, 360], [820, 180], [560, 460]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="9" fill={K.ink} stroke={K.ice} strokeWidth="3" />
              <circle cx={x} cy={y} r="22" fill="none" stroke={K.ice} strokeOpacity="0.25" />
            </g>
          ))}
          <rect width="1200" height="700" fill="url(#gl-fade)" />
        </svg>

        <div className="relative z-10 flex min-h-screen flex-col justify-end px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pb-14 pt-[110px]">
          <div className="gl-rise flex flex-wrap items-center gap-3 text-[11px]" style={MONO}>
            <span className="rounded-[3px] px-2 py-1" style={{ backgroundColor: K.s2, color: K.muted }}>BENGALURU · AM PEAK</span>
            <span className="rounded-[3px] px-2 py-1" style={{ backgroundColor: K.s2, color: K.ice }}>
              ● LIVE <span ref={clockRef}>07:30</span>
            </span>
            <span className="rounded-[3px] px-2 py-1" style={{ backgroundColor: K.s2, color: K.muted }}>FILE {project.index}/{pad2(total)}</span>
          </div>
          <h1 className="gl-rise mt-5 text-[clamp(4rem,14vw,13rem)] font-black uppercase leading-[0.82] tracking-[-0.01em]" style={WIDE}>
            Glacies
          </h1>
          <p className="gl-rise mt-5 max-w-[40ch] text-[clamp(1.2rem,2vw,1.6rem)] leading-[1.3]" style={{ color: K.muted }}>
            {project.tagline}
          </p>
          <div className="gl-rise mt-8 flex flex-wrap gap-2 text-[10px] tracking-[0.12em]" style={MONO}>
            {[["OBSERVED", K.obs], ["ESTIMATED", K.est], ["SIMULATED", K.sim], ["ASSUMED", K.asm]].map(([l, c]) => (
              <span key={l} className="rounded-full border px-2.5 py-1" style={{ borderColor: `${c}66`, color: c }}>● {l}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Brief ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-24 md:py-32 grid md:grid-cols-[1.1fr_0.9fr] gap-10 border-t" style={{ borderColor: K.line }}>
        <p className="text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.2] font-medium">{project.summary}</p>
        <div className="self-end rounded-[6px] border p-5" style={{ borderColor: K.line, backgroundColor: K.s1 }}>
          <span className="text-[11px] tracking-[0.15em]" style={{ ...MONO, color: K.loss }}>● THE GAP</span>
          <p className="mt-3 text-[16px] leading-[1.6]" style={{ color: K.muted }}>{project.problem}</p>
        </div>
      </section>

      {/* ── Departure board ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pb-24">
        <div className="rounded-[8px] border p-4 md:p-6" style={{ borderColor: K.line, backgroundColor: "#030507" }}>
          <div className="mb-4 flex justify-between text-[11px] tracking-[0.2em]" style={{ ...MONO, color: K.amber }}>
            <span>MODEL STATUS BOARD</span>
            <span>FROM THE REPO</span>
          </div>
          <div className="divide-y" style={{ borderColor: K.line }}>
            {project.numbers.map((n, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3" style={{ borderColor: K.line }}>
                <span className="text-[13px] uppercase tracking-[0.12em]" style={{ ...MONO, color: K.muted }}>{n.label}</span>
                <FlapText text={n.value} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Metro line ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20 border-t" style={{ borderColor: K.line }}>
        <h2 className="text-[clamp(2.4rem,5vw,4.4rem)] font-black uppercase leading-none" style={WIDE}>The line</h2>
        <p className="mt-3 text-[13px]" style={{ ...MONO, color: K.muted }}>{project.steps.length} stations · data → decision</p>

        <div className="gl-line relative mt-14">
          {/* track (horizontal on desktop, vertical on phones) */}
          <div className="absolute left-[9px] top-0 bottom-0 w-[4px] md:left-0 md:right-0 md:top-[9px] md:bottom-auto md:h-[4px] md:w-auto rounded-full" style={{ backgroundColor: K.line }}>
            <div className="gl-line-fill absolute inset-0 origin-top md:origin-left rounded-full" style={{ backgroundColor: K.ice }} />
            <div className="gl-train-carrier absolute inset-0 will-change-transform">
              <div className="absolute left-0 top-0 -ml-[9px] -mt-[9px] md:-mt-[7px] h-[22px] w-[22px] md:h-[18px] md:w-[30px] rounded-full md:rounded-[6px] shadow-[0_0_18px_#7FDCF2]" style={{ backgroundColor: K.amber }} />
            </div>
          </div>
          <ol className="relative grid gap-10 md:gap-6 md:grid-flow-col md:auto-cols-fr pl-10 md:pl-0">
            {project.steps.map((s, i) => (
              <li key={i} className="relative md:pt-10">
                <span className="absolute -left-[37px] top-0 md:left-0 md:top-0 h-[22px] w-[22px] rounded-full border-4" style={{ borderColor: K.ice, backgroundColor: K.ink }} />
                <span className="text-[11px] tracking-[0.15em]" style={{ ...MONO, color: K.ice }}>STN {pad2(i + 1)}</span>
                <h3 className="mt-1 text-[20px] font-bold uppercase leading-tight" style={WIDE}>{s.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.6]" style={{ color: K.muted }}>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── What-If Lens ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20 border-t" style={{ borderColor: K.line }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(2.4rem,5vw,4.4rem)] font-black uppercase leading-none" style={WIDE}>What-if lens</h2>
          <span className="text-[12px]" style={{ ...MONO, color: K.muted }}>drag the split · baseline ⟷ scenario</span>
        </div>
        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-[8px] border select-none" style={{ borderColor: K.line, backgroundColor: K.s1 }}>
          <LensMap variant="baseline" />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${lens}%)` }}>
            <LensMap variant="scenario" />
          </div>
          <div className="pointer-events-none absolute inset-y-0 w-[2px]" style={{ left: `${lens}%`, backgroundColor: K.text }}>
            <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full text-[14px]" style={{ backgroundColor: K.text, color: K.ink, left: 1 }}>⟷</span>
          </div>
          <span className="absolute left-3 top-3 rounded-[3px] px-2 py-1 text-[10px]" style={{ ...MONO, backgroundColor: K.s2, color: K.ice }}>BASELINE</span>
          <span className="absolute right-3 top-3 rounded-[3px] px-2 py-1 text-[10px]" style={{ ...MONO, backgroundColor: K.s2, color: K.amber }}>SCENARIO</span>
          <input
            type="range"
            min={0}
            max={100}
            value={lens}
            onChange={(e) => setLens(+e.target.value)}
            aria-label="Move the before/after split"
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-[11px]" style={{ ...MONO, color: K.muted }}>
          <span><span style={{ color: K.loss }}>- - -</span> route removed</span>
          <span><span style={{ color: K.amber }}>━━</span> frequency changed</span>
          <span><span style={{ color: K.ice }}>━━</span> unchanged</span>
        </div>
      </section>

      {/* ── Console features ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20 border-t" style={{ borderColor: K.line }}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {project.features.map((f, i) => (
            <article key={i} className="rounded-[6px] border p-5 transition-colors hover:border-[#7FDCF2]/60" style={{ borderColor: K.line, backgroundColor: K.s1 }}>
              <span className="text-[10px] tracking-[0.15em]" style={{ ...MONO, color: [K.obs, K.est, K.sim, K.asm, K.ice][i % 5] }}>● PANEL {pad2(i + 1)}</span>
              <h3 className="mt-3 text-[19px] font-bold uppercase" style={WIDE}>{f.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.6]" style={{ color: K.muted }}>{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── ADRs ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20 border-t" style={{ borderColor: K.line }}>
        <h2 className="text-[clamp(2.4rem,5vw,4.4rem)] font-black uppercase leading-none" style={WIDE}>Decision records</h2>
        <div className="mt-10 space-y-3">
          {project.highlights.map((h, i) => (
            <div key={i} className="grid md:grid-cols-[150px_1fr_auto] gap-2 md:gap-6 rounded-[6px] border p-5" style={{ borderColor: K.line, backgroundColor: K.s1 }}>
              <span className="text-[12px]" style={{ ...MONO, color: K.ice }}>ADR · {pad2(i + 1)}<br /><span style={{ color: K.gain }}>ACCEPTED</span></span>
              <div>
                <h3 className="text-[18px] font-bold">{h.title}</h3>
                <p className="mt-1 text-[14px] leading-[1.6]" style={{ color: K.muted }}>{h.body}</p>
              </div>
              {h.file && (
                <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="self-start text-[12px] underline underline-offset-4 break-all" style={{ ...MONO, color: K.ice }}>
                  {h.file} ↗
                </a>
              )}
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-[12px]" style={MONO}>
          {project.stack.map((g) => (
            <span key={g.group}><span style={{ color: K.amber }}>{g.group.toUpperCase()}</span> <span style={{ color: K.muted }}>{g.items.join(" / ")}</span></span>
          ))}
        </div>
        <a href={project.repo} target="_blank" rel="noopener noreferrer" className="mt-10 inline-block rounded-[4px] px-5 py-3 text-[13px] font-bold uppercase" style={{ ...MONO, backgroundColor: K.ice, color: K.ink }}>
          Open the repository ↗
        </a>
      </section>

      {/* ── Next departure ── */}
      <Link href={projectHref(next.slug)} className="group block border-t px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-16" style={{ borderColor: K.line, backgroundColor: "#030507" }}>
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4 md:gap-8 text-[12px]" style={{ ...MONO, color: K.amber }}>
          <span>NEXT DEPARTURE</span>
          <span className="h-px" style={{ backgroundColor: K.line }} />
          <span>PLATFORM {next.index} · NOW</span>
        </div>
        <span className="mt-4 block text-[clamp(3.5rem,11vw,10rem)] font-black uppercase leading-[0.85] transition-colors group-hover:text-[#FFB454]" style={WIDE}>
          {next.name} →
        </span>
        <span className="mt-2 block text-[15px]" style={{ color: K.muted }}>{next.tagline}</span>
      </Link>
    </main>
  );
}

/** Split-flap display: each character flips through glyphs before settling */
function FlapText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text.replace(/[^\s]/g, "·"));
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const glyphs = "0123456789ABCDEFMSGH.,+/";
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let tick = 0;
      timer = setInterval(() => {
        tick++;
        setShown(text.split("").map((ch, i) => (ch === " " || tick > 6 + i * 2 ? ch : glyphs[(tick * 7 + i * 3) % glyphs.length])).join(""));
        if (tick > 8 + text.length * 2) clearInterval(timer);
      }, 55);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); if (timer) clearInterval(timer); };
  }, [text]);
  return (
    <span ref={ref} className="flex gap-[3px]" aria-label={text}>
      {shown.split("").map((ch, i) => (
        <span key={i} aria-hidden="true" className="relative grid h-[44px] w-[30px] md:h-[54px] md:w-[38px] place-items-center rounded-[3px] text-[24px] md:text-[32px] font-semibold" style={{ ...MONO, backgroundColor: "#111a22", color: "#F3E9D2", boxShadow: "inset 0 -1px 0 #000, inset 0 1px 0 #24323d" }}>
          {ch}
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/70" />
        </span>
      ))}
    </span>
  );
}

function LensMap({ variant }: { variant: "baseline" | "scenario" }) {
  const scen = variant === "scenario";
  return (
    <svg viewBox="0 0 1200 675" className="absolute inset-0 h-full w-full" aria-hidden="true" style={{ backgroundColor: scen ? "#0B121A" : K.s1 }}>
      <rect width="1200" height="675" fill="url(#gl-hex)" opacity="0.6" />
      {ROUTES.map((d, i) => {
        const removed = scen && i === 1;
        const changed = scen && i === 3;
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={removed ? K.loss : changed ? K.amber : K.ice}
            strokeWidth={changed ? 6 : 3}
            strokeDasharray={removed ? "10 10" : undefined}
            strokeOpacity={removed ? 0.8 : 0.85}
          />
        );
      })}
      {scen &&
        [[300, 520, "+22"], [700, 330, "+9"], [980, 560, "−15"]].map(([x, y, t], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y as number} r="34" fill={String(t).startsWith("+") ? K.gain : K.loss} fillOpacity="0.28" />
            <text x={x as number} y={(y as number) + 6} textAnchor="middle" fontSize="20" fontWeight="700" fill={K.text} fontFamily="ui-monospace, monospace">{t}</text>
          </g>
        ))}
    </svg>
  );
}
