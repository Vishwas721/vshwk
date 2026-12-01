"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { EASE } from "@/lib/motion";
import { syne, geistMono, tiroDeva, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* Krama — the page is a Krama run. Ask → Plan → Approve → Run → Verify → Learn:
   every section is a pipeline stage, and the whole page re-tints itself to the
   stage you are in, the way Krama's own UI does. */

const INK = "#07060F";
const PAPER = "#F4F1FF";
const MUTED = "#8C84B8";
const SURFACE = "#121026";
const LINE = "#241F44";
const STAGES = [
  { key: "ask", label: "Ask", color: "#FF4FD8" },
  { key: "plan", label: "Plan", color: "#FFB020" },
  { key: "approve", label: "Approve", color: "#8B5CF6" },
  { key: "run", label: "Run", color: "#22D3EE" },
  { key: "verify", label: "Verify", color: "#A3E635" },
  { key: "learn", label: "Learn", color: "#FF7A1A" },
] as const;
const CORAL = "#FF4D6D";
const SPECTRUM = `linear-gradient(90deg, ${STAGES.map((s) => s.color).join(", ")})`;
const DISPLAY = { fontFamily: "var(--f-syne), system-ui, sans-serif" };
const MONO = { fontFamily: "var(--f-geist-mono), ui-monospace, monospace" };

/** The live-view demo: what the agent does on the test site, and how each step was proven */
const RUN = [
  { act: "navigate", target: "/repo/create", method: "URL", conf: "1.00" },
  { act: "fill", target: "Repository name = krama-demo", method: "ARIA", conf: "1.00" },
  { act: "check", target: "Initialize repository", method: "ARIA", conf: "1.00" },
  { act: "click", target: "Make repository private", method: "ARIA", conf: "1.00" },
  { act: "click", target: "Create Repository", method: "URL + NET", conf: "1.00" },
];

const LADDER = [
  { name: "URL / DOM", conf: 1.0, note: "the page we expected, the element we expected" },
  { name: "ARIA", conf: 1.0, note: "role, name, value, checked — as a screen reader sees it" },
  { name: "Network", conf: 0.9, note: "the request the action should have sent" },
  { name: "Vision", conf: 0.7, note: "evidence for a human — never verifies a step alone", weak: true },
];

const MY_PART = ["agent", "planner", "verifier", "run state machine", "API", "database", "LLM layer", "storage", "narration"];

export default function KramaCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(0);
  const [approved, setApproved] = useState(false);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const el = root.current!;


      // Hero: the question types itself, then the wordmark rises
      const typed = q(".kr-typed")[0] as HTMLElement | undefined;
      const full = typed?.dataset.text ?? "";
      const t = { n: 0 };
      const hero = gsap.timeline({ delay: 0.5 });
      hero.to(t, {
        n: full.length,
        duration: full.length * 0.045,
        ease: "none",
        onUpdate: () => {
          if (typed) typed.textContent = full.slice(0, Math.round(t.n));
        },
      });
      hero.from(q(".kr-letter"), { yPercent: 110, rotate: 6, duration: 1.0, stagger: 0.06, ease: EASE }, 0.2);
      hero.from(q(".kr-hero-tail"), { y: 24, opacity: 0, duration: 1.0, stagger: 0.08, ease: EASE }, 0.6);

      // Plan steps and ladder bars arrive as they scroll in
      gsap.from(q(".kr-plan-step"), { x: -24, opacity: 0, duration: 0.9, stagger: 0.08, ease: EASE, scrollTrigger: { trigger: q(".kr-plan")[0], start: "top 75%", once: true } });
      q(".kr-rung").forEach((r) => {
        gsap.from(r, { scaleX: 0, transformOrigin: "left center", duration: 1.4, ease: EASE, scrollTrigger: { trigger: r, start: "top 88%", once: true } });
      });
      gsap.from(q(".kr-dot"), { scale: 0, duration: 0.6, stagger: 0.07, ease: EASE, scrollTrigger: { trigger: q(".kr-gate")[0], start: "top 80%", once: true } });

      // ── Live view: the agent works the form, the log proves each step ──
      const frame = q(".kr-frame")[0] as HTMLElement | undefined;
      if (frame) {
        const cursor = q(".kr-cursor")[0];
        const ring = q(".kr-ring")[0];
        const at = (sel: string) => () => {
          const f = frame.getBoundingClientRect();
          const r = (frame.querySelector(sel) as HTMLElement).getBoundingClientRect();
          return { x: r.left - f.left + r.width * 0.5, y: r.top - f.top + r.height * 0.5, w: r.width, h: r.height, l: r.left - f.left, t: r.top - f.top };
        };
        const targets = [".kr-t-url", ".kr-t-name", ".kr-t-init", ".kr-t-private", ".kr-t-create"].map(at);
        const run = gsap.timeline({ paused: true, defaults: { ease: EASE } });
        targets.forEach((get, i) => {
          const s = `s${i}`;
          run.addLabel(s);
          run.to(cursor, { x: () => get().x, y: () => get().y, duration: 0.8 }, s);
          run.to(ring, { x: () => get().l - 6, y: () => get().t - 6, width: () => get().w + 12, height: () => get().h + 12, opacity: 1, duration: 0.6 }, s);
          run.to(q(`.kr-log-${i} .kr-running`), { opacity: 1, duration: 0.2 }, `${s}+=0.2`);
          if (i === 0) {
            run.to(q(".kr-url-a"), { opacity: 0, duration: 0.2 }, `${s}+=0.7`);
            run.to(q(".kr-url-b"), { opacity: 1, duration: 0.2 }, `${s}+=0.7`);
            run.to(q(".kr-form"), { opacity: 1, y: 0, duration: 0.6 }, `${s}+=0.8`);
          }
          if (i === 1) run.to(q(".kr-name-text"), { clipPath: "inset(0 0% 0 0)", duration: 0.8, ease: "none" }, `${s}+=0.8`);
          if (i === 2) run.to(q(".kr-check-tick"), { opacity: 1, scale: 1, duration: 0.3 }, `${s}+=0.8`);
          if (i === 3) run.to(q(".kr-toggle-knob"), { x: 16, duration: 0.4 }, `${s}+=0.8`);
          if (i === 4) {
            run.to(q(".kr-create"), { scale: 0.94, duration: 0.15, yoyo: true, repeat: 1 }, `${s}+=0.8`);
            run.to(q(".kr-url-b"), { opacity: 0, duration: 0.2 }, `${s}+=1.1`);
            run.to(q(".kr-url-c"), { opacity: 1, duration: 0.2 }, `${s}+=1.1`);
            run.to(q(".kr-done"), { opacity: 1, y: 0, duration: 0.5 }, `${s}+=1.2`);
          }
          run.to(q(`.kr-log-${i} .kr-running`), { opacity: 0, duration: 0.2 }, `${s}+=1.2`);
          run.to(q(`.kr-log-${i} .kr-verified`), { opacity: 1, scale: 1, duration: 0.4 }, `${s}+=1.25`);
          run.to(q(`.kr-log-${i}`), { opacity: 1, duration: 0.3 }, s);
        });
        run.to(ring, { opacity: 0, duration: 0.4 }, "+=0.2");
        run.to(q(".kr-verdict"), { opacity: 1, y: 0, duration: 0.6 }, "<");

        const mm = gsap.matchMedia();
        mm.add("(min-width: 768px)", () => {
          // Desktop: pinned and scrubbed — the scroll is the agent's clock
          const st = gsap.to(run, {
            progress: 1,
            ease: "none",
            scrollTrigger: { trigger: q(".kr-runstage")[0], start: "top top", end: () => `+=${window.innerHeight * 2.4}`, pin: true, scrub: 0.8, invalidateOnRefresh: true },
          });
          return () => {
            st.scrollTrigger?.kill();
            st.kill();
          };
        });
        mm.add("(max-width: 767px)", () => {
          // Phones: no pin, it simply plays once in view
          const st = gsap.timeline({ scrollTrigger: { trigger: frame, start: "top 70%", once: true, onEnter: () => run.play() } });
          return () => st.kill();
        });
      }

      // Whole page tints to the stage in view (created after the run pin, so
      // they're measured with its scroll length)
      q(".kr-stage").forEach((sec) => {
        const i = Number((sec as HTMLElement).dataset.stage);
        gsap.timeline({
          scrollTrigger: {
            trigger: sec,
            start: "top 55%",
            end: "bottom 55%",
            onToggle: (self) => {
              if (!self.isActive) return;
              setStage(i);
              el.style.setProperty("--stage", STAGES[i].color);
            },
          },
        });
      });

      return refreshAfterPins();
    },
    { scope: root }
  );

  return (
    <main
      ref={root}
      className={`${fontVars(syne, geistMono, tiroDeva)} kr-root relative min-h-screen w-full overflow-x-clip`}
      style={{ backgroundColor: INK, color: PAPER, ...MONO, ["--stage" as string]: STAGES[0].color }}
    >
      <HeaderLogo ink={PAPER} />

      {/* Stage glow that follows the stage in view */}
      <div className="kr-glow pointer-events-none fixed inset-0 z-0" aria-hidden="true" />

      {/* Pipeline rail */}
      <nav aria-label="Pipeline stage" className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full border px-2 py-1.5 backdrop-blur-md md:bottom-8" style={{ borderColor: LINE, backgroundColor: `${INK}cc` }}>
        {STAGES.map((s, i) => (
          <span
            key={s.key}
            className="flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] uppercase tracking-[0.14em] transition-all duration-500 md:px-3 md:text-[11px]"
            style={{ backgroundColor: i === stage ? s.color : "transparent", color: i === stage ? INK : i < stage ? PAPER : MUTED }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: i === stage ? INK : s.color }} />
            <span className={i === stage ? "" : "hidden md:inline"}>{s.label}</span>
          </span>
        ))}
      </nav>

      <div className="relative z-10 px-5 sm:px-8 md:pl-[56px] md:pr-[150px]">
        {/* ════ ASK ════ */}
        <section className="kr-stage flex min-h-[100svh] flex-col justify-center pb-16 pt-[110px]" data-stage={0}>
          <p className="kr-hero-tail text-[12px] uppercase tracking-[0.2em]" style={{ color: MUTED }}>
            <span className="mr-2 text-[18px] normal-case tracking-normal" style={{ fontFamily: "var(--f-tiro-deva), serif", color: PAPER }}>क्रम</span>
            krama · n. sequence, order — case {project.index}/{pad2(total)}
          </p>

          {/* The question */}
          <div className="mt-8 flex max-w-[640px] items-center gap-3 rounded-full border px-5 py-3.5 md:py-4" style={{ borderColor: STAGES[0].color, boxShadow: `0 0 0 4px ${STAGES[0].color}22, 0 0 60px -10px ${STAGES[0].color}88` }}>
            <span className="text-[13px]" style={{ color: STAGES[0].color }}>ask</span>
            <span className="flex-1 truncate text-[14px] md:text-[17px]">
              <span className="kr-typed" data-text="How do I create a repository on Gitea?" />
              <span className="kr-caret ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px]" style={{ backgroundColor: STAGES[0].color }} />
            </span>
            <span className="rounded-full px-3 py-1 text-[11px] font-bold" style={{ backgroundColor: STAGES[0].color, color: INK }}>↵</span>
          </div>

          <h1 className="mt-10 flex overflow-hidden pb-[0.06em] text-[clamp(3rem,14.5vw,13.5rem)] font-extrabold leading-[0.82] tracking-[-0.05em]" style={DISPLAY} aria-label={project.name}>
            {"KRAMA".split("").map((ch, i) => (
              <span key={i} aria-hidden="true" className="kr-letter kr-spectrum inline-block" style={{ backgroundPosition: `${i * 25}% 50%` }}>
                {ch}
              </span>
            ))}
          </h1>

          <p className="kr-hero-tail mt-6 max-w-[38ch] text-[18px] leading-[1.45] md:text-[24px]" style={DISPLAY}>{project.tagline}</p>
          <div className="kr-hero-tail mt-8 flex flex-wrap gap-x-8 gap-y-2 text-[12px] uppercase tracking-[0.12em]" style={{ color: MUTED }}>
            <span>{project.timeline}</span>
            <span>{project.team}</span>
          </div>
          <p className="kr-hero-tail mt-3 text-[12px] uppercase tracking-[0.12em]" style={{ color: MUTED }}>
            status · <span style={{ color: STAGES[4].color }}>{project.status}</span>
          </p>
        </section>

        <section className="kr-stage max-w-[1100px] py-[12vh]" data-stage={0}>
          <StageTag i={0} />
          <p className="mt-6 text-[22px] leading-[1.45] md:text-[34px]" style={DISPLAY}>{project.summary}</p>
          <p className="mt-10 max-w-[60ch] border-l-2 pl-5 text-[15px] leading-[1.7] md:text-[17px]" style={{ borderColor: STAGES[0].color }}>
            <span style={{ color: STAGES[0].color }}>why · </span>
            {project.problem}
          </p>
          <div className="mt-10 rounded-2xl border p-5 md:p-7" style={{ borderColor: LINE, backgroundColor: SURFACE }}>
            <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: MUTED }}>my part — the backend</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {MY_PART.map((m) => (
                <span key={m} className="rounded-full border px-3 py-1 text-[12px]" style={{ borderColor: LINE }}>{m}</span>
              ))}
            </div>
            <p className="mt-4 text-[13px] leading-[1.6]" style={{ color: MUTED }}>
              Nachiketha owns the frontend, the tutorial compiler and player, observer, policy and video export. Modules talk only through typed ports and JSON-schema contracts, so two people (and their AI agents) never edit the same files.
            </p>
          </div>
        </section>

        {/* ════ PLAN ════ */}
        <section className="kr-stage max-w-[1100px] py-[12vh]" data-stage={1}>
          <StageTag i={1} />
          <h2 className="mt-5 text-[clamp(2.6rem,7vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.03em]" style={DISPLAY}>An outline first.<br />Nothing runs yet.</h2>

          <div className="kr-plan relative mt-12 overflow-hidden rounded-2xl border" style={{ borderColor: LINE, backgroundColor: SURFACE }}>
            <div className="flex items-center justify-between border-b px-5 py-3 text-[11px] uppercase tracking-[0.16em]" style={{ borderColor: LINE, color: MUTED }}>
              <span>plan · {project.steps.length} stages</span>
              <span style={{ color: approved ? STAGES[2].color : STAGES[1].color }}>{approved ? "● approved" : "● awaiting approval"}</span>
            </div>
            <ol>
              {project.steps.map((s, i) => (
                <li key={i} className="kr-plan-step grid grid-cols-[auto_1fr] gap-x-5 border-b px-5 py-5 last:border-0 md:px-7" style={{ borderColor: LINE }}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-bold" style={{ backgroundColor: STAGES[i].color, color: INK }}>{pad2(i + 1)}</span>
                  <div>
                    <span className="text-[19px] font-bold md:text-[22px]" style={DISPLAY}>{s.title}</span>
                    <p className="mt-1.5 max-w-[70ch] text-[13px] leading-[1.65] md:text-[15px]" style={{ color: `${PAPER}cc` }}>{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap items-center justify-end gap-3 border-t px-5 py-4" style={{ borderColor: LINE }}>
              <span className="mr-auto text-[12px]" style={{ color: MUTED }}>A human signs off before the agent touches the site.</span>
              <button
                type="button"
                onClick={() => setApproved((a) => !a)}
                className="rounded-full px-5 py-2.5 text-[13px] font-bold transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: STAGES[2].color, color: PAPER }}
              >
                {approved ? "Undo approval" : "Approve plan →"}
              </button>
            </div>
            {/* Rubber stamp */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[8%] top-[22%] rounded-lg border-[5px] px-5 py-2 text-[clamp(2rem,5vw,3.6rem)] font-extrabold uppercase tracking-[0.08em] transition-all duration-500"
              style={{ ...DISPLAY, borderColor: STAGES[2].color, color: STAGES[2].color, transform: approved ? "rotate(-12deg) scale(1)" : "rotate(-12deg) scale(1.6)", opacity: approved ? 0.9 : 0 }}
            >
              Approved
            </div>
          </div>
        </section>

        {/* ════ APPROVE ════ */}
        <section className="kr-stage max-w-[1100px] py-[12vh]" data-stage={2}>
          <StageTag i={2} />
          <h2 className="mt-5 text-[clamp(2.6rem,7vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.03em]" style={DISPLAY}>One state machine,<br />enforced twice.</h2>
          <p className="mt-6 max-w-[62ch] text-[15px] leading-[1.7] md:text-[17px]" style={{ color: `${PAPER}cc` }}>
            A run can only move along these arrows. The same transition table lives in Python and in every SQL UPDATE, so the code and the database can never disagree about where a run is.
          </p>
          <div className="mt-12 grid items-center gap-4 text-[13px] md:grid-cols-[auto_auto_auto_auto_1fr] md:text-[15px]">
            <StateChip label="queued" />
            <Arrow />
            <StateChip label="running" color={STAGES[3].color} />
            <Arrow />
            <StateChip label="verified" color={STAGES[4].color} solid />
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-[12px]">
            <StateChip label="⇅ paused — a human takes over the live page" color={STAGES[2].color} />
            <StateChip label="failed" color={CORAL} />
            <StateChip label="cancelled" color={MUTED} />
          </div>
        </section>

        {/* ════ RUN ════ (pinned + scrubbed on desktop) */}
        <section className="kr-stage kr-runstage flex min-h-[100svh] flex-col justify-center py-[8vh]" data-stage={3}>
          <div className="max-w-[1200px]">
            <StageTag i={3} />
            <h2 className="mt-4 text-[clamp(2rem,5vw,4.2rem)] font-extrabold leading-[0.95] tracking-[-0.03em]" style={DISPLAY}>Look, act once, prove it.</h2>

            <div className="mt-8 grid gap-6 md:grid-cols-[1.35fr_1fr]">
              {/* Wireframe browser: the real app, drawn */}
              <div className="kr-frame relative overflow-hidden rounded-2xl border" style={{ borderColor: LINE, backgroundColor: "#0D0B1A" }}>
                <div className="flex items-center gap-2 border-b px-4 py-2.5" style={{ borderColor: LINE }}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CORAL }} />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STAGES[1].color }} />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STAGES[4].color }} />
                  <span className="kr-t-url relative ml-3 flex-1 overflow-hidden rounded-full px-3 py-1 text-[11px]" style={{ backgroundColor: SURFACE, color: MUTED }}>
                    <span className="kr-url-a">localhost:3001/</span>
                    <span className="kr-url-b absolute left-3 opacity-0">localhost:3001/repo/create</span>
                    <span className="kr-url-c absolute left-3 opacity-0" style={{ color: STAGES[4].color }}>localhost:3001/vishwas/krama-demo</span>
                  </span>
                </div>

                <div className="kr-form relative space-y-4 p-5 opacity-0 md:p-7" style={{ transform: "translateY(10px)" }}>
                  <p className="text-[16px] font-bold" style={DISPLAY}>New Repository</p>
                  <label className="block text-[11px] uppercase tracking-[0.14em]" style={{ color: MUTED }}>
                    Repository name
                    <span className="kr-t-name mt-1.5 block rounded-lg border px-3 py-2.5 text-[14px] normal-case tracking-normal" style={{ borderColor: LINE, color: PAPER }}>
                      <span className="kr-name-text inline-block" style={{ clipPath: "inset(0 100% 0 0)" }}>krama-demo</span>&nbsp;
                    </span>
                  </label>
                  <div className="kr-t-init flex w-fit items-center gap-3 text-[13px]">
                    <span className="relative flex h-5 w-5 items-center justify-center rounded border" style={{ borderColor: MUTED }}>
                      <span className="kr-check-tick text-[13px] opacity-0" style={{ color: STAGES[4].color, transform: "scale(0.4)" }}>✓</span>
                    </span>
                    Initialize repository
                  </div>
                  <div className="kr-t-private flex w-fit items-center gap-3 text-[13px]">
                    <span className="relative h-5 w-9 rounded-full" style={{ backgroundColor: SURFACE, border: `1px solid ${LINE}` }}>
                      <span className="kr-toggle-knob absolute left-0.5 top-0.5 h-3.5 w-3.5 rounded-full" style={{ backgroundColor: STAGES[3].color }} />
                    </span>
                    Make repository private
                  </div>
                  <span className="kr-t-create kr-create inline-block rounded-lg px-4 py-2.5 text-[13px] font-bold" style={{ backgroundColor: STAGES[4].color, color: INK }}>Create Repository</span>
                  <div className="kr-done absolute inset-x-5 bottom-5 rounded-lg px-4 py-3 text-[13px] opacity-0 md:inset-x-7" style={{ backgroundColor: `${STAGES[4].color}22`, color: STAGES[4].color, transform: "translateY(8px)" }}>
                    ✓ Repository vishwas/krama-demo created
                  </div>
                </div>

                {/* Agent cursor + focus ring */}
                <span className="kr-ring pointer-events-none absolute left-0 top-0 rounded-xl opacity-0" style={{ border: `2px solid ${STAGES[3].color}`, boxShadow: `0 0 24px ${STAGES[3].color}66` }} />
                <svg className="kr-cursor pointer-events-none absolute left-0 top-0 h-6 w-6" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: "translate(40px, 60px)" }}>
                  <path d="M3 2 L3 20 L8 15 L11.5 22 L14.5 20.6 L11 13.8 L18 13.8 Z" fill={PAPER} stroke={INK} strokeWidth="1.2" />
                </svg>
              </div>

              {/* Step log */}
              <div className="rounded-2xl border p-4 md:p-5" style={{ borderColor: LINE, backgroundColor: SURFACE }}>
                <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color: MUTED }}>run log · verifier</p>
                <ol className="mt-3">
                  {RUN.map((r, i) => (
                    <li key={i} className={`kr-log-${i} grid grid-cols-[22px_1fr_auto] items-start gap-3 border-b py-3 opacity-40 last:border-0`} style={{ borderColor: LINE }}>
                      <span className="relative mt-0.5 h-5 w-5">
                        <span className="absolute inset-0 rounded-full border" style={{ borderColor: MUTED }} />
                        <span className="kr-running absolute inset-0 animate-spin rounded-full border-2 border-t-transparent opacity-0" style={{ borderColor: STAGES[3].color, borderTopColor: "transparent" }} />
                        <span className="kr-verified absolute inset-0 flex items-center justify-center rounded-full text-[11px] font-bold opacity-0" style={{ backgroundColor: STAGES[4].color, color: INK, transform: "scale(0.5)" }}>✓</span>
                      </span>
                      <span className="text-[12px] leading-[1.5] md:text-[13px]">
                        <span style={{ color: STAGES[3].color }}>{r.act}</span> {r.target}
                      </span>
                      <span className="text-right text-[10px] leading-[1.4]" style={{ color: MUTED }}>
                        {r.method}
                        <br />
                        <span style={{ color: STAGES[4].color }}>{r.conf}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="kr-verdict mt-4 rounded-lg px-3 py-2.5 text-[12px] font-bold opacity-0" style={{ backgroundColor: STAGES[4].color, color: INK, transform: "translateY(8px)" }}>
                  VERIFIED WORKFLOW · 5/5 steps proven · replayable with no LLM
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ════ VERIFY ════ */}
        <section className="kr-stage max-w-[1100px] py-[12vh]" data-stage={4}>
          <StageTag i={4} />
          <h2 className="mt-5 text-[clamp(2.6rem,7vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.03em]" style={DISPLAY}>Cheapest proof first.</h2>
          <p className="mt-6 max-w-[62ch] text-[15px] leading-[1.7] md:text-[17px]" style={{ color: `${PAPER}cc` }}>
            Each step is checked with the most reliable, cheapest signal available. It counts as verified only above 0.8 — and only if something shows the action actually changed the page.
          </p>

          <div className="relative mt-12 space-y-5">
            {/* the 0.8 line */}
            <div className="pointer-events-none absolute bottom-0 top-0 z-10 border-l-2 border-dashed" style={{ left: "80%", borderColor: STAGES[4].color }}>
              <span className="absolute -top-6 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold" style={{ color: STAGES[4].color }}>verified ≥ 0.8</span>
            </div>
            {LADDER.map((r) => (
              <div key={r.name}>
                <div className="flex items-baseline justify-between text-[12px] uppercase tracking-[0.14em]">
                  <span>{r.name}</span>
                  <span style={{ color: r.weak ? MUTED : STAGES[4].color }}>{r.conf.toFixed(1)}</span>
                </div>
                <div className="mt-2 h-4 w-full rounded-full" style={{ backgroundColor: SURFACE }}>
                  <div
                    className="kr-rung h-full rounded-full"
                    style={{
                      width: `${r.conf * 100}%`,
                      background: r.weak ? `repeating-linear-gradient(90deg, ${MUTED} 0 8px, transparent 8px 13px)` : STAGES[4].color,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-[12px]" style={{ color: MUTED }}>{r.note}</p>
              </div>
            ))}
          </div>

          {/* Reliability gate: ten runs */}
          <div className="kr-gate mt-20 grid items-center gap-8 md:grid-cols-[auto_1fr]">
            <div>
              <span className="block text-[clamp(5rem,13vw,10rem)] font-extrabold leading-[0.8] tracking-[-0.04em]" style={{ ...DISPLAY, color: STAGES[4].color }}>9/10</span>
              <span className="mt-3 block text-[12px] uppercase tracking-[0.14em]" style={{ color: MUTED }}>runs passed the reliability gate (needed 8)</span>
            </div>
            <div>
              <div className="flex flex-wrap gap-3">
                {Array.from({ length: 10 }).map((_, i) => (
                  <span
                    key={i}
                    title={i === 6 ? "Trial 7 — transient checkbox verification delay" : `Trial ${i + 1} — verified`}
                    className="kr-dot flex h-10 w-10 items-center justify-center rounded-full text-[12px] font-bold md:h-12 md:w-12"
                    style={{ backgroundColor: i === 6 ? "transparent" : STAGES[4].color, border: i === 6 ? `2px solid ${CORAL}` : "none", color: i === 6 ? CORAL : INK }}
                  >
                    {i === 6 ? "×" : "✓"}
                  </span>
                ))}
              </div>
              <p className="mt-4 max-w-[52ch] text-[12px] leading-[1.6]" style={{ color: MUTED }}>
                Phase 0 gate on the reference laptop (16 GB, no GPU): create a repository on a local Gitea, ten times. Average 18.4 s, one retry in total, one LLM call per run. The one miss was a checkbox that verified a beat too late.
              </p>
            </div>
          </div>

          {/* Code dives */}
          <div className="mt-20 grid gap-5 md:grid-cols-2">
            {project.highlights.map((h, i) => (
              <article key={i} className="flex flex-col rounded-2xl border p-6" style={{ borderColor: LINE, backgroundColor: SURFACE }}>
                <span className="text-[11px] uppercase tracking-[0.16em]" style={{ color: STAGES[(i + 2) % 6].color }}>{pad2(i + 1)} · from the code</span>
                <h3 className="mt-3 text-[22px] font-bold leading-[1.15] md:text-[26px]" style={DISPLAY}>{h.title}</h3>
                <p className="mt-3 flex-1 text-[13px] leading-[1.7] md:text-[14px]" style={{ color: `${PAPER}cc` }}>{h.body}</p>
                {h.file && (
                  <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="mt-5 truncate text-[12px] underline underline-offset-4 hover:opacity-70" style={{ color: MUTED }}>
                    {h.file} ↗
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* ════ LEARN ════ */}
        <section className="kr-stage max-w-[1100px] py-[12vh]" data-stage={5}>
          <StageTag i={5} />
          <h2 className="mt-5 text-[clamp(2.6rem,7vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.03em]" style={DISPLAY}>One verified run,<br />many outputs.</h2>

          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-3" style={{ borderColor: LINE, backgroundColor: LINE }}>
            {project.features.map((f, i) => (
              <div key={i} className="p-6" style={{ backgroundColor: INK }}>
                <span className="block h-1 w-10 rounded-full" style={{ backgroundColor: STAGES[i % 6].color }} />
                <h3 className="mt-4 text-[18px] font-bold" style={DISPLAY}>{f.title}</h3>
                <p className="mt-2 text-[13px] leading-[1.65]" style={{ color: `${PAPER}bb` }}>{f.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {project.numbers.map((n, i) => (
              <div key={i}>
                <span className="kr-spectrum block whitespace-nowrap text-[clamp(2.6rem,4.4vw,3.8rem)] font-extrabold leading-[0.9] tracking-[-0.03em]" style={{ ...DISPLAY, backgroundPosition: `${i * 30}% 50%` }}>{n.value}</span>
                <span className="mt-2 block text-[12px] uppercase tracking-[0.12em]">{n.label}</span>
                {n.note && <span className="block text-[11px]" style={{ color: MUTED }}>{n.note}</span>}
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {project.stack.map((g) => (
              <div key={g.group}>
                <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color: MUTED }}>{g.group}</p>
                <p className="mt-2 text-[14px] leading-[1.7]">{g.items.join(" · ")}</p>
              </div>
            ))}
          </div>

          <a href={project.repo} target="_blank" rel="noopener noreferrer" className="mt-14 inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-[13px] font-bold transition-transform hover:-translate-y-0.5" style={{ background: SPECTRUM, color: INK }}>
            View the repository ↗
          </a>
        </section>

        {/* ── Next ── */}
        <Link href={projectHref(next.slug)} className="group block border-t py-20" style={{ borderColor: LINE }}>
          <span className="text-[12px] uppercase tracking-[0.2em]" style={{ color: MUTED }}>next in sequence →</span>
          <span className="mt-4 block break-words text-[clamp(3rem,9vw,7.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em] transition-colors duration-500 group-hover:text-[var(--stage)]" style={DISPLAY}>
            {next.name}
          </span>
          <span className="mt-3 block max-w-[52ch] text-[14px]" style={{ color: MUTED }}>{next.tagline}</span>
        </Link>
      </div>

      <style>{`
        @property --stage { syntax: "<color>"; inherits: true; initial-value: #FF4FD8; }
        .kr-root { transition: --stage 0.9s ease; }
        .kr-glow { background: radial-gradient(70% 45% at 50% 0%, color-mix(in srgb, var(--stage) 22%, transparent), transparent 70%), radial-gradient(50% 35% at 100% 100%, color-mix(in srgb, var(--stage) 10%, transparent), transparent 70%); }
        .kr-spectrum { background-image: ${SPECTRUM}; background-size: 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: kr-flow 9s ease-in-out infinite alternate; }
        @keyframes kr-flow { to { background-position: 100% 50%; } }
        .kr-caret { animation: kr-blink 1s steps(1) infinite; }
        @keyframes kr-blink { 50% { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .kr-spectrum, .kr-caret { animation: none; } }
      `}</style>
    </main>
  );
}

function StageTag({ i }: { i: number }) {
  const s = STAGES[i];
  return (
    <p className="flex items-center gap-3 text-[12px] uppercase tracking-[0.22em]" style={{ color: s.color }}>
      <span className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold" style={{ backgroundColor: s.color, color: INK }}>{pad2(i + 1)}</span>
      {s.label}
    </p>
  );
}

function StateChip({ label, color = MUTED, solid = false }: { label: string; color?: string; solid?: boolean }) {
  return (
    <span className="inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2" style={{ borderColor: color, backgroundColor: solid ? color : "transparent", color: solid ? INK : color }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: solid ? INK : color }} />
      {label}
    </span>
  );
}

function Arrow() {
  return (
    <span className="hidden md:block" style={{ color: MUTED }} aria-hidden="true">
      ───→
    </span>
  );
}
