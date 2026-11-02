"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { vt323, jetbrains, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* Privex — a security terminal. CRT phosphor, boot sequence, redactions you
   hover to declassify, logs instead of prose. */

const G = "#3BE07A";
const DIM = "#1E7A44";
const BG = "#040705";
const AMBER = "#F5C542";
const RED = "#FF5A5A";
const PIXEL = { fontFamily: "var(--f-vt323), ui-monospace, monospace" };
const MONO = { fontFamily: "var(--f-jetbrains), ui-monospace, monospace" };

const SECRET_WORDS = /(passwords|API keys|secrets|phishing|approval|meeting|memory)/gi;

export default function PrivexCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      // boot sequence: lines appear one by one, then the wordmark
      const tl = gsap.timeline({ delay: 0.3 });
      tl.from(q(".px-boot"), { opacity: 0, duration: 0.01, stagger: 0.16 });
      tl.from(q(".px-mark"), { opacity: 0, scaleY: 0.2, transformOrigin: "bottom", duration: 0.35, ease: "steps(4)" }, "+=0.1");
      tl.from(q(".px-hero-tail"), { opacity: 0, duration: 0.01, stagger: 0.12 });
      // log lines stream in as they scroll into view
      q(".px-log").forEach((el) => {
        gsap.from(el.querySelectorAll(".px-line"), {
          opacity: 0, x: -8, duration: 0.01, stagger: 0.09,
          scrollTrigger: { trigger: el, start: "top 80%", once: true },
        });
      });
      // monitor bars fill
      q(".px-bar").forEach((el) => {
        gsap.from(el, { width: 0, duration: 1.2, ease: "steps(20)", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
      return refreshAfterPins();
    },
    { scope: root }
  );

  const bootLines = [
    "[ OK ] mounting /dev/screen …",
    "[ OK ] loading yolov8n.pt — window detector",
    "[ OK ] easyocr ready · track-id cache warm",
    "[ OK ] langgraph: memory | firewall | phishing | chat",
    "[WARN] risk engine is deterministic. LLM is not in charge.",
  ];

  return (
    <main ref={root} className={`${fontVars(vt323, jetbrains)} relative min-h-screen w-full overflow-x-clip`} style={{ backgroundColor: BG, color: G, ...MONO }}>
      <HeaderLogo ink={G} />

      {/* CRT overlay: scanlines + vignette + faint flicker */}
      <div
        className="px-crt pointer-events-none fixed inset-0 z-[5]"
        aria-hidden="true"
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 1px, transparent 2px, transparent 3px), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)",
        }}
      />

      <div className="relative z-[6] px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pt-[100px] pb-24 max-w-[1400px]">
        {/* ── Boot / hero ── */}
        <section className="min-h-[88vh] flex flex-col justify-center">
          <p className="text-[12px] md:text-[13px]" style={{ color: DIM }}>
            vishwas@guardian:~$ ./privex --watch --case {project.index}/{pad2(total)}
          </p>
          <div className="mt-4 space-y-1 text-[12px] md:text-[14px]">
            {bootLines.map((l, i) => (
              <p key={i} className="px-boot" style={{ color: l.startsWith("[WARN]") ? AMBER : G }}>{l}</p>
            ))}
          </div>
          <h1 className="px-mark mt-8 text-[clamp(6rem,24vw,22rem)] leading-[0.72] tracking-[0.02em]" style={{ ...PIXEL, textShadow: `0 0 18px ${G}88, 0 0 2px ${G}` }}>
            {project.name.toUpperCase()}<span className="px-cursor">_</span>
          </h1>
          <p className="px-hero-tail mt-6 max-w-[46ch] text-[15px] md:text-[18px] leading-[1.6]">&gt; {project.tagline}</p>
          <div className="px-hero-tail mt-8 flex flex-wrap gap-x-8 gap-y-2 text-[12px]" style={{ color: DIM }}>
            <span>uptime: {project.timeline}</span>
            <span>operator: {project.team}</span>
            <span>state: {project.status.split(" — ")[0]}</span>
          </div>
        </section>

        {/* ── Classified brief ── */}
        <Window title="brief.txt — CLASSIFIED (hover to declassify)">
          <p className="text-[18px] md:text-[24px] leading-[1.6]">
            <Redacted text={project.summary} />
          </p>
          <p className="mt-8 border-l-2 pl-4 text-[15px] md:text-[17px] leading-[1.7]" style={{ borderColor: RED, color: RED }}>
            THREAT MODEL: {project.problem}
          </p>
        </Window>

        {/* ── Pipeline as logs ── */}
        <Window title="tail -f /var/log/privex/pipeline.log" className="px-log">
          {project.steps.map((s, i) => (
            <div key={i} className="px-line grid grid-cols-[auto_1fr] gap-x-4 py-3 border-b last:border-0" style={{ borderColor: `${G}22` }}>
              <span className="text-[12px] md:text-[13px]" style={{ color: DIM }}>[00:00:{pad2(i + 1)}]</span>
              <div>
                <span className="text-[14px] md:text-[15px] font-bold tracking-[0.08em]">{s.title.toUpperCase()}</span>
                <span className="ml-3 rounded px-1.5 text-[11px]" style={{ backgroundColor: `${G}22` }}>OK</span>
                <p className="mt-1 text-[13px] md:text-[15px] leading-[1.6] opacity-80">{s.body}</p>
              </div>
            </div>
          ))}
        </Window>

        {/* ── Monitor ── */}
        <Window title="privex-top">
          <div className="grid gap-6 md:grid-cols-3">
            {project.numbers.map((n, i) => (
              <div key={i}>
                <span className="block text-[clamp(4rem,9vw,7rem)] leading-[0.8]" style={{ ...PIXEL, textShadow: `0 0 12px ${G}66` }}>{n.value}</span>
                <span className="mt-2 block text-[12px] uppercase tracking-[0.12em]">{n.label}</span>
                {n.note && <span className="block text-[11px]" style={{ color: DIM }}>{n.note}</span>}
                <div className="mt-3 h-3 w-full border" style={{ borderColor: `${G}55` }}>
                  <div className="px-bar h-full" style={{ width: `${60 + ((i * 17) % 35)}%`, backgroundImage: `repeating-linear-gradient(90deg, ${G} 0 6px, transparent 6px 8px)` }} />
                </div>
              </div>
            ))}
          </div>
        </Window>

        {/* ── Modules ── */}
        <Window title={`privex --list-modules  (${project.features.length} loaded)`} className="px-log">
          {project.features.map((f, i) => (
            <div key={i} className="px-line py-3 border-b last:border-0" style={{ borderColor: `${G}22` }}>
              <span>[x] </span>
              <span className="font-bold">{f.title.toLowerCase().replace(/\s+/g, "_")}</span>
              <span style={{ color: DIM }}>  # {f.body}</span>
            </div>
          ))}
        </Window>

        {/* ── Source dives ── */}
        {project.highlights.map((h, i) => (
          <Window key={i} title={`cat ${h.file ?? "notes"}`}>
            <pre className="whitespace-pre-wrap text-[13px] md:text-[15px] leading-[1.7]">
              <span style={{ color: DIM }}>{"# "}{h.title.toUpperCase()}{"\n"}</span>
              <span style={{ color: DIM }}>{'"""'}{"\n"}</span>
              {h.body}
              <span style={{ color: DIM }}>{"\n"}{'"""'}</span>
            </pre>
            {h.file && (
              <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block underline underline-offset-4 hover:text-white">
                open {h.file} ↗
              </a>
            )}
          </Window>
        ))}

        {/* ── Deps ── */}
        <Window title="pip freeze && npm ls --depth=0">
          <div className="grid gap-x-10 gap-y-1 sm:grid-cols-2 text-[13px] md:text-[14px]">
            {project.stack.flatMap((g) => g.items.map((it) => [g.group, it] as const)).map(([g, it]) => (
              <span key={`${g}${it}`}>
                <span style={{ color: DIM }}>{g.toLowerCase()}/</span>{it.toLowerCase().replace(/[\s·]+/g, "-")}
              </span>
            ))}
          </div>
          <a href={project.repo} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block border px-4 py-2 text-[13px] transition-colors hover:bg-[#3BE07A] hover:text-black" style={{ borderColor: G }}>
            $ git clone {project.repo.replace("https://", "")}
          </a>
        </Window>

        {/* ── Next ── */}
        <Link href={projectHref(next.slug)} className="group mt-20 block">
          <span className="text-[13px]" style={{ color: DIM }}>vishwas@guardian:~$ </span>
          <span className="text-[13px]">cd ../{next.slug}</span>
          <span className="mt-3 block text-[clamp(4rem,14vw,12rem)] leading-[0.8] transition-[text-shadow] duration-300 group-hover:[text-shadow:0_0_24px_#3BE07A]" style={PIXEL}>
            {next.name.toUpperCase()} ⏎
          </span>
          <span className="mt-2 block text-[14px]" style={{ color: DIM }}>&gt; {next.tagline}</span>
        </Link>
      </div>

      <style>{`
        .px-cursor { animation: px-blink 1s steps(1) infinite; }
        @keyframes px-blink { 50% { opacity: 0; } }
        .px-crt { animation: px-flicker 6s steps(1) infinite; }
        @keyframes px-flicker { 0%, 100% { opacity: 1; } 92% { opacity: 0.92; } 93% { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { .px-cursor, .px-crt { animation: none; } }
      `}</style>
    </main>
  );
}

