"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { specialElite, courierPrime, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* Preuve — a detective's case board. Manila folders, typewriter, red
   string between evidence, VERIFIED stamps that slam down. */

const P = {
  cork: "#7A5A3A",
  paper: "#F4EEDF",
  manila: "#E6C687",
  ink: "#1E1A13",
  red: "#C2361F",
  green: "#2F6B4F",
  muted: "#6E6553",
};
const TYPE = { fontFamily: "var(--f-special-elite), 'Courier New', monospace" };
const BODY = { fontFamily: "var(--f-courier), 'Courier New', monospace" };

// board positions for the step cards (desktop), % of board
const BOARD = [
  [4, 6, -4], [38, 2, 3], [70, 10, -2], [14, 54, 2], [52, 50, -3], [80, 58, 4],
];
const QUOTES = [
  ["“We still email PDFs of site photos every Friday.”", true],
  ["“Progress reports take my PM most of a day.”", true],
  ["“Everyone in construction hates their software.”", false],
] as const;

export default function PreuveCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      // typewriter title
      gsap.from(q(".pv-char"), { opacity: 0, duration: 0.01, stagger: 0.09, delay: 0.4 });
      gsap.from(q(".pv-confidential"), { scale: 2.4, opacity: 0, rotate: -30, duration: 0.5, ease: "back.out(2)", delay: 1.3 });
      // string draws between pinned cards
      gsap.fromTo(q(".pv-string"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: q(".pv-board")[0], start: "top 70%", end: "bottom 60%", scrub: true } });
      gsap.from(q(".pv-card"), { y: -30, opacity: 0, rotate: 0, duration: 0.6, ease: "back.out(1.6)", stagger: 0.1, scrollTrigger: { trigger: q(".pv-board")[0], start: "top 75%", once: true } });
      // stamps slam
      q(".pv-stamp").forEach((el) => {
        gsap.from(el, { scale: 3, opacity: 0, duration: 0.35, ease: "power4.in", scrollTrigger: { trigger: el, start: "top 80%", once: true } });
      });
      q(".pv-reject").forEach((el) => {
        gsap.to(el, { rotate: 14, y: 30, opacity: 0.45, duration: 0.8, ease: "power2.in", scrollTrigger: { trigger: el, start: "top 65%", once: true } });
      });
      gsap.from(q(".pv-tag"), { rotate: () => gsap.utils.random(-25, 25), y: 40, opacity: 0, duration: 0.8, ease: "elastic.out(1, 0.6)", stagger: 0.07, scrollTrigger: { trigger: q(".pv-exhibits")[0], start: "top 75%", once: true } });
      return refreshAfterPins();
    },
    { scope: root }
  );

  const cork = {
    backgroundColor: P.cork,
    backgroundImage: "radial-gradient(rgba(0,0,0,0.18) 1px, transparent 1.5px), radial-gradient(rgba(255,230,190,0.12) 1px, transparent 1.5px)",
    backgroundSize: "7px 7px, 11px 11px",
    backgroundPosition: "0 0, 3px 5px",
  };

  return (
    <main ref={root} className={`${fontVars(specialElite, courierPrime)} relative min-h-screen w-full overflow-x-clip`} style={{ ...cork, color: P.ink, ...BODY }}>
      <HeaderLogo ink={P.paper} />

      {/* ── Case folder ── */}
      <section className="relative px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pt-[110px] pb-20">
        <div className="relative mx-auto max-w-[980px]">
          {/* tab */}
          <div className="ml-6 inline-block rounded-t-[10px] px-6 pt-3 pb-2 text-[13px]" style={{ ...TYPE, backgroundColor: P.manila }}>
            CASE NO. {project.index}/{pad2(total)}
          </div>
          <div className="relative rounded-[4px] rounded-tl-none p-6 sm:p-10 md:p-14 shadow-[0_40px_60px_-30px_rgba(0,0,0,0.7)]" style={{ backgroundColor: P.manila }}>
            <div className="rounded-[2px] p-6 sm:p-10 shadow-[0_2px_0_rgba(0,0,0,0.1)]" style={{ backgroundColor: P.paper, backgroundImage: "repeating-linear-gradient(0deg, transparent 0 31px, rgba(30,26,19,0.06) 31px 32px)" }}>
              <p className="text-[13px] tracking-[0.15em]" style={{ color: P.muted }}>SUBJECT: STARTUP IDEA · OPENED {project.timeline.toUpperCase()}</p>
              <h1 className="mt-6 text-[clamp(4rem,13vw,9.5rem)] leading-[0.9]" style={TYPE} aria-label={project.name}>
                {project.name.toUpperCase().split("").map((c, i) => (
                  <span key={i} className="pv-char" aria-hidden="true">{c}</span>
                ))}
              </h1>
              <p className="mt-6 max-w-[40ch] text-[clamp(1.1rem,1.8vw,1.4rem)] leading-[1.5]">{project.tagline} {project.problem}</p>
              <p className="mt-8 max-w-[62ch] text-[15px] leading-[1.75]" style={{ color: P.muted }}>{project.summary}</p>
            </div>
            <div className="pv-confidential absolute right-6 top-10 md:right-14 md:top-16 -rotate-[14deg] rounded-[4px] border-[5px] px-4 py-2 text-[clamp(1.2rem,3vw,2.2rem)] opacity-85" style={{ ...TYPE, color: P.red, borderColor: P.red }}>
              CONFIDENTIAL
            </div>
            <div className="absolute -top-3 left-1/2 h-10 w-24 -translate-x-1/2 rotate-[-3deg] opacity-70" style={{ backgroundColor: "#e9e1c9" }} aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ── The board: steps as pinned cards with red string ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-16">
        <h2 className="mx-auto max-w-[1100px] text-[clamp(2.4rem,5vw,4rem)] text-[#F4EEDF]" style={TYPE}>The method</h2>
        <div className="pv-board relative mx-auto mt-10 max-w-[1100px] md:h-[760px]">
          {/* string (desktop) */}
          <svg className="pointer-events-none absolute inset-0 hidden h-full w-full md:block" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path
              className="pv-string"
              pathLength={1}
              strokeDasharray="1"
              vectorEffect="non-scaling-stroke"
              d={BOARD.slice(0, project.steps.length).map(([x, y], i) => `${i ? "L" : "M"}${x + 9} ${y + 10}`).join(" ")}
              fill="none"
              stroke={P.red}
              strokeWidth="2.5"
            />
          </svg>
          {/* string (phones) */}
          <div className="absolute left-[18px] top-0 bottom-0 w-[3px] md:hidden" style={{ backgroundColor: P.red }} />
          <ol className="relative space-y-6 md:space-y-0 md:h-full">
            {project.steps.map((s, i) => (
              <li
                key={i}
                className="pv-card relative ml-10 md:ml-0 md:absolute md:left-[var(--x)] md:top-[var(--y)] md:w-[23%] rounded-[2px] p-5 shadow-[0_18px_30px_-12px_rgba(0,0,0,0.6)]"
                style={{ backgroundColor: i % 2 ? "#FFF8E6" : P.paper, "--x": `${BOARD[i][0]}%`, "--y": `${BOARD[i][1]}%`, transform: `rotate(${BOARD[i][2]}deg)` } as React.CSSProperties}
              >
                <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full shadow-[0_2px_3px_rgba(0,0,0,0.5)]" style={{ backgroundColor: P.red }} />
                <span className="text-[12px]" style={{ color: P.red }}>EVIDENCE #{pad2(i + 1)}</span>
                <h3 className="mt-2 text-[22px] leading-tight" style={TYPE}>{s.title}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.55]">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Verification: stamps ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20" style={{ backgroundColor: P.paper }}>
        <div className="mx-auto max-w-[1100px]">
          <h2 className="text-[clamp(2.4rem,5vw,4rem)]" style={TYPE}>Every quote is checked</h2>
          <p className="mt-3 max-w-[56ch] text-[15px] leading-[1.7]" style={{ color: P.muted }}>
            Preuve re-fetches each cited page itself. A quote survives only if it is really there — otherwise it comes off the board.
          </p>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {QUOTES.map(([q, ok], i) => (
              <div key={i} className={`relative rounded-[2px] p-6 shadow-[0_14px_30px_-16px_rgba(0,0,0,0.5)] ${ok ? "" : "pv-reject"}`} style={{ backgroundColor: "#fff", transform: `rotate(${[-2, 1.5, -1][i]}deg)` }}>
                <p className="text-[20px] leading-[1.35]" style={TYPE}>{q}</p>
                <p className="mt-3 text-[11px]" style={{ color: P.muted }}>source: interview notes · fetched &amp; matched</p>
                <span className="pv-stamp absolute -bottom-5 right-4 -rotate-[10deg] rounded-[4px] border-[4px] bg-white/70 px-3 py-1 text-[18px]" style={{ ...TYPE, color: ok ? P.green : P.red, borderColor: ok ? P.green : P.red }}>
                  {ok ? "VERIFIED" : "QUOTE NOT FOUND"}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-12 text-[11px]" style={{ color: P.muted }}>* Illustrative quotes. The verification rule is the real one.</p>

          {/* lab report numbers */}
          <div className="mt-16 grid gap-6 border-t-2 border-dashed pt-10 md:grid-cols-3" style={{ borderColor: P.ink }}>
            {project.numbers.map((n, i) => (
              <div key={i}>
                <span className="block text-[clamp(3rem,6vw,4.6rem)] leading-none" style={{ ...TYPE, color: i === 0 ? P.green : P.ink }}>{n.value}</span>
                <span className="mt-2 block text-[13px] uppercase tracking-[0.08em]">{n.label}</span>
                {n.note && <span className="block text-[12px]" style={{ color: P.muted }}>{n.note}</span>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Exhibits ── */}
      <section className="pv-exhibits px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-24">
        <h2 className="mx-auto max-w-[1100px] text-[clamp(2.4rem,5vw,4rem)] text-[#F4EEDF]" style={TYPE}>Exhibits</h2>
        <div className="mx-auto mt-12 grid max-w-[1100px] gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {project.features.map((f, i) => (
            <div key={i} className="pv-tag relative" style={{ transform: `rotate(${[-3, 2, -1, 3, -2][i % 5]}deg)` }}>
              <div className="relative rounded-[6px] p-6 pl-14 shadow-[0_18px_30px_-14px_rgba(0,0,0,0.6)]" style={{ backgroundColor: P.manila, clipPath: "polygon(16% 0, 100% 0, 100% 100%, 16% 100%, 0 50%)" }}>
                <span className="absolute left-[7%] top-1/2 h-4 w-4 -translate-y-1/2 rounded-full" style={{ backgroundColor: P.cork, boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.2)" }} />
                <span className="text-[12px]" style={{ color: P.red }}>EXHIBIT {String.fromCharCode(65 + i)}</span>
                <h3 className="mt-1 text-[21px] leading-tight" style={TYPE}>{f.title}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.55]">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Findings memos ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pb-24">
        <div className="mx-auto max-w-[900px] space-y-8">
          {project.highlights.map((h, i) => (
            <article key={i} className="rounded-[2px] p-6 sm:p-10 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.7)]" style={{ backgroundColor: P.paper, transform: `rotate(${i % 2 ? 0.6 : -0.6}deg)` }}>
              <div className="flex flex-wrap justify-between gap-2 border-b-2 border-dashed pb-3 text-[12px]" style={{ borderColor: P.ink }}>
                <span>MEMO · FINDING {pad2(i + 1)}</span>
                <span style={{ color: P.muted }}>TO: whoever reads this · RE: how it works</span>
              </div>
              <h3 className="mt-5 text-[26px]" style={TYPE}>{h.title}</h3>
              <p className="mt-3 text-[15px] leading-[1.75]">{h.body}</p>
              {h.file && (
                <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block border-b-2 text-[13px]" style={{ borderColor: P.red, color: P.red }}>
                  see attached: {h.file} ↗
                </a>
              )}
            </article>
          ))}

          <div className="rounded-[2px] p-6 sm:p-10" style={{ backgroundColor: P.paper }}>
            <h3 className="text-[22px]" style={TYPE}>Tools of the investigation</h3>
            <ul className="mt-4 space-y-2 text-[14px]">
              {project.stack.map((g) => (
                <li key={g.group}><span style={{ color: P.red }}>{g.group}:</span> {g.items.join(", ")}</li>
              ))}
            </ul>
            <p className="mt-6 text-[13px]" style={{ color: P.muted }}>Status: {project.status}</p>
            <a href={project.repo} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block rounded-[2px] px-5 py-3 text-[14px] text-[#F4EEDF]" style={{ ...TYPE, backgroundColor: P.ink }}>
              Open the case files on GitHub ↗
            </a>
          </div>
        </div>
      </section>

      {/* ── Next case folder ── */}
      <Link href={projectHref(next.slug)} className="group block px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pb-24">
        <div className="mx-auto max-w-[980px] transition-transform duration-500 group-hover:-translate-y-2">
          <div className="ml-6 inline-block rounded-t-[10px] px-6 pt-3 pb-2 text-[13px]" style={{ ...TYPE, backgroundColor: "#d8b26a" }}>NEXT CASE · {next.index}</div>
          <div className="rounded-[4px] rounded-tl-none p-8 md:p-12" style={{ backgroundColor: "#d8b26a" }}>
            <span className="block text-[clamp(3rem,9vw,6.5rem)] leading-[0.9]" style={TYPE}>{next.name.toUpperCase()} →</span>
            <span className="mt-3 block text-[15px]">{next.tagline}</span>
          </div>
        </div>
      </Link>
    </main>
  );
}
