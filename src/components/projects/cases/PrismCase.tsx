"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { interTight, plexMono, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* Prism — Swiss optics. White, black, a strict visible grid; scrolling
   sends the clinical note through a prism into three decisions. */

const W = {
  white: "#FFFFFF",
  black: "#0A0A0A",
  grey: "#6B6B6B",
  rule: "#E5E5E5",
  green: "#16A34A",
  amber: "#F59E0B",
  red: "#DC2626",
  violet: "#7C3AED",
};
const SANS = { fontFamily: "var(--f-inter-tight), Helvetica, Arial, sans-serif" };
const MONO = { fontFamily: "var(--f-plex-mono), ui-monospace, monospace" };
const SPECTRUM = "linear-gradient(90deg, #DC2626, #F59E0B, #EAB308, #16A34A, #0EA5E9, #7C3AED)";

const DECISIONS = [
  { label: "Approved", color: W.green, quote: "“Conservative therapy for 8 weeks documented; imaging confirms…”", checks: [true, true, true] },
  { label: "Action required", color: W.amber, quote: "“Physical therapy notes not attached.”", checks: [true, false, true] },
  { label: "Denied", color: W.red, quote: "“No documented trial of first-line treatment.”", checks: [false, true, false] },
];

export default function PrismCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".pr-in"), { y: 40, opacity: 0, duration: 1, ease: "power4.out", stagger: 0.06, delay: 0.2 });
      // pinned optics: beam enters, refracts into three rays
      const tl = gsap.timeline({
        scrollTrigger: { trigger: q(".pr-optics")[0], start: "top top", end: "+=120%", pin: true, scrub: 0.6 },
      });
      tl.fromTo(q(".pr-beam"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 1 })
        .fromTo(q(".pr-glass"), { fillOpacity: 0.04 }, { fillOpacity: 0.16, duration: 0.3 }, "-=0.2")
        .fromTo(q(".pr-ray"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 1.2, stagger: 0.12 })
        .fromTo(q(".pr-decision"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.12 }, "-=0.6");
      q(".pr-row").forEach((el) => {
        gsap.from(el, { opacity: 0, y: 30, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      return refreshAfterPins();
    },
    { scope: root }
  );

  return (
    <main ref={root} className={`${fontVars(interTight, plexMono)} relative min-h-screen w-full overflow-x-clip`} style={{ backgroundColor: W.white, color: W.black, ...SANS }}>
      <HeaderLogo ink={W.black} />

      {/* visible 12-col grid */}
      <div className="pointer-events-none absolute inset-0 hidden md:grid grid-cols-12 gap-0 pl-[56px] pr-[150px]" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => <span key={i} className="border-l" style={{ borderColor: W.rule }} />)}
      </div>

      {/* ── Title ── */}
      <section className="relative px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pt-[110px] pb-10">
        <div className="grid grid-cols-12 gap-y-6">
          <p className="pr-in col-span-12 md:col-span-6 text-[12px] uppercase tracking-[0.12em]" style={MONO}>Project {project.index} / {pad2(total)} — {project.category}</p>
          <p className="pr-in col-span-12 md:col-span-6 text-right text-[clamp(5rem,12vw,10rem)] font-black leading-[0.8] tracking-[-0.06em]" style={{ color: W.rule }}>{project.index}</p>
          <h1 className="pr-in col-span-12 text-[clamp(5rem,20vw,19rem)] font-black leading-[0.78] tracking-[-0.07em]">Prism</h1>
          <div className="pr-in col-span-12 h-[6px]" style={{ backgroundImage: SPECTRUM }} />
          <p className="pr-in col-span-12 md:col-span-7 text-[clamp(1.4rem,2.6vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.02em]">{project.tagline}</p>
          <p className="pr-in col-span-12 md:col-span-4 md:col-start-9 text-[15px] leading-[1.6]" style={{ color: W.grey }}>{project.summary}</p>
        </div>
      </section>

      {/* ── Optics (pinned) ── */}
      <section className="pr-optics relative h-screen overflow-hidden px-5 sm:px-8 md:pl-[56px] md:pr-[150px]">
        <div className="relative flex h-full flex-col justify-center">
          <svg viewBox="0 0 1000 420" className="w-full max-h-[48vh]" aria-hidden="true">
            <text x="0" y="196" fontSize="14" fontFamily="ui-monospace, monospace" fill={W.grey}>CLINICAL NOTE + PAYER POLICY</text>
            <line className="pr-beam" x1="0" y1="216" x2="430" y2="210" pathLength={1} strokeDasharray="1" stroke={W.black} strokeWidth="8" strokeLinecap="round" />
            <path className="pr-glass" d="M500 40 L 620 380 H 380 Z" fill={W.violet} fillOpacity="0.04" stroke={W.black} strokeWidth="3" strokeLinejoin="round" />
            {[
              ["M560 196 L 1000 70", W.green],
              ["M566 214 L 1000 214", W.amber],
              ["M560 232 L 1000 358", W.red],
            ].map(([d, c], i) => (
              <path key={i} className="pr-ray" d={d} pathLength={1} strokeDasharray="1" stroke={c} strokeWidth="10" strokeLinecap="round" fill="none" />
            ))}
          </svg>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {DECISIONS.map((d) => (
              <div key={d.label} className="pr-decision border-t-[6px] bg-white p-4 md:p-5" style={{ borderColor: d.color, boxShadow: "0 0 0 1px #E5E5E5" }}>
                <span className="text-[13px] font-black uppercase tracking-[0.04em]" style={{ color: d.color }}>{d.label}</span>
                <p className="mt-2 text-[14px] leading-[1.45]">{d.quote}</p>
                <div className="mt-3 flex gap-3 text-[11px]" style={MONO}>
                  {["criteria", "docs", "policy"].map((k, i) => (
                    <span key={k} style={{ color: d.checks[i] ? W.green : W.red }}>{d.checks[i] ? "✓" : "✕"} {k}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11px]" style={{ ...MONO, color: W.grey }}>Illustrative decisions — the three outcomes and evidence quote are how Prism answers.</p>
        </div>
      </section>

      {/* ── Problem ── */}
      <section className="relative px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-24 grid grid-cols-12 gap-y-6">
        <span className="col-span-12 md:col-span-3 text-[12px] uppercase tracking-[0.12em]" style={MONO}>01 — Problem</span>
        <p className="col-span-12 md:col-span-9 text-[clamp(2rem,4.4vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.04em]">{project.problem}</p>
      </section>

      {/* ── Steps ── */}
      <section className="relative px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-16 border-t" style={{ borderColor: W.black }}>
        <span className="text-[12px] uppercase tracking-[0.12em]" style={MONO}>02 — Pipeline</span>
        <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {project.steps.map((s, i) => (
            <div key={i} className="pr-row">
              <span className="block text-[96px] font-black leading-[0.8] tracking-[-0.06em]" style={{ color: [W.red, W.amber, "#EAB308", W.green, "#0EA5E9"][i % 5] }}>{i + 1}</span>
              <h3 className="mt-4 text-[22px] font-bold tracking-[-0.02em]">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.6]" style={{ color: W.grey }}>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features table ── */}
      <section className="relative px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20 border-t" style={{ borderColor: W.black }}>
        <span className="text-[12px] uppercase tracking-[0.12em]" style={MONO}>03 — Capabilities</span>
        <div className="mt-8">
          {project.features.map((f, i) => (
            <div key={i} className="pr-row grid grid-cols-12 gap-y-1 border-b py-5" style={{ borderColor: W.rule }}>
              <span className="col-span-2 md:col-span-1 text-[14px]" style={MONO}>{pad2(i + 1)}</span>
              <h3 className="col-span-10 md:col-span-4 text-[22px] font-bold tracking-[-0.02em]">{f.title}</h3>
              <p className="col-span-12 md:col-span-7 text-[15px] leading-[1.6]" style={{ color: W.grey }}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Engineering + numbers ── */}
      <section className="relative px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20 border-t" style={{ borderColor: W.black }}>
        <span className="text-[12px] uppercase tracking-[0.12em]" style={MONO}>04 — Engineering</span>
        <div className="mt-8 grid gap-10 md:grid-cols-3">
          {project.highlights.map((h, i) => (
            <div key={i} className="pr-row border-t-4 pt-5" style={{ borderColor: W.black }}>
              <h3 className="text-[22px] font-bold leading-tight tracking-[-0.02em]">{h.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.6]" style={{ color: W.grey }}>{h.body}</p>
              {h.file && <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[12px] underline underline-offset-4" style={MONO}>{h.file} ↗</a>}
            </div>
          ))}
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          {project.numbers.map((n, i) => (
            <div key={i}>
              <span className="block text-[clamp(5rem,9vw,8rem)] font-black leading-[0.8] tracking-[-0.06em]">{n.value}</span>
              <span className="mt-2 block text-[14px] font-semibold">{n.label}</span>
            </div>
          ))}
          <div className="sm:col-span-2 text-[14px] leading-[1.8]" style={MONO}>
            {project.stack.map((g) => (
              <div key={g.group}><span style={{ color: W.grey }}>{g.group}: </span>{g.items.join(", ")}</div>
            ))}
            <a href={project.repo} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block bg-black px-4 py-2 text-white">GitHub ↗</a>
          </div>
        </div>
      </section>

      {/* ── Next ── */}
      <Link href={projectHref(next.slug)} data-logo-ink={W.white} className="group relative block overflow-hidden px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20 text-white" style={{ backgroundColor: W.black }}>
        <div className="absolute inset-x-0 top-0 h-[6px] origin-left scale-x-[0.15] transition-transform duration-700 group-hover:scale-x-100" style={{ backgroundImage: SPECTRUM }} />
        <span className="text-[12px] uppercase tracking-[0.12em] text-white/60" style={MONO}>Next — {next.index}</span>
        <span className="mt-4 block text-[clamp(4rem,14vw,13rem)] font-black leading-[0.8] tracking-[-0.07em]">{next.name}</span>
        <span className="mt-4 block max-w-[40ch] text-[16px] text-white/70">{next.tagline}</span>
      </Link>
    </main>
  );
}
