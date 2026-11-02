"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { crimson, kalam, courierPrime, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* Honesta — an exam paper, proctored live. The risk score at the bottom
   uses Honesta's own weights against what you do on this page. */

const E = {
  desk: "#E9E6DE",
  paper: "#FDFDF8",
  ink: "#1F2937",
  pencil: "#4B5563",
  rule: "#C7D7EE",
  margin: "#E8A0A0",
  red: "#DC2626",
  amber: "#D97706",
  blue: "#1D4ED8",
};
const PRINT = { fontFamily: "var(--f-crimson), Georgia, serif" };
const HAND = { fontFamily: "var(--f-kalam), cursive" };
const MONO = { fontFamily: "var(--f-courier), ui-monospace, monospace" };

// Honesta's weights (backend/server.js): mouse +1 (10 s cooldown), keystroke +2, tab switch +10
const WARN = 20;
const LOCK = 50;

const MCQ = [
  "A plagiarism checker for submitted essays",
  "Live, risk-scored proctoring for browser exams",
  "A video-call recorder for invigilators",
  "A spreadsheet of exam results",
];

export default function HonestaCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);
  const [risk, setRisk] = useState(0);
  const [events, setEvents] = useState<string[]>([]);
  const [answer, setAnswer] = useState<number | null>(null);
  const [dismissedLock, setDismissedLock] = useState(false);

  // ── live proctoring of this page ──
  useEffect(() => {
    let lastMouse = 0;
    const bump = (pts: number, label: string) => {
      setRisk((r) => Math.min(LOCK + 10, r + pts));
      setEvents((ev) => [`${label} +${pts}`, ...ev].slice(0, 4));
    };
    const onMouse = () => {
      const now = Date.now();
      if (now - lastMouse > 10_000) {
        lastMouse = now;
        bump(1, "mouse activity");
      }
    };
    const onKey = () => bump(2, "keystroke");
    const onVis = () => {
      if (document.visibilityState === "hidden") bump(10, "tab switch");
    };
    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const reset = () => {
    setRisk(0);
    setEvents([]);
    setDismissedLock(false);
  };

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".hn-sheet"), { y: 60, rotate: 2, opacity: 0, duration: 1.1, ease: "power3.out", delay: 0.15 });
      q(".hn-mark").forEach((el) => {
        gsap.from(el, { scale: 0, rotate: -40, opacity: 0, duration: 0.5, ease: "back.out(2.5)", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
      q(".hn-write").forEach((el) => {
        gsap.from(el, { clipPath: "inset(0 100% 0 0)", duration: 1.2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
      return refreshAfterPins();
    },
    { scope: root }
  );

  const level = risk >= LOCK ? "locked" : risk >= WARN ? "warn" : "ok";
  const ruled = {
    backgroundColor: E.paper,
    backgroundImage: `linear-gradient(90deg, transparent 54px, ${E.margin} 54px, ${E.margin} 56px, transparent 56px), repeating-linear-gradient(0deg, transparent 0 31px, ${E.rule} 31px 32px)`,
  };

  return (
    <main ref={root} className={`${fontVars(crimson, kalam, courierPrime)} relative min-h-screen w-full overflow-x-clip`} style={{ backgroundColor: E.desk, color: E.ink, ...PRINT }}>
      <HeaderLogo ink={E.ink} />

      <div className="px-3 sm:px-8 md:pl-[56px] xl:pl-[340px] md:pr-[150px] pt-[100px] pb-40">
        <article className="hn-sheet mx-auto max-w-[920px] rounded-[2px] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.45)]" style={ruled}>
          <div className="pl-[72px] pr-5 sm:pr-10 py-10">
            {/* ── Paper header ── */}
            <header className="border-b-2 pb-6" style={{ borderColor: E.ink }}>
              <div className="flex flex-wrap justify-between gap-2 text-[13px] uppercase tracking-[0.15em]" style={MONO}>
                <span>Online examination</span>
                <span>Paper {project.index} / {pad2(total)}</span>
              </div>
              <h1 className="mt-4 text-[clamp(3.6rem,10vw,7.5rem)] font-bold leading-[0.9] tracking-[-0.02em]">{project.name}</h1>
              <p className="mt-2 text-[20px] italic" style={{ color: E.pencil }}>{project.category.toLowerCase()} · maximum marks: 50 (lock)</p>
              <dl className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2 text-[16px]">
                {[["Candidate", "Vishwas K"], ["Duration", project.timeline], ["Centre", project.team], ["Result", project.status.split(" — ")[0]]].map(([k, v]) => (
                  <div key={k} className="flex items-baseline gap-3 border-b border-dotted" style={{ borderColor: E.pencil }}>
                    <dt className="shrink-0 text-[13px] uppercase tracking-[0.12em]" style={MONO}>{k}:</dt>
                    <dd className="text-[20px]" style={{ ...HAND, color: E.blue }}>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 rounded-[2px] border-2 p-4 text-[15px] leading-[1.6]" style={{ borderColor: E.ink }}>
                <b>Instructions.</b> This paper is proctored live. Mouse activity, keystrokes and tab switches are scored exactly as Honesta scores them —
                a warning at <b>{WARN}</b>, a lock at <b>{LOCK}</b>. <i>Go on, try switching tabs.</i>
              </div>
            </header>

            {/* ── Q1 MCQ ── */}
            <Question n={1} marks={1} q="What does this project do? (Choose one.)">
              <ul className="mt-4 space-y-3">
                {MCQ.map((opt, i) => {
                  const picked = answer === i;
                  const correct = i === 1;
                  return (
                    <li key={i}>
                      <button type="button" onClick={() => setAnswer(i)} className="flex items-center gap-4 text-left text-[18px]">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-[13px]" style={{ ...MONO, borderColor: E.ink, backgroundColor: picked ? E.ink : "transparent", color: picked ? E.paper : E.ink }}>
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{opt}</span>
                        {picked && <span className="text-[26px]" style={{ ...HAND, color: correct ? "#15803D" : E.red }}>{correct ? "✓ correct" : "✗ try again"}</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Question>

            {/* ── Q2 problem ── */}
            <Question n={2} marks={2} q="Why is a project like this needed?">
              <p className="hn-write mt-3 text-[22px] leading-[32px]" style={{ ...HAND, color: E.blue }}>{project.problem} {project.summary}</p>
              <Mark text="+2 good" />
            </Question>

            {/* ── Q3 steps ── */}
            <Question n={3} marks={project.steps.length} q="Describe how the system works, step by step.">
              <ol className="mt-3 space-y-3">
                {project.steps.map((s, i) => (
                  <li key={i} className="relative pr-16">
                    <p className="hn-write text-[21px] leading-[32px]" style={{ ...HAND, color: E.blue }}>
                      ({String.fromCharCode(97 + i)}) <u>{s.title}</u> — {s.body}
                    </p>
                    <span className="hn-mark absolute right-0 top-0 text-[26px]" style={{ ...HAND, color: E.red }}>+1</span>
                  </li>
                ))}
              </ol>
            </Question>

            {/* ── Q4 short notes ── */}
            <Question n={4} marks={project.features.length * 2} q="Write short notes on its features.">
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {project.features.map((f, i) => (
                  <div key={i} className="rounded-[2px] border-2 border-dashed p-4" style={{ borderColor: E.rule, backgroundColor: "#ffffffaa" }}>
                    <span className="text-[13px] uppercase tracking-[0.12em]" style={MONO}>Note {String.fromCharCode(105 + i)}.</span>
                    <h4 className="mt-1 text-[20px] font-bold">{f.title}</h4>
                    <p className="mt-1 text-[19px] leading-[1.45]" style={{ ...HAND, color: E.blue }}>{f.body}</p>
                  </div>
                ))}
              </div>
            </Question>

            {/* ── Q5 show your working ── */}
            <Question n={5} marks={4} q="Show your working. Where in the code does this happen?">
              {project.highlights.map((h, i) => (
                <div key={i} className="mt-4">
                  <p className="hn-write text-[21px] leading-[32px]" style={{ ...HAND, color: E.blue }}>
                    <b>{h.title}:</b> {h.body}
                  </p>
                  {h.file && (
                    <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="text-[14px] underline underline-offset-4" style={MONO}>
                      ref: {h.file} ↗
                    </a>
                  )}
                </div>
              ))}
              <Mark text="full marks" />
            </Question>

            {/* ── Materials + thresholds ── */}
            <section className="mt-12 border-t-2 pt-6" style={{ borderColor: E.ink }}>
              <h3 className="text-[15px] uppercase tracking-[0.15em]" style={MONO}>Materials permitted</h3>
              <p className="mt-2 text-[17px] leading-[1.7]">{project.stack.map((g) => `${g.group}: ${g.items.join(", ")}`).join(" · ")}</p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                {project.numbers.map((n, i) => (
                  <span key={i} className="rounded-[2px] border-2 px-4 py-2 text-[16px]" style={{ borderColor: i ? E.red : E.amber, color: i ? E.red : E.amber }}>
                    <b className="text-[24px]">{n.value}</b> {n.label}
                  </span>
                ))}
                <a href={project.repo} target="_blank" rel="noopener noreferrer" className="ml-auto rounded-[2px] px-5 py-3 text-[15px] text-white" style={{ ...MONO, backgroundColor: E.ink }}>
                  Submit &amp; view on GitHub ↗
                </a>
              </div>
            </section>
          </div>
        </article>

        {/* ── Next paper ── */}
        <Link href={projectHref(next.slug)} className="group mx-auto mt-14 block max-w-[920px]">
          <div className="rounded-[2px] p-8 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-0.6deg]" style={{ backgroundColor: E.paper }}>
            <span className="text-[13px] uppercase tracking-[0.15em]" style={MONO}>Next paper · {next.index}</span>
            <span className="mt-2 block text-[clamp(3rem,8vw,6rem)] font-bold leading-[0.95]">{next.name} →</span>
            <span className="mt-1 block text-[18px] italic" style={{ color: E.pencil }}>{next.tagline}</span>
          </div>
        </Link>
      </div>

      {/* ── Live proctor HUD ── */}
      <aside className="fixed bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-auto z-40 sm:w-[190px] xl:w-[280px] rounded-[10px] p-3 xl:p-4 text-white shadow-[0_20px_40px_-12px_rgba(0,0,0,0.5)]" style={{ ...MONO, backgroundColor: level === "ok" ? "#111827" : level === "warn" ? "#92400E" : "#7F1D1D" }} aria-live="polite">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em]">
          <span>● Proctor · live</span>
          <button type="button" onClick={reset} className="underline underline-offset-2 opacity-80 hover:opacity-100">reset</button>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-[28px] xl:text-[36px] font-bold leading-none">{risk}</span>
          <span className="text-[12px] opacity-70">/ {LOCK} risk</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.min(100, (risk / LOCK) * 100)}%`, backgroundColor: level === "ok" ? "#34D399" : level === "warn" ? "#FBBF24" : "#F87171" }} />
        </div>
        <p className="mt-2 text-[11px] opacity-80">{level === "ok" ? "All clear. Move, type, or switch tabs…" : level === "warn" ? "⚠ WARNING: suspicious activity" : "⛔ Exam locked"}</p>
        {events.length > 0 && (
          <ul className="mt-2 hidden xl:block space-y-0.5 text-[11px] opacity-70">
            {events.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        )}
      </aside>

      {/* ── Lock overlay (demo) ── */}
      {level === "locked" && !dismissedLock && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-[#7F1D1D]/85 p-6 text-white" role="dialog" aria-modal="true" aria-label="Exam locked">
          <div className="max-w-[460px] text-center">
            <span className="text-[80px] leading-none">⛔</span>
            <h2 className="mt-4 text-[48px] font-bold leading-none">Exam locked</h2>
            <p className="mt-4 text-[18px] leading-[1.5]">Your risk score crossed {LOCK} — this is exactly when Honesta locks a real exam. (Don’t worry, this one’s a demo.)</p>
            <div className="mt-8 flex justify-center gap-3" style={MONO}>
              <button type="button" onClick={reset} className="rounded-[4px] bg-white px-5 py-3 text-[14px] text-[#7F1D1D]">Reset score</button>
              <button type="button" onClick={() => setDismissedLock(true)} className="rounded-[4px] border border-white px-5 py-3 text-[14px]">Keep reading</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Question({ n, marks, q, children }: { n: number; marks: number; q: string; children: React.ReactNode }) {
  return (
    <section className="relative mt-12">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-[22px] font-semibold leading-snug">
          <span className="mr-2">Q{n}.</span>{q}
        </h2>
        <span className="shrink-0 text-[13px]" style={{ fontFamily: "var(--f-courier), monospace" }}>[{marks}]</span>
      </div>
      {children}
    </section>
  );
}

function Mark({ text }: { text: string }) {
  return (
    <span className="hn-mark mt-2 inline-block -rotate-[8deg] rounded-full border-2 px-3 text-[24px]" style={{ fontFamily: "var(--f-kalam), cursive", color: "#DC2626", borderColor: "#DC2626" }}>
      {text}
    </span>
  );
}
