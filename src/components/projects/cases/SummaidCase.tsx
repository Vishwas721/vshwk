"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { newsreader, plexMono, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* SummAID — a clinical patient chart. Paper-white record, serif + mono,
   highlighter sweeps, glass-box citations that light up their source. */

const C = {
  paper: "#F7F8FA",
  sheet: "#FFFFFF",
  ink: "#0F1E36",
  muted: "#5B6B85",
  rule: "#D6DDE8",
  blue: "#2563EB",
  hl: "#FFE27A",
  red: "#C93C3C",
};
const SERIF = { fontFamily: "var(--f-newsreader), Georgia, serif" };
const MONO = { fontFamily: "var(--f-plex-mono), ui-monospace, monospace" };

const CHART = [
  ["I", "Presenting problem", "problem"],
  ["II", "Procedure", "procedure"],
  ["III", "Vitals", "vitals"],
  ["IV", "Treatment plan", "plan"],
  ["V", "Clinician notes", "notes"],
  ["VI", "Prescription", "rx"],
] as const;

export default function SummaidCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);
  const [activeCite, setActiveCite] = useState<number | null>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".sa-rise"), { y: 30, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, delay: 0.2 });
      // highlighter sweeps
      q(".sa-hl").forEach((el) => {
        gsap.fromTo(el, { backgroundSize: "0% 100%" }, {
          backgroundSize: "100% 100%", ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", end: "top 45%", scrub: true },
        });
      });
      // treatment plan ticks
      q(".sa-tick").forEach((el) => {
        gsap.fromTo(el, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 80%", once: true } });
      });
      // vitals ecg line
      gsap.fromTo(q(".sa-ecg"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: q(".sa-vitals")[0], start: "top 75%", end: "bottom 40%", scrub: true } });
      return refreshAfterPins();
    },
    { scope: root }
  );

  const barcode = Array.from({ length: 46 }, (_, i) => ((i * 7919) % 5) + 1);

  return (
    <main ref={root} className={`${fontVars(newsreader, plexMono)} relative min-h-screen w-full overflow-x-clip`} style={{ backgroundColor: C.paper, color: C.ink }}>
      <HeaderLogo ink={C.ink} />

      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pt-[96px] pb-24">
        {/* ── Record header ── */}
        <header className="sa-rise rounded-[4px] border bg-white" style={{ borderColor: C.rule }}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-3" style={{ borderColor: C.rule, ...MONO }}>
            <span className="text-[11px] tracking-[0.18em]" style={{ color: C.muted }}>PATIENT RECORD · CASE {project.index}/{pad2(total)}</span>
            <span className="flex h-7 items-end gap-[2px]" aria-hidden="true">
              {barcode.map((w, i) => (
                <span key={i} style={{ width: w, height: i % 9 === 0 ? 28 : 22, backgroundColor: C.ink }} />
              ))}
            </span>
          </div>
          <dl className="grid grid-cols-2 md:grid-cols-4 text-[12px]" style={MONO}>
            {[
              ["MRN", `SA-${project.index}-2025`],
              ["ADMITTED", project.timeline],
              ["ATTENDING", project.team],
              ["CONDITION", project.status.split(" — ")[0]],
            ].map(([k, v], i) => (
              <div key={k} className={`px-5 py-3 ${i < 3 ? "md:border-r" : ""} ${i % 2 === 0 ? "border-r md:border-r" : ""} ${i < 2 ? "border-b md:border-b-0" : ""}`} style={{ borderColor: C.rule }}>
                <dt style={{ color: C.muted }}>{k}</dt>
                <dd className="mt-1 uppercase">{v}</dd>
              </div>
            ))}
          </dl>
        </header>

        {/* ── Title block ── */}
        <section className="mt-14 md:mt-20 grid md:grid-cols-[1fr_380px] gap-10 items-end">
          <div>
            <p className="sa-rise text-[12px] tracking-[0.2em] uppercase" style={{ ...MONO, color: C.blue }}>Chief complaint</p>
            <h1 className="sa-rise mt-3 text-[clamp(4.5rem,13vw,11rem)] leading-[0.85] tracking-[-0.03em] italic" style={SERIF}>
              {project.name}
            </h1>
            <p className="sa-rise mt-6 max-w-[28ch] text-[clamp(1.4rem,2.6vw,2.2rem)] leading-[1.2]" style={SERIF}>
              “{project.tagline}”
            </p>
          </div>
          {/* Summary card with citations */}
          <aside className="sa-rise rounded-[6px] p-6 text-white shadow-[0_30px_60px_-30px_rgba(15,30,54,0.6)]" style={{ backgroundColor: C.blue }}>
            <p className="text-[11px] tracking-[0.2em] uppercase opacity-80" style={MONO}>AI summary · verified</p>
            <ul className="mt-4 space-y-3 text-[15px] leading-[1.45]" style={SERIF}>
              <li>Reads every report PDF on-premise.<sup className="ml-1 rounded bg-white/20 px-1 text-[10px]" style={MONO}>[1]</sup></li>
              <li>Writes journey, status and plan.<sup className="ml-1 rounded bg-white/20 px-1 text-[10px]" style={MONO}>[2]</sup></li>
              <li>Every line links to its source.<sup className="ml-1 rounded bg-white/20 px-1 text-[10px]" style={MONO}>[3]</sup></li>
            </ul>
          </aside>
        </section>

        {/* ── Chart body: sticky index + document ── */}
        <div className="mt-20 md:mt-28 grid md:grid-cols-[200px_1fr] gap-10 md:gap-14">
          <nav className="hidden md:block">
            <ol className="sticky top-[110px] space-y-3 text-[12px]" style={MONO}>
              {CHART.map(([n, label, id]) => (
                <li key={id}>
                  <a href={`#sa-${id}`} className="flex gap-3 transition-colors hover:text-[#2563EB]" style={{ color: C.muted }} onClick={(e) => { e.preventDefault(); document.getElementById(`sa-${id}`)?.scrollIntoView({ behavior: "smooth" }); }}>
                    <span className="w-6">{n}.</span>
                    <span className="uppercase tracking-[0.1em]">{label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="min-w-0 space-y-24 md:space-y-32">
            {/* I. Problem + summary */}
            <section id="sa-problem">
              <SectionHead n="I" title="Presenting problem" />
              <p className="mt-6 text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.25]" style={SERIF}>
                {project.problem.split(", and ").map((part, i, arr) => (
                  <span key={i}>
                    <span className="sa-hl bg-no-repeat" style={{ backgroundImage: `linear-gradient(${C.hl}, ${C.hl})`, backgroundSize: "0% 100%" }}>{part}</span>
                    {i < arr.length - 1 ? ", and " : ""}
                  </span>
                ))}
              </p>
              <p className="mt-8 max-w-[62ch] text-[18px] leading-[1.7]" style={{ ...SERIF, color: C.muted }}>{project.summary}</p>
            </section>

            {/* II. Procedure */}
            <section id="sa-procedure">
              <SectionHead n="II" title="Procedure" />
              <ol className="mt-8 border-l-2" style={{ borderColor: C.rule }}>
                {project.steps.map((s, i) => (
                  <li key={i} className="relative pl-8 pb-10 last:pb-0">
                    <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 bg-white" style={{ borderColor: C.blue }} />
                    <span className="text-[11px] tracking-[0.15em]" style={{ ...MONO, color: C.blue }}>T+00:{pad2((i + 1) * 7)} · STEP {pad2(i + 1)}</span>
                    <h3 className="mt-1 text-[26px] leading-tight" style={SERIF}>{s.title}</h3>
                    <p className="mt-2 max-w-[58ch] text-[16px] leading-[1.65]" style={{ color: C.muted }}>{s.body}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* III. Vitals */}
            <section id="sa-vitals" className="sa-vitals">
              <SectionHead n="III" title="Vitals" />
              <div className="mt-8 overflow-hidden rounded-[10px] bg-[#0B1626] p-6 md:p-8 text-[#7CF3B5]" style={MONO}>
                <svg viewBox="0 0 600 80" className="w-full h-[70px]" aria-hidden="true">
                  <path className="sa-ecg" pathLength={1} strokeDasharray="1" d="M0 40 H110 l10 -6 l8 6 H190 l6 -30 l8 60 l7 -40 l5 10 H330 l10 -6 l8 6 H420 l6 -30 l8 60 l7 -40 l5 10 H600" fill="none" stroke="#7CF3B5" strokeWidth="2" />
                </svg>
                <div className="mt-6 grid gap-6 sm:grid-cols-3">
                  {project.numbers.map((n, i) => (
                    <div key={i} className="border-t border-[#7CF3B5]/25 pt-4">
                      <span className="block text-[clamp(2.6rem,5vw,3.6rem)] leading-none">{n.value}</span>
                      <span className="mt-2 block text-[11px] uppercase tracking-[0.15em] text-[#7CF3B5]/80">{n.label}</span>
                      {n.note && <span className="mt-1 block text-[10px] uppercase tracking-[0.1em] text-[#7CF3B5]/50">{n.note}</span>}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* IV. Treatment plan */}
            <section id="sa-plan">
              <SectionHead n="IV" title="Treatment plan" />
              <ul className="mt-8 divide-y" style={{ borderColor: C.rule }}>
                {project.features.map((f, i) => (
                  <li key={i} className="flex gap-5 py-6" style={{ borderColor: C.rule }}>
                    <svg viewBox="0 0 28 28" className="mt-1 h-7 w-7 shrink-0" aria-hidden="true">
                      <rect x="1" y="1" width="26" height="26" rx="5" fill="white" stroke={C.ink} strokeOpacity="0.4" />
                      <path className="sa-tick" pathLength={1} strokeDasharray="1" d="M7 14 l5 5 l9 -11" fill="none" stroke={C.blue} strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    <div>
                      <h3 className="text-[22px] leading-tight" style={SERIF}>{f.title}</h3>
                      <p className="mt-1 text-[16px] leading-[1.6]" style={{ color: C.muted }}>{f.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* V. Clinician notes with glass-box citations */}
            <section id="sa-notes">
              <SectionHead n="V" title="Clinician notes" />
              <div className="mt-8 grid lg:grid-cols-[1fr_300px] gap-8">
                <div className="space-y-7">
                  {project.highlights.map((h, i) => (
                    <p
                      key={i}
                      onMouseEnter={() => setActiveCite(i)}
                      onMouseLeave={() => setActiveCite(null)}
                      onFocus={() => setActiveCite(i)}
                      onBlur={() => setActiveCite(null)}
                      tabIndex={0}
                      className="cursor-help rounded-[4px] p-3 -m-3 text-[19px] leading-[1.6] outline-none transition-colors"
                      style={{ ...SERIF, backgroundColor: activeCite === i ? `${C.hl}99` : "transparent" }}
                    >
                      <strong className="font-semibold">{h.title}.</strong> {h.body}
                      <sup className="ml-1 rounded px-1 text-[11px] text-white" style={{ ...MONO, backgroundColor: C.blue }}>[{i + 1}]</sup>
                    </p>
                  ))}
                </div>
                <aside className="space-y-3 text-[12px]" style={MONO}>
                  <p className="tracking-[0.15em] uppercase" style={{ color: C.muted }}>Sources</p>
                  {project.highlights.map((h, i) =>
                    h.file ? (
                      <a
                        key={i}
                        href={repoPath(project.repo, h.file)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-[6px] border bg-white p-3 transition-all"
                        style={{ borderColor: activeCite === i ? C.blue : C.rule, boxShadow: activeCite === i ? `0 0 0 3px ${C.blue}33` : "none" }}
                      >
                        <span style={{ color: C.blue }}>[{i + 1}]</span> {h.file} ↗
                      </a>
                    ) : null
                  )}
                </aside>
              </div>
            </section>

            {/* VI. Prescription (stack) */}
            <section id="sa-rx">
              <SectionHead n="VI" title="Prescription" />
              <div className="mt-8 rounded-[6px] border bg-white p-6 md:p-8" style={{ borderColor: C.rule }}>
                <div className="flex items-baseline justify-between">
                  <span className="text-[56px] leading-none italic" style={{ ...SERIF, color: C.blue }}>Rx</span>
                  <span className="text-[11px] tracking-[0.15em] uppercase" style={{ ...MONO, color: C.muted }}>Dispense as written</span>
                </div>
                <table className="mt-6 w-full text-left text-[14px]" style={MONO}>
                  <tbody>
                    {project.stack.map((g) => (
                      <tr key={g.group} className="border-t align-top" style={{ borderColor: C.rule }}>
                        <th className="w-[120px] py-3 pr-4 font-normal uppercase tracking-[0.1em]" style={{ color: C.muted }}>{g.group}</th>
                        <td className="py-3">{g.items.join(" · ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
                  <div>
                    <span className="block text-[34px] italic leading-none" style={SERIF}>Vishwas K</span>
                    <span className="mt-2 block w-56 border-t pt-1 text-[10px] tracking-[0.15em] uppercase" style={{ ...MONO, borderColor: C.ink, color: C.muted }}>Attending engineer</span>
                  </div>
                  <a href={project.repo} target="_blank" rel="noopener noreferrer" className="rounded-full px-5 py-3 text-[12px] tracking-[0.15em] uppercase text-white transition-transform hover:-translate-y-0.5" style={{ ...MONO, backgroundColor: C.ink }}>
                    Open full record on GitHub ↗
                  </a>
                </div>
              </div>
            </section>
          </article>
        </div>
      </div>

      {/* ── Referral to next case ── */}
      <Link href={projectHref(next.slug)} data-logo-ink={C.paper} className="group block border-t px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-16 md:py-24 text-white" style={{ backgroundColor: C.ink, borderColor: C.rule }}>
        <span className="text-[11px] tracking-[0.2em] uppercase opacity-70" style={MONO}>Referral → case {next.index}</span>
        <span className="mt-4 flex items-end justify-between gap-6">
          <span className="text-[clamp(3.5rem,10vw,9rem)] leading-[0.9] italic transition-transform duration-500 group-hover:translate-x-3" style={SERIF}>{next.name}</span>
          <span className="text-[clamp(2rem,5vw,4rem)] transition-transform duration-500 group-hover:translate-x-2">→</span>
        </span>
        <span className="mt-3 block max-w-[44ch] text-[16px] opacity-70" style={SERIF}>{next.tagline}</span>
      </Link>
    </main>
  );
}

function SectionHead({ n, title }: { n: string; title: string }) {
  return (
    <div className="flex items-baseline gap-4 border-b pb-3" style={{ borderColor: C.rule }}>
      <span className="text-[13px]" style={{ ...MONO, color: C.blue }}>{n}.</span>
      <h2 className="text-[clamp(1.8rem,3.2vw,2.6rem)] leading-none" style={SERIF}>{title}</h2>
    </div>
  );
}