function Window({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`mt-14 md:mt-20 border ${className}`} style={{ borderColor: `${G}55`, boxShadow: `0 0 40px -18px ${G}55` }}>
      <div className="flex items-center gap-2 border-b px-4 py-2 text-[11px] md:text-[12px]" style={{ borderColor: `${G}55`, color: DIM }}>
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: RED }} />
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: AMBER }} />
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: G }} />
        <span className="ml-2 truncate">{title}</span>
      </div>
      <div className="p-4 md:p-7">{children}</div>
    </section>
  );
}

/** Splits text and puts sensitive words under black bars that reveal on hover/tap */
function Redacted({ text }: { text: string }) {
  const parts = text.split(SECRET_WORDS);
  return (
    <>
      {/* split() with a capture group puts the matched words at odd indices */}
      {parts.map((p, i) => (i % 2 === 1 ? <Bar key={i} word={p} /> : <span key={i}>{p}</span>))}
    </>
  );
}

function Bar({ word }: { word: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onClick={() => setOpen((o) => !o)}
      className="relative inline cursor-crosshair bg-transparent p-0 align-baseline"
      style={{ color: open ? AMBER : "transparent", backgroundColor: open ? "transparent" : G, outline: open ? `1px dashed ${AMBER}` : "none", transition: "background-color .15s, color .15s" }}
      aria-label={open ? word : "redacted word, activate to reveal"}
    >
      {word}
    </button>
  );
}
