"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { archivoBlack, archivo, kannada, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* NagarikOne — a city notice board. Civic poster type over a street map,
   a complaint ticket that gets stamped as you scroll, street signs, a
   highway exit to the next case. */

const C = {
  map: "#F3EBDD",
  road: "#E2D5C0",
  ink: "#16120D",
  orange: "#EA580C",
  blue: "#1D4ED8",
  yellow: "#FACC15",
  sign: "#0F6B3A",
};
const POSTER = { fontFamily: "var(--f-archivo-black), Impact, sans-serif" };
const BODY = { fontFamily: "var(--f-archivo), Arial, sans-serif" };
const KN = { fontFamily: "var(--f-kannada), sans-serif" };

const STATUSES = ["SUBMITTED", "UNDERSTOOD", "AI-VERIFIED", "MERGED", "RESOLVED", "RESOLVED"];
const STAMP_COLORS = [C.blue, C.blue, C.sign, C.orange, C.sign, C.sign];

export default function NagarikoneCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".nk-pin"), { y: -120, opacity: 0, duration: 0.9, ease: "bounce.out", stagger: 0.12, delay: 0.3 });
      gsap.from(q(".nk-poster > *"), { yPercent: 40, opacity: 0, duration: 0.8, ease: "power4.out", stagger: 0.08, delay: 0.15 });
      gsap.from(q(".nk-sticker"), { scale: 0, rotate: -40, duration: 0.8, ease: "back.out(2)", delay: 0.9 });
      // ticket progresses with the step list
      q(".nk-step").forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: "top 60%", end: "bottom 60%", onToggle: (self) => self.isActive && setStep(i) });
      });
      gsap.from(q(".nk-signpost"), { y: 60, opacity: 0, rotate: () => gsap.utils.random(-6, 6), duration: 0.8, ease: "back.out(1.6)", stagger: 0.08, scrollTrigger: { trigger: q(".nk-signs")[0], start: "top 75%", once: true } });
      return refreshAfterPins();
    },
    { scope: root }
  );

  const pins = [
    [12, 22, C.orange], [74, 18, C.blue], [58, 62, C.orange], [26, 70, C.ink], [86, 54, C.orange], [44, 38, C.blue],
  ] as const;

  return (
    <main ref={root} className={`${fontVars(archivoBlack, archivo, kannada)} relative min-h-screen w-full overflow-x-clip`} style={{ backgroundColor: C.map, color: C.ink, ...BODY }}>
      <HeaderLogo ink={C.ink} />

      {/* street-map backdrop */}
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-[110vh] w-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
        {[8, 23, 41, 57, 72, 90].map((v) => (
          <g key={v} stroke={C.road} strokeWidth={v % 2 ? 1.6 : 0.8}>
            <line x1={v} y1="0" x2={v} y2="100" />
            <line x1="0" y1={v} x2="100" y2={v} />
          </g>
        ))}
        <path d="M0 84 C 30 70, 40 40, 62 34 S 92 12, 100 8" fill="none" stroke={C.yellow} strokeWidth="2.2" opacity="0.8" />
      </svg>

      {/* ── Poster hero ── */}
      <section className="relative min-h-screen px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pt-[110px] pb-16 overflow-hidden">
        {pins.map(([x, y, c], i) => (
          <svg key={i} className="nk-pin absolute h-12 w-9 md:h-16 md:w-12" style={{ left: `${x}%`, top: `${y}%` }} viewBox="0 0 36 48" aria-hidden="true">
            <path d="M18 47 C 6 30 2 24 2 16 a16 16 0 1 1 32 0 c0 8 -4 14 -16 31z" fill={c} />
            <circle cx="18" cy="16" r="6" fill={C.map} />
          </svg>
        ))}

        <div className="nk-poster relative z-10">
          <p className="text-[12px] md:text-[13px] font-bold tracking-[0.25em] uppercase" style={{ color: C.orange }}>
            Ward file {project.index}/{pad2(total)} · {project.category}
          </p>
          <span className="block mt-4 text-[clamp(5rem,20vw,16rem)] leading-[0.95] select-none" style={{ ...KN, color: C.orange, opacity: 0.9 }} lang="kn">
            ನಾಗರಿಕ
          </span>
          <h1 className="-mt-[0.35em] text-[clamp(2.4rem,10.5vw,9.5rem)] leading-[0.82] uppercase tracking-[-0.02em]" style={POSTER}>
            Nagarik<span style={{ color: C.blue }}>One</span>
          </h1>
          <p className="mt-6 max-w-[30ch] text-[clamp(1.3rem,2.4vw,2rem)] font-bold leading-[1.15]">{project.tagline}</p>
        </div>

        <div className="nk-sticker absolute right-5 md:right-[170px] bottom-16 md:bottom-24 z-10 grid h-36 w-36 md:h-44 md:w-44 place-items-center rounded-full text-center rotate-[-12deg] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.4)]" style={{ backgroundColor: C.yellow }}>
          <span className="text-[15px] md:text-[18px] leading-[1.05] uppercase" style={POSTER}>Report<br />it in<br />any language</span>
        </div>
      </section>

      {/* ── Brief strip ── */}
      <section className="relative z-10 border-y-4 px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-14 md:py-20 grid md:grid-cols-[1fr_1fr] gap-10" style={{ borderColor: C.ink, backgroundColor: C.yellow }}>
        <p className="text-[clamp(1.5rem,2.6vw,2.3rem)] font-bold leading-[1.2]">{project.problem}</p>
        <p className="text-[16px] md:text-[18px] leading-[1.6]">{project.summary}</p>
      </section>

      {/* ── Ticket journey ── */}
      <section className="relative z-10 px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-24 md:py-32 grid md:grid-cols-[1fr_minmax(300px,420px)] gap-12">
        <div>
          <h2 className="text-[clamp(3rem,7vw,6rem)] leading-[0.9] uppercase" style={POSTER}>From pothole<br />to <span style={{ color: C.sign }}>resolved</span></h2>
          <ol className="mt-12">
            {project.steps.map((s, i) => (
              <li key={i} className="nk-step relative border-l-4 pl-6 md:pl-8 py-10 transition-colors" style={{ borderColor: step >= i ? C.orange : C.road }}>
                <span className="absolute -left-[14px] top-11 grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold text-white" style={{ backgroundColor: step >= i ? C.orange : C.road }}>{i + 1}</span>
                <h3 className="text-[clamp(1.6rem,3vw,2.4rem)] uppercase leading-none" style={POSTER}>{s.title}</h3>
                <p className="mt-3 max-w-[48ch] text-[16px] md:text-[18px] leading-[1.6]">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* the complaint ticket that gets stamped */}
        <div className="hidden md:block">
          <div className="sticky top-[120px] rounded-[6px] bg-white p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]" style={{ border: `2px dashed ${C.ink}33` }}>
            <div className="flex items-center justify-between text-[11px] font-bold tracking-[0.2em] uppercase">
              <span>Complaint #{project.index}-0{step + 1}</span>
              <span style={{ color: C.orange }}>● live</span>
            </div>
            <div className="mt-5 h-36 rounded-[4px] bg-[#d8cdb9] relative overflow-hidden">
              <svg viewBox="0 0 200 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <ellipse cx="100" cy="64" rx="56" ry="16" fill="#4b3f2e" />
                <ellipse cx="100" cy="60" rx="44" ry="11" fill="#2f271d" />
                <path d="M0 40 H200" stroke="#fff" strokeWidth="3" strokeDasharray="14 10" opacity="0.7" />
              </svg>
            </div>
            <p className="mt-4 text-[15px] font-bold">Pothole near the bus stop, ward 1{project.index}</p>
            <p className="text-[13px] opacity-70">“ಬಸ್ ನಿಲ್ದಾಣದ ಹತ್ತಿರ ದೊಡ್ಡ ಗುಂಡಿ” → translated</p>
            <div className="mt-5 flex flex-wrap gap-2 text-[11px] font-bold uppercase tracking-[0.1em]">
              <span className="rounded-full px-3 py-1 text-white" style={{ backgroundColor: C.blue }}>Roads dept.</span>
              <span className="rounded-full px-3 py-1" style={{ backgroundColor: C.yellow }}>Urgency {Math.min(5, step + 2)}/5</span>
              {step >= 3 && <span className="rounded-full px-3 py-1 text-white" style={{ backgroundColor: C.orange }}>▲ +1 upvote</span>}
            </div>
            <div key={step} className="nk-stamp mt-6 inline-block -rotate-[8deg] rounded-[4px] border-4 px-4 py-2 text-[22px] uppercase" style={{ ...POSTER, color: STAMP_COLORS[step], borderColor: STAMP_COLORS[step] }}>
              {STATUSES[Math.min(step, STATUSES.length - 1)]}
            </div>
          </div>
        </div>
      </section>

      {/* ── Ward scoreboard ── */}
      <section className="relative z-10 px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-16" style={{ backgroundColor: C.ink, color: C.map }}>
        <div className="grid gap-8 sm:grid-cols-3">
          {project.numbers.map((n, i) => (
            <div key={i} className="border-t-4 pt-4" style={{ borderColor: [C.orange, C.yellow, C.blue][i % 3] }}>
              <span className="block text-[clamp(4rem,8vw,6.5rem)] leading-none" style={POSTER}>{n.value}</span>
              <span className="mt-2 block text-[14px] font-bold uppercase tracking-[0.1em]">{n.label}</span>
              {n.note && <span className="block text-[12px] opacity-60">{n.note}</span>}
            </div>
          ))}
        </div>
      </section>

      {/* ── Street signs ── */}
      <section className="nk-signs relative z-10 px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-24">
        <h2 className="text-[clamp(3rem,7vw,6rem)] leading-[0.9] uppercase" style={POSTER}>Around the city</h2>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {project.features.map((f, i) => (
            <div key={i} className="nk-signpost flex flex-col items-center">
              <div className="w-full rounded-[14px] border-[5px] border-white p-5 text-white shadow-[0_16px_30px_-14px_rgba(0,0,0,0.5)]" style={{ backgroundColor: i % 2 ? C.blue : C.sign, outline: `2px solid ${i % 2 ? C.blue : C.sign}` }}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[22px] md:text-[24px] uppercase leading-[1.05]" style={POSTER}>{f.title}</h3>
                  <span className="text-[28px] leading-none">{["↑", "↗", "→", "↖", "↰"][i % 5]}</span>
                </div>
                <p className="mt-3 text-[14px] leading-[1.5] opacity-90">{f.body}</p>
              </div>
              <div className="h-14 w-3 rounded-b-sm bg-[#8a8a8a]" />
            </div>
          ))}
        </div>
      </section>

      {/* ── Public works register ── */}
      <section className="relative z-10 px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pb-24">
        <h2 className="text-[clamp(2.2rem,5vw,4rem)] leading-[0.9] uppercase" style={POSTER}>Public works register</h2>
        <div className="mt-8 overflow-hidden rounded-[6px] border-2 bg-white" style={{ borderColor: C.ink }}>
          {project.highlights.map((h, i) => (
            <div key={i} className="grid md:grid-cols-[80px_1fr_260px] gap-3 md:gap-6 border-b-2 last:border-0 p-5" style={{ borderColor: C.ink }}>
              <span className="text-[28px] leading-none" style={{ ...POSTER, color: C.orange }}>{pad2(i + 1)}</span>
              <div>
                <h3 className="text-[18px] font-extrabold uppercase">{h.title}</h3>
                <p className="mt-1 text-[15px] leading-[1.6] opacity-80">{h.body}</p>
              </div>
              {h.file && (
                <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="self-start break-all text-[12px] font-bold underline underline-offset-4" style={{ color: C.blue }}>
                  {h.file} ↗
                </a>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          {project.stack.map((g) => (
            <div key={g.group} className="rounded-[6px] border-2 bg-white px-4 py-3" style={{ borderColor: C.ink }}>
              <span className="block text-[11px] font-extrabold uppercase tracking-[0.15em]" style={{ color: C.orange }}>Dept. of {g.group}</span>
              <span className="text-[14px]">{g.items.join(" · ")}</span>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <a href={project.repo} target="_blank" rel="noopener noreferrer" className="rounded-full px-6 py-3 text-[14px] font-extrabold uppercase text-white" style={{ backgroundColor: C.ink }}>View the code ↗</a>
          {project.live && (
            <a href={project.live} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 px-6 py-3 text-[14px] font-extrabold uppercase" style={{ borderColor: C.ink }}>Open the dashboard ↗</a>
          )}
        </div>
      </section>

      {/* ── Highway exit to next case ── */}
      <Link href={projectHref(next.slug)} className="group relative z-10 block px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pb-24">
        <div className="mx-auto max-w-[760px] rounded-[18px] border-[6px] border-white p-6 md:p-8 text-white shadow-[0_24px_50px_-20px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:-translate-y-1" style={{ backgroundColor: C.sign, outline: `3px solid ${C.sign}` }}>
          <div className="flex items-center justify-between">
            <span className="rounded-[6px] px-3 py-1 text-[14px] font-extrabold uppercase" style={{ backgroundColor: C.yellow, color: C.ink }}>Exit {next.index}</span>
            <span className="text-[44px] leading-none transition-transform duration-500 group-hover:translate-x-2">↗</span>
          </div>
          <span className="mt-4 block text-[clamp(3rem,9vw,6.5rem)] uppercase leading-[0.9]" style={POSTER}>{next.name}</span>
          <span className="mt-2 block text-[16px] opacity-90">{next.tagline}</span>
        </div>
        <div className="mx-auto flex max-w-[760px] justify-around">
          <div className="h-20 w-3 bg-[#8a8a8a]" />
          <div className="h-20 w-3 bg-[#8a8a8a]" />
        </div>
      </Link>

      <style>{`
        .nk-stamp { animation: nk-stamp .45s cubic-bezier(.2,1.6,.4,1); }
        @keyframes nk-stamp { from { transform: rotate(-8deg) scale(2); opacity: 0; } to { transform: rotate(-8deg) scale(1); opacity: 1; } }
      `}</style>
    </main>
  );
}
