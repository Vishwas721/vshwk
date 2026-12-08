"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useLenis } from "lenis/react";
import { getProject, projectHref, type Project } from "@/data/projects";
import ProjectMotif from "@/components/projects/ProjectMotif";
import { EASE_BEZIER } from "@/lib/motion";
import { CHAPTERS, type Chapter } from "./story";

/**
 * CaseFile — a dossier, not a drawer.
 *
 * A folder in the project's colour flies up and lands; its cover swings open
 * on a 3D hinge like a book. The cover's inside is the identity sheet (name,
 * typed fields, a taped polaroid of the project's motif, an ink stamp); the
 * right page is the evidence (summary, numbers, file-path index cards, stack
 * stickers, the way out). On phones the cover flips up from the top instead.
 *
 * Portalled to <body>; Lenis pauses while it's open; Esc, the close tab or
 * the backdrop shut it (the cover closes, the folder drops away).
 */

const PAPER = "#FBF8F1";
const PAPER_INK = "#1D1B17";
const STAMP: Record<string, string> = {
  summaid: "On-premise",
  krama: "Proven 9/10",
  nagarikone: "AI-routed",
};

const ease = EASE_BEZIER as unknown as [number, number, number, number];

function useMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return m;
}

function Stamp({ text, color, delay }: { text: string; color: string; delay: number }) {
  return (
    <motion.span
      className="inline-block shrink-0 whitespace-nowrap rounded-[6px] border-[3px] px-3 py-1 font-mono text-[13px] md:text-[15px] font-bold uppercase tracking-[0.18em] mix-blend-multiply"
      style={{ color, borderColor: color }}
      initial={{ scale: 2.4, opacity: 0, rotate: -24 }}
      animate={{ scale: 1, opacity: 0.9, rotate: -9, transition: { delay, duration: 0.35, ease: [0.2, 1.6, 0.4, 1] } }}
    >
      {text}
    </motion.span>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid grid-cols-[88px_1fr] gap-3 border-b border-dashed border-current/25 py-2">
      <dt className="font-mono text-[9px] uppercase tracking-[0.25em] opacity-60 pt-[3px]">{k}</dt>
      <dd className="font-mono text-[12px] leading-[1.45]">{v}</dd>
    </div>
  );
}

/** The inside of the cover: who, when, with whom */
function Identity({ project, ch, delay }: { project: Project; ch: Chapter; delay: number }) {
  return (
    <div className="relative md:h-full p-6 md:p-9 flex flex-col" style={{ color: PAPER_INK }}>
      <div className="flex items-start justify-between gap-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.3em]">
          Case file Nº {project.index}
          <div className="mt-1 opacity-60">{ch.kicker}</div>
        </div>
        <Stamp text={STAMP[project.slug] ?? "Shipped"} color={ch.accent === "#F2B134" ? "#C2410C" : ch.accent} delay={delay + 0.55} />
      </div>

      <h2 className="mt-5 uppercase leading-[0.8] text-[clamp(4.5rem,9vw,8.5rem)]" style={{ fontFamily: "var(--font-six-caps)" }}>
        {project.name}
      </h2>

      {/* polaroid, taped on */}
      <motion.figure
        className="relative mt-6 w-[min(250px,62%)] self-end bg-white p-2.5 pb-8 shadow-[0_14px_30px_rgba(0,0,0,0.18)]"
        initial={{ rotate: 14, y: 30, opacity: 0 }}
        animate={{ rotate: 4, y: 0, opacity: 1, transition: { delay: delay + 0.3, duration: 0.7, ease } }}
      >
        <span className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 bg-[#F5E7B8]/80" aria-hidden="true" />
        <div className="aspect-square w-full overflow-hidden" style={{ backgroundColor: project.theme.bg }}>
          <ProjectMotif kind={project.motif} theme={project.theme} />
        </div>
        <figcaption className="absolute bottom-2 left-3 font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">fig. 1 — {project.cardTitle}</figcaption>
      </motion.figure>

      <dl className="mt-auto pt-6">
        <Field k="Timeline" v={project.timeline} />
        <Field k="Team" v={project.team} />
        <Field k="Status" v={project.status} />
      </dl>
    </div>
  );
}

/** The right page: what it is, what proves it, how to see more */
function Evidence({ project, ch, delay, onClose }: { project: Project; ch: Chapter; delay: number; onClose: () => void }) {
  const item = (i: number) => ({
    initial: { y: 24, opacity: 0 },
    animate: { y: 0, opacity: 1, transition: { delay: delay + i * 0.07, duration: 0.55, ease } },
  });
  return (
    <div className="p-6 md:p-9 flex flex-col gap-7" style={{ color: PAPER_INK }}>
      <motion.div {...item(0)}>
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] opacity-60">Summary</span>
        <p className="mt-2 font-[helvetica,Arial,sans-serif] text-[15px] md:text-[16px] leading-[1.65]">{project.summary}</p>
      </motion.div>

      <motion.div {...item(1)} className="grid grid-cols-3 gap-3 border-y-2 border-current py-4">
        {project.numbers.slice(0, 3).map((n) => (
          <div key={n.label}>
            <div className="uppercase leading-[0.85] text-[clamp(2.6rem,4.6vw,4rem)]" style={{ fontFamily: "var(--font-six-caps)" }}>
              {n.value}
            </div>
            <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.15em] leading-[1.35] opacity-75">{n.label}</div>
          </div>
        ))}
      </motion.div>

      <div>
        <motion.span {...item(2)} className="block font-mono text-[10px] uppercase tracking-[0.3em] opacity-60">
          Exhibits
        </motion.span>
        <div className="mt-3 flex flex-col gap-3">
          {project.highlights.slice(0, 3).map((h, i) => (
            <motion.article
              key={h.title}
              className="relative rounded-[4px] border border-current/15 bg-white px-4 py-3 shadow-[0_6px_16px_rgba(0,0,0,0.07)]"
              initial={{ x: 40, rotate: i % 2 ? 2.5 : -2.5, opacity: 0 }}
              animate={{ x: 0, rotate: i % 2 ? 0.6 : -0.6, opacity: 1, transition: { delay: delay + 0.2 + i * 0.09, duration: 0.6, ease } }}
              style={{ backgroundImage: "repeating-linear-gradient(transparent 0 23px, rgba(37,99,235,0.08) 23px 24px)" }}
            >
              <span className="absolute left-0 top-0 h-full w-1 rounded-l-[4px]" style={{ backgroundColor: ch.accent }} />
              <h4 className="font-[helvetica,Arial,sans-serif] text-[14px] font-bold">
                Exhibit {String.fromCharCode(65 + i)} — {h.title}
              </h4>
              <p className="mt-1 font-[helvetica,Arial,sans-serif] text-[13px] leading-[1.55] opacity-85">{h.body}</p>
              {h.file && <code className="mt-2 inline-block rounded bg-black/[0.06] px-1.5 py-0.5 font-mono text-[10px]">{h.file}</code>}
            </motion.article>
          ))}
        </div>
      </div>

      <div>
        <motion.span {...item(3)} className="block font-mono text-[10px] uppercase tracking-[0.3em] opacity-60">
          Stack
        </motion.span>
        <div className="mt-3 flex flex-wrap gap-2">
          {project.stack.flatMap((g) => g.items).slice(0, 12).map((s, i) => (
            <motion.span
              key={s}
              className="rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] shadow-[0_2px_0_rgba(0,0,0,0.15)]"
              style={{ backgroundColor: i % 3 === 0 ? ch.bg : i % 3 === 1 ? ch.accent : PAPER_INK, color: i % 3 === 0 ? ch.ink : i % 3 === 1 ? PAPER_INK : PAPER }}
              initial={{ scale: 0, rotate: 0 }}
              animate={{ scale: 1, rotate: ((i * 37) % 9) - 4, transition: { delay: delay + 0.35 + i * 0.035, duration: 0.4, ease: [0.2, 1.5, 0.4, 1] } }}
            >
              {s}
            </motion.span>
          ))}
        </div>
      </div>

      <motion.div {...item(5)} className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2 pb-2">
        <Link
          href={projectHref(project.slug)}
          onClick={onClose}
          data-morph
          data-morph-color={ch.bg}
          className="group inline-flex items-center justify-between gap-6 rounded-full px-6 py-4 font-mono text-[12px] uppercase tracking-[0.15em] transition-transform hover:-translate-y-0.5"
          style={{ backgroundColor: ch.bg, color: ch.ink }}
        >
          Open the full case study
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
        <a
          href={project.repo}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-full border-2 border-current px-6 py-4 font-mono text-[12px] uppercase tracking-[0.15em] transition-colors hover:bg-black/5"
        >
          GitHub ↗
        </a>
        {project.live && (
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full border-2 border-current px-6 py-4 font-mono text-[12px] uppercase tracking-[0.15em] transition-colors hover:bg-black/5"
          >
            Live ↗
          </a>
        )}
      </motion.div>
    </div>
  );
}

/** The cover's outside: the closed folder you see fly in */
function CoverFront({ project, ch }: { project: Project; ch: Chapter }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[10px] p-7 md:p-10 flex flex-col justify-between ring-1 ring-inset ring-white/15" style={{ backgroundColor: ch.bg, color: ch.ink, backfaceVisibility: "hidden" }}>
      <div className="flex items-center justify-between font-mono text-[10px] md:text-[11px] uppercase tracking-[0.3em]">
        <span>Case file Nº {project.index}</span>
        <span className="opacity-70">Confidential-ish</span>
      </div>
      <div className="uppercase leading-[0.78] text-[clamp(5rem,14vw,12rem)]" style={{ fontFamily: "var(--font-six-caps)" }}>
        {project.name}
      </div>
      <div className="flex items-end justify-between font-mono text-[10px] uppercase tracking-[0.25em]">
        <span className="opacity-70">{ch.kicker}</span>
        <span className="rounded-full border border-current px-3 py-1">Open →</span>
      </div>
      {/* fibres of a card cover */}
      <span className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-overlay" style={{ backgroundImage: "repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 7px)" }} />
    </div>
  );
}

export default function CaseFile({ slug, onClose }: { slug: string | null; onClose: () => void }) {
  const lenis = useLenis();
  const mobile = useMobile();
  const closeRef = useRef<HTMLButtonElement>(null);
  const project = slug ? getProject(slug) : undefined;
  const ch = CHAPTERS.find((c) => c.slug === slug);

  useEffect(() => {
    if (!slug) return;
    lenis?.stop();
    const focus = window.setTimeout(() => closeRef.current?.focus(), 900);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(focus);
      window.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [slug, lenis, onClose]);

  if (typeof document === "undefined") return null;
  const OPEN_AT = 0.62; // when the cover starts to swing

  return createPortal(
    <AnimatePresence>
      {slug && project && ch && (
        <motion.div
          key="case-file"
          className="fixed inset-0 z-[1000] flex items-center justify-center select-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.35 } }}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={`${project.name} case file`}
        >
          {/* Backdrop: the chapter's colour, a desk lamp's falloff */}
          <button
            type="button"
            aria-label="Close case file"
            onClick={onClose}
            className="absolute inset-0 w-full h-full cursor-pointer border-none backdrop-blur-[6px]"
            style={{ background: `radial-gradient(120% 90% at 50% 45%, ${ch.bg}cc, ${ch.bg}f2 55%, #000000f0)` }}
          />

          <div className="relative w-[94vw] md:w-[min(1180px,94vw)] h-[88dvh] md:h-[min(760px,86vh)]" style={{ perspective: 2200 }}>
            <motion.div
              className="relative h-full w-full"
              style={{ transformStyle: "preserve-3d" }}
              initial={{ y: "115vh", rotate: -9, x: mobile ? "0%" : "-25%" }}
              animate={{
                y: "0vh",
                rotate: -0.8,
                x: "0%",
                transition: {
                  y: { duration: 0.75, ease },
                  rotate: { duration: 0.9, ease },
                  x: { delay: OPEN_AT, duration: 1.0, ease },
                },
              }}
              exit={{ y: "115vh", rotate: 7, transition: { delay: 0.25, duration: 0.5, ease: [0.7, 0, 0.84, 0] } }}
            >
              {/* The document inside (right page on desktop, the whole sheet on phones) */}
              <div
                className="absolute top-0 bottom-0 right-0 overflow-y-auto overscroll-contain rounded-[10px] md:rounded-l-none md:rounded-r-[10px] shadow-[0_40px_80px_rgba(0,0,0,0.35)]"
                style={{ left: mobile ? 0 : "50%", backgroundColor: PAPER }}
                data-lenis-prevent
              >
                {mobile && <Identity project={project} ch={ch} delay={OPEN_AT + 0.3} />}
                <Evidence project={project} ch={ch} delay={OPEN_AT + 0.45} onClose={onClose} />
              </div>

              {/* The cover: hinged at the spine (desktop) or the top edge (phones) */}
              <motion.div
                className="absolute top-0 bottom-0 right-0"
                style={{
                  left: mobile ? 0 : "50%",
                  transformStyle: "preserve-3d",
                  transformOrigin: mobile ? "50% 0%" : "0% 50%",
                  pointerEvents: "none",
                }}
                initial={mobile ? { rotateX: 0 } : { rotateY: 0 }}
                animate={
                  mobile
                    ? { rotateX: 112, opacity: 0, transition: { delay: OPEN_AT, duration: 0.9, ease, opacity: { delay: OPEN_AT + 0.55, duration: 0.3 } } }
                    : { rotateY: -179, transition: { delay: OPEN_AT, duration: 1.05, ease } }
                }
                exit={mobile ? { rotateX: 0, opacity: 1, transition: { duration: 0.3 } } : { rotateY: 0, transition: { duration: 0.35, ease: [0.7, 0, 0.84, 0] } }}
              >
                <CoverFront project={project} ch={ch} />
                {/* The cover's inside becomes the left page */}
                {!mobile && (
                  <div
                    className="absolute inset-0 overflow-hidden rounded-r-[10px] pointer-events-auto"
                    style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", backgroundColor: "#F3EEE2", boxShadow: "inset -18px 0 30px -18px rgba(0,0,0,0.25)" }}
                  >
                    <Identity project={project} ch={ch} delay={OPEN_AT + 0.3} />
                  </div>
                )}
              </motion.div>

              {/* Close tab, clipped to the top of the folder */}
              <motion.button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="absolute -top-4 right-6 z-10 rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] shadow-lg cursor-pointer transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: PAPER_INK, color: PAPER, transform: "translateZ(2px)" }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0, transition: { delay: OPEN_AT + 0.8 } }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                aria-label="Close case file"
              >
                ✕ Close file
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
