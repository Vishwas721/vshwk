"use client";

import React, { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useLenis } from "lenis/react";
import { getProject, projectHref } from "@/data/projects";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { EASE, EASE_BEZIER } from "@/lib/motion";
import { LiquidClip, growingCircle } from "@/lib/liquid/LiquidClip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import KineticText from "@/components/dom/KineticText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface SelectedProjectItem {
  id: string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  stack: string[];
  bg: string;
  zIndexClass: string;
}

export const SELECTED_PROJECTS: SelectedProjectItem[] = [
  {
    id: "summaid",
    index: "01 / 03",
    title: "SUMMAID",
    tagline: "AI CLINICAL INTELLIGENCE PLATFORM",
    description:
      "Longitudinal medical report summarization engine utilizing RAG architecture.",
    stack: ["FASTAPI", "PGVECTOR", "LOCAL LLMS", "REACT"],
    bg: "#E3EAF4", // Ice Blue
    zIndexClass: "z-10",
  },
  {
    id: "krama",
    index: "02 / 03",
    title: "KRAMA",
    tagline: "VERIFIED UI TUTORIAL ENGINE",
    description:
      "An agent that does a task in a real browser, proves every step and turns it into a tutorial.",
    stack: ["PLAYWRIGHT", "FASTAPI", "GEMINI", "POSTGRES", "REMOTION"],
    bg: "#ECE6FF", // Lavender
    zIndexClass: "z-20",
  },
  {
    id: "nagarikone",
    index: "03 / 03",
    title: "NAGARIKONE",
    tagline: "DECENTRALIZED CIVIC GOVERNANCE",
    description:
      "Civic issue reporting platform engineered with 50-meter geospatial duplicate detection.",
    stack: ["PERN STACK", "REACT NATIVE", "POSTGIS", "GEMINI API"],
    bg: "#F9EAE1", // Peach Orange
    zIndexClass: "z-30",
  },
];

const STACK_CARD_COLORS = [
  "#F5B041", // Mustard Yellow
  "#A9DFBF", // Soft Green
  "#AED6F1", // Light Blue
  "#F5CBA7", // Peach
  "#D7BDE2", // Soft Lavender
  "#F9E79F", // Warm Cream
];

interface TactileStackDrawerProps {
  stack: string[];
  slug: string;
  onOpenCaseFile: (slug: string) => void;
}

/**
 * TactileStackDrawer
 *
 * Premium physical card deck matching the reference:
 * - Solid vibrant backgrounds (#F5B041, #A9DFBF, #AED6F1, #F5CBA7) with solid black typography.
 * - w-48 h-64 rounded-2xl p-5 shadow-xl relative overflow-hidden.
 * - Top element: small dot + '• STACK' tracked-out label.
 * - Middle element: bold clean sans-serif tool name.
 * - Bottom element: massive ultra-condensed watermark (-bottom-4 -left-2 text-6xl text-black/10).
 * - Staggered slide-up cascade (initial y: 100, opacity: 0 -> animate y: 0, opacity: 1).
 * - Positioned beside/above toggle button so it does not overlap project description.
 * - Mechanical hover state: whileHover={{ y: -10, scale: 1.02, zIndex: 50 }}.
 */
function TactileStackDrawer({ stack, slug, onOpenCaseFile }: TactileStackDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative mt-4 pt-3 border-t border-[#2d2a26]/15 pointer-events-auto">
      {/* Interactive Staggered Physical Cards Deck (Framer Motion) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-full left-0 mb-4 md:mb-0 md:bottom-0 md:left-full md:ml-8 flex flex-wrap md:flex-nowrap gap-2 md:gap-0 w-[min(342px,calc(100vw-3rem))] md:w-auto items-end z-40 pointer-events-auto"
          >
            {stack.map((tool, idx) => (
              <motion.div
                key={tool}
                initial={{ y: 100, opacity: 0 }}
                animate={{
                  y: 0,
                  opacity: 1,
                  transition: {
                    delay: idx * 0.08,
                    duration: 0.35,
                    ease: EASE_BEZIER,
                  },
                }}
                exit={{
                  y: 50,
                  opacity: 0,
                  transition: { duration: 0.2, ease: EASE_BEZIER },
                }}
                whileHover={{ y: -10, scale: 1.02, zIndex: 50 }}
                className={`w-[calc(33.333%-0.34rem)] md:w-48 h-32 md:h-64 rounded-xl md:rounded-2xl p-3 md:p-5 flex flex-col justify-between relative overflow-hidden shadow-xl border border-black/10 cursor-pointer select-none text-black shrink-0 ${
                  idx > 0 ? "md:-ml-24" : ""
                }`}
                style={{
                  backgroundColor:
                    STACK_CARD_COLORS[idx % STACK_CARD_COLORS.length],
                  zIndex: idx + 1,
                }}
              >
                {/* Top Elements: Dot & STACK label */}
                <div className="flex items-center gap-1.5 text-[9px] md:text-[11px] font-mono tracking-[0.2em] uppercase font-bold text-black select-none z-10">
                  <span className="text-xs leading-none">•</span>
                  <span>STACK</span>
                </div>

                {/* Middle Element: Tool Name Primary Title */}
                <div className="my-auto z-10">
                  <h4 className="text-sm md:text-2xl font-black font-sans tracking-tight text-black leading-tight uppercase break-words">
                    {tool}
                  </h4>
                </div>

                {/* Bottom Element: Massive Ultra-Condensed Watermark */}
                <span
                  className="absolute -bottom-4 -left-2 text-6xl font-custom-condensed text-black/10 leading-none select-none pointer-events-none uppercase tracking-tighter whitespace-nowrap"
                  style={{
                    fontFamily:
                      "var(--font-custom-condensed, var(--font-six-caps))",
                  }}
                >
                  {tool}
                </span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center gap-2">
        {/* Trigger Button */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="rounded-full border border-current px-4 py-1.5 uppercase text-xs tracking-widest hover:bg-black hover:text-white transition-colors font-mono cursor-pointer pointer-events-auto text-[#2d2a26]"
        >
          {isOpen ? "[ - CLOSE STACK ]" : "[ + EXPLORE STACK ]"}
        </button>
        <button
          type="button"
          onClick={() => onOpenCaseFile(slug)}
          className="rounded-full border border-current px-4 py-1.5 uppercase text-xs tracking-widest hover:bg-black hover:text-white transition-colors font-mono cursor-pointer pointer-events-auto text-[#2d2a26]"
        >
          CASE FILE +
        </button>
        <Link
          href={projectHref(slug)}
          data-morph
          data-morph-color="#2d2a26"
          className="rounded-full bg-[#2d2a26] border border-[#2d2a26] px-4 py-1.5 uppercase text-xs tracking-widest text-white hover:bg-transparent hover:text-[#2d2a26] transition-colors font-mono pointer-events-auto"
        >
          VIEW CASE STUDY →
        </Link>
      </div>
    </div>
  );
}

export interface ProjectHUDData {
  subtitle: string;
  details: string;
  timeline: string;
  accentColor: string;
  bgClass: string;
  bgHex: string;
}

export const PROJECT_HUD_DATA: Record<string, ProjectHUDData> = {
  summaid: {
    subtitle: "AI Clinical Intelligence Platform",
    details:
      "Engineered a RAG architecture pipeline utilizing pgvector and local LLMs to summarize longitudinal medical reports. Designed to process dense medical histories, reducing manual review time for clinical staff. The system retrieves contextually relevant patient data using advanced vector embeddings, built on top of FastAPI for a highly responsive backend.",
    timeline: "Oct 2025 - Jan 2026",
    accentColor: "#93C5FD", // Light Blue Accent for contrast on Royal Blue
    bgClass: "bg-[#2563EB]", // Vibrant Royal Blue
    bgHex: "#2563EB",
  },
  krama: {
    subtitle: "Verified UI Tutorial Engine",
    details:
      "Built with Nachiketha K G; I own the backend. A question like “how do I create a repository?” becomes an approved outline, then a Playwright agent works the real site one action at a time while a layered verifier proves each step (URL/DOM → ARIA → network, vision only as evidence). Only proven steps become the Verified Workflow, which compiles into an interactive tutorial, a narrated MP4 or a no-LLM replay. 9/10 on the Phase 0 reliability gate; 282 merged PRs, 215 of them mine.",
    timeline: "Oct 2026 - present",
    accentColor: "#F0ABFC", // Pink accent for contrast on violet
    bgClass: "bg-[#6D28D9]", // Deep violet
    bgHex: "#6D28D9",
  },
  nagarikone: {
    subtitle: "Civic Governance Platform",
    details:
      "Built a civic issue reporting engine featuring a custom 50-meter geospatial duplicate detection algorithm powered by PostGIS and the Gemini API. Developed with the PERN stack and React Native to provide a seamless mobile experience. The automated AI pipeline categorizes and prioritizes civic complaints, routing them directly to municipal dashboards for live tracking.",
    timeline: "Aug 2025 - Nov 2025",
    accentColor: "#FED7AA", // Warm Peach / Amber Accent for contrast on Burnt Orange
    bgClass: "bg-[#EA580C]", // Striking Burnt Orange / Crimson
    bgHex: "#EA580C",
  },
};

interface ProjectTitleProps {
  title: string;
  slug: string;
  titleRef: (el: HTMLHeadingElement | null) => void;
  onOpen: (slug: string) => void;
}

/**
 * ProjectTitle
 *
 * The giant masked title (GSAP slide-up reveal untouched). It used to pop a
 * data HUD on mouseenter, but inside this pinned, scrubbing section the title
 * slides under a resting cursor while scrolling, so the HUD fired and vanished
 * on its own. Now hover only shows a CSS hint, and a click opens the
 * CaseFileDrawer (scroll paused while it's open).
 */
function ProjectTitle({ title, slug, titleRef, onOpen }: ProjectTitleProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(slug)}
      className="group relative flex flex-col items-center justify-center pointer-events-auto cursor-pointer bg-transparent border-none outline-none focus-visible:ring-2 focus-visible:ring-[#2d2a26]/40 rounded-xl"
      aria-label={`Open ${title} case file`}
    >
      {/* Masked Title Container for GSAP Scroll Reveal */}
      <span className="overflow-hidden py-4 flex items-center justify-center">
        <h2
          ref={titleRef}
          className="project-title text-[24vw] md:text-[clamp(4.5rem,15vw,22rem)] leading-[0.8] uppercase font-custom-condensed text-[#2d2a26] tracking-[-0.01em] select-none text-center will-change-transform whitespace-nowrap"
          style={{
            fontFamily: "var(--font-custom-condensed, var(--font-six-caps))",
          }}
        >
          {title}
        </h2>
      </span>
      {/* Hover / focus hint: pure CSS, no state, so scrolling can't trigger it into view */}
      <span className="mt-1 inline-flex items-center gap-2 rounded-full border border-[#2d2a26]/30 px-4 py-1.5 font-mono text-[10px] md:text-[11px] tracking-[0.25em] uppercase text-[#2d2a26] opacity-0 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0">
        OPEN CASE FILE <span aria-hidden="true">+</span>
      </span>
    </button>
  );
}

interface CaseFileDrawerProps {
  slug: string | null;
  onClose: () => void;
}

/**
 * CaseFileDrawer: the old data HUD, rebuilt as an intentional side panel.
 * Portalled to <body> (the pinned section clips and transforms its children),
 * pauses Lenis while open so nothing scrolls underneath, closes on Esc,
 * backdrop click or the close button, and leads into the full case study.
 */
function CaseFileDrawer({ slug, onClose }: CaseFileDrawerProps) {
  const lenis = useLenis();
  const closeRef = useRef<HTMLButtonElement>(null);
  const hud = slug ? PROJECT_HUD_DATA[slug] : null;
  const project = slug ? getProject(slug) : undefined;

  useEffect(() => {
    if (!slug) return;
    lenis?.stop();
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [slug, lenis, onClose]);

  if (typeof document === "undefined") return null;

  const enter = (delay: number) => ({
    initial: { y: 30, opacity: 0 },
    animate: { y: 0, opacity: 1, transition: { delay, duration: 0.5, ease: EASE_BEZIER } },
  });

  return createPortal(
    <AnimatePresence>
      {slug && hud && project && (
        <motion.div
          key="case-file"
          className="fixed inset-0 z-[1000] select-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25, delay: 0.1 } }}
          data-lenis-prevent
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close case file"
            onClick={onClose}
            className="absolute inset-0 w-full h-full bg-[#0d0c0a]/45 cursor-pointer border-none"
          />

          {/* Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`${project.name} case file`}
            initial={{ x: "100%" }}
            animate={{ x: 0, transition: { duration: 0.9, ease: EASE_BEZIER } }}
            exit={{ x: "100%", transition: { duration: 0.35, ease: [0.7, 0, 0.84, 0] } }}
            className="absolute top-0 right-0 h-[100dvh] w-full sm:w-[min(620px,92vw)] overflow-y-auto overscroll-contain text-white flex flex-col"
            style={{ backgroundColor: hud.bgHex }}
          >
            {/* Header row */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 sm:px-10 py-5 border-b border-white/15" style={{ backgroundColor: hud.bgHex }}>
              <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.3em] uppercase text-white/75">
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: hud.accentColor }} />
                CASE FILE {project.index}
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="w-11 h-11 rounded-full bg-white text-[#2d2a26] grid place-items-center text-[18px] leading-none cursor-pointer transition-transform hover:scale-95 focus-visible:outline-2 focus-visible:outline-white"
                aria-label="Close case file"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 px-6 sm:px-10 pt-8 pb-10 flex flex-col gap-8">
              <motion.div {...enter(0.12)}>
                <span className="block font-mono text-[10px] tracking-[0.3em] uppercase text-white/70">{project.timeline}</span>
                <h3 className="mt-3 text-[clamp(5rem,16vw,9rem)] leading-[0.8] uppercase" style={{ fontFamily: "var(--font-six-caps)" }}>
                  {project.name}
                </h3>
                <p className="mt-5 font-sans text-xs font-bold uppercase tracking-[0.2em] text-white/90 border-l-2 border-white/50 pl-3 py-0.5">
                  {hud.subtitle}
                </p>
              </motion.div>

              <motion.p className="font-light text-[15px] md:text-[17px] leading-[1.75] text-white/95" {...enter(0.2)}>
                {project.summary}
              </motion.p>

              <motion.ul className="flex flex-wrap gap-2" {...enter(0.28)}>
                {project.stack.flatMap((g) => g.items).slice(0, 8).map((item) => (
                  <li key={item} className="rounded-full border border-white/30 bg-black/15 px-3 py-1 font-mono text-[10px] tracking-[0.12em] uppercase text-white/85">
                    {item}
                  </li>
                ))}
              </motion.ul>

              <motion.div className="mt-auto flex flex-col sm:flex-row gap-3 pt-4" {...enter(0.36)}>
                <Link
                  href={projectHref(project.slug)}
                  onClick={onClose}
                  data-morph
                  data-morph-color="#ffffff"
                  className="group inline-flex items-center justify-between gap-6 rounded-full bg-white px-6 py-4 font-mono text-[12px] tracking-[0.15em] uppercase text-[#2d2a26] transition-transform hover:-translate-y-0.5"
                >
                  READ THE CASE STUDY
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/50 px-6 py-4 font-mono text-[12px] tracking-[0.15em] uppercase text-white transition-colors hover:bg-white/10"
                >
                  GITHUB ↗
                </a>
              </motion.div>

              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] uppercase text-white/60 border-t border-white/15 pt-4">
                <span className="text-white/40">•</span> ESC OR CLICK OUTSIDE TO CLOSE
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export interface SelectedProjectsSectionProps
  extends React.HTMLAttributes<HTMLElement> {}

/**
 * SelectedProjectsSection
 *
 * Implements:
 * 1. Pinned Base Layer: the about-intro background (palette primary).
 * 2. Unified Expanding Circular Bubble Wipes (clipPath circle(150% at 50% 50%)):
 *    - Blue About -> SummAID (Ice Blue #E3EAF4)
 *    - SummAID -> Krama (Lavender #ECE6FF)
 *    - Krama -> NagarikOne (Peach Orange #F9EAE1)
 * 3. Consistent Text Overlap (-=0.35) with masked typography slide-up reveals.
 * 4. Final Exit Wipe into Marquee Section (#F0EFEB Beige) untouched.
 */
const SelectedProjectsSection = forwardRef<
  HTMLElement,
  SelectedProjectsSectionProps
>((props, forwardedRef) => {
  const containerRef = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  // Master pinned wrapper ref
  const masterWrapperRef = useRef<HTMLDivElement>(null);

  // Project cards refs
  const p1Ref = useRef<HTMLDivElement>(null);
  const p2Ref = useRef<HTMLDivElement>(null);
  const p3Ref = useRef<HTMLDivElement>(null);

  // Typography & meta refs
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const metaTopRefs = useRef<(HTMLDivElement | null)[]>([]);
  const metaBottomRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Exit wipe ref
  const exitWipeRef = useRef<HTMLDivElement>(null);

  // Which project's case file drawer is open
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const closeDrawer = useCallback(() => setOpenSlug(null), []);

  useImperativeHandle(forwardedRef, () => containerRef.current as HTMLElement);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const masterWrapper = masterWrapperRef.current;
      const p1 = p1Ref.current;
      const p2 = p2Ref.current;
      const p3 = p3Ref.current;
      const exitWipe = exitWipeRef.current;
      const clips: LiquidClip[] = [];
      const cleanups: (() => void)[] = [];

      // ─── Master Continuous Timeline with Unified Bubble Wipes ───
      // Intro title rises in as the pinned section scrolls into view
      if (masterWrapper) {
        gsap.from(masterWrapper.querySelectorAll(".sp-intro-line"), {
          yPercent: 110,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: masterWrapper, start: "top 85%", end: "top 15%", scrub: 0.8 },
        });
      }

      if (masterWrapper && p1 && p2 && p3 && exitWipe) {
        // Each layer is revealed by a liquid circle growing from the centre
        const [w1, w2, w3, wExit] = [p1, p2, p3, exitWipe].map(
          (el, i) => new LiquidClip(el, { shape: growingCircle, amp: 55, surge: 80, seed: i * 1.9 })
        );
        clips.push(w1, w2, w3, wExit);

        // Initialize titles & metadata
        [0, 1, 2].forEach((idx) => {
          const titleEl = titleRefs.current[idx];
          const metaTopEl = metaTopRefs.current[idx];
          const metaBottomEl = metaBottomRefs.current[idx];

          if (titleEl) gsap.set(titleEl, { y: "100%", rotate: 3, transformOrigin: "0% 100%", force3D: true });
          if (metaTopEl) gsap.set(metaTopEl, { opacity: 0, y: -10, force3D: true });
          if (metaBottomEl) gsap.set(metaBottomEl, { opacity: 0, y: 15, force3D: true });
        });

        // Master Timeline pinned with virtual scroll track (+=450%) for buttery smooth pacing
        const masterTl = gsap.timeline({
          scrollTrigger: {
            trigger: masterWrapper,
            start: "top top",
            end: "+=450%",
            pin: true,
            pinSpacing: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        masterTl.addLabel("intro", 0);

        const t1 = titleRefs.current[0];
        const mTop1 = metaTopRefs.current[0];
        const mBot1 = metaBottomRefs.current[0];

        const t2 = titleRefs.current[1];
        const mTop2 = metaTopRefs.current[1];
        const mBot2 = metaBottomRefs.current[1];

        const t3 = titleRefs.current[2];
        const mTop3 = metaTopRefs.current[2];
        const mBot3 = metaBottomRefs.current[2];

        // ─── 1. Blue About -> Project 1 (SummAID) Breathing Bubble Wipe ───
        masterTl.to(
          w1,
          {
            progress: 1,
            ease: EASE,
            duration: 1.0,
          },
          0.1
        );

        // Text starts revealing WHILE the bubble is still expanding (-=0.35)
        if (t1) {
          masterTl.to(t1, { y: "0%", duration: 0.6, ease: EASE }, "-=0.35");
          masterTl.to(t1, { rotate: 0, duration: 1.0, ease: EASE }, "<");
        }
        if (mTop1 && mBot1) {
          masterTl.to(
            [mTop1, mBot1],
            { opacity: 1, y: 0, stagger: 0.05, duration: 0.5, ease: EASE },
            "<0.1"
          );
        }
        masterTl.addLabel("p1");

        // ─── 2. SummAID -> Project 2 (Krama) Breathing Bubble Wipe (Exact Match) ───
        masterTl.to(
          w2,
          {
            progress: 1,
            ease: EASE,
            duration: 1.0,
          },
          "+=0.2"
        );

        // Text starts revealing WHILE the bubble is still expanding (-=0.35)
        if (t2) {
          masterTl.to(t2, { y: "0%", duration: 0.6, ease: EASE }, "-=0.35");
          masterTl.to(t2, { rotate: 0, duration: 1.0, ease: EASE }, "<");
        }
        if (mTop2 && mBot2) {
          masterTl.to(
            [mTop2, mBot2],
            { opacity: 1, y: 0, stagger: 0.05, duration: 0.5, ease: EASE },
            "<0.1"
          );
        }
        masterTl.addLabel("p2");

        // ─── 3. Krama -> Project 3 (NagarikOne) Breathing Bubble Wipe (Exact Match) ───
        masterTl.to(
          w3,
          {
            progress: 1,
            ease: EASE,
            duration: 1.0,
          },
          "+=0.2"
        );

        // Text starts revealing WHILE the bubble is still expanding (-=0.35)
        if (t3) {
          masterTl.to(t3, { y: "0%", duration: 0.6, ease: EASE }, "-=0.35");
          masterTl.to(t3, { rotate: 0, duration: 1.0, ease: EASE }, "<");
        }
        if (mTop3 && mBot3) {
          masterTl.to(
            [mTop3, mBot3],
            { opacity: 1, y: 0, stagger: 0.05, duration: 0.5, ease: EASE },
            "<0.1"
          );
        }
        masterTl.addLabel("p3");

        // ─── 4. Step 4: Final Exit Wipe into Marquee Section (#F0EFEB Beige) ───
        masterTl.to(
          wExit,
          {
            progress: 1,
            ease: EASE,
            duration: 0.8,
          },
          "+=0.2"
        );
        masterTl.addLabel("exit");

        // ─── Settling on a project ───
        // Once the scroll comes to rest (wheel, trackpad momentum and Lenis'
        // own easing all finished), glide on to the stop in the direction
        // the visitor was heading. Done through Lenis rather than
        // ScrollTrigger's snap: that one tweens the window behind Lenis'
        // back, so a trackpad gesture landing mid-snap made the page lurch.
        const st = masterTl.scrollTrigger;
        let dir = 1;
        let lastY = window.scrollY;
        let idle = 0;
        const settle = () => {
          const l = lenisRef.current;
          if (!st || !l || l.isStopped || document.documentElement.dataset.curtain) return;
          const y = window.scrollY;
          const d = masterTl.duration();
          const stops = ["intro", "p1", "p2", "p3"].map(
            (n) => st.start + ((masterTl.labels[n] ?? 0) / d) * (st.end - st.start)
          );
          // above the pin, or past the last project (the exit wipe scrolls freely)
          if (y <= stops[0] + 1 || y >= stops[3] - 1) return;
          let i = 0;
          while (i < 2 && y > stops[i + 1]) i++;
          const a = stops[i];
          const b = stops[i + 1];
          const f = (y - a) / (b - a);
          // a small nudge is enough to move on; a small nudge back returns
          const target = dir > 0 ? (f > 0.1 ? b : a) : f < 0.9 ? a : b;
          if (Math.abs(target - y) < 2) return;
          l.scrollTo(target, {
            duration: 0.55 + 0.6 * Math.min(1, Math.abs(target - y) / (b - a)),
            easing: (t: number) => 1 - Math.pow(1 - t, 3),
          });
        };
        const onScroll = () => {
          const y = window.scrollY;
          if (Math.abs(y - lastY) > 0.5) dir = y > lastY ? 1 : -1;
          lastY = y;
          clearTimeout(idle);
          idle = window.setTimeout(settle, 160);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        cleanups.push(() => {
          window.removeEventListener("scroll", onScroll);
          clearTimeout(idle);
        });
      }
      return () => {
        clips.forEach((c) => c.kill());
        cleanups.forEach((f) => f());
      };
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      {...props}
      className={`relative w-full select-none ${props.className || ""}`}
    >
      {/* Phantom Anchor: Positioned at 100vh so #projects lands after the intro wipe when SummAID is fully revealed */}
      <div
        id="projects"
        className="absolute top-[100vh] left-0 w-full h-[1px] pointer-events-none invisible"
        aria-hidden="true"
      />

      {/* ─── Master Pinned Container with Virtual Scroll Track ─── */}
      <div
        ref={masterWrapperRef}
        className="h-screen w-full relative overflow-hidden bg-[var(--pal-primary)]"
      >
        {/* ─── Pinned Base Layer: background from the about intro (palette primary),
            with an intro title the first project's bubble wipes over ─── */}
        <div className="absolute inset-0 w-full h-full bg-[var(--pal-primary)] z-0 pointer-events-none flex flex-col justify-center px-6 sm:px-10 md:pl-[56px] md:pr-[150px] text-[var(--pal-ink)]">
          <div className="overflow-hidden">
            <span className="sp-intro-line flex items-center gap-3 font-[helvetica,Arial,sans-serif] text-[11px] md:text-[13px] font-bold uppercase tracking-[0.25em]">
              <span className="text-[24px] leading-none">・</span> Selected work · 01 — 03
            </span>
          </div>
          <h2 data-kinetic className="mt-4 uppercase leading-[0.82]" style={{ fontFamily: "var(--font-six-caps)" }}>
            <span className="block overflow-hidden">
              <span className="sp-intro-line block text-[clamp(5rem,22vw,20rem)]"><KineticText text="Selected" /></span>
            </span>
            <span className="block overflow-hidden md:-mt-[0.1em] md:pl-[18vw]">
              <span className="sp-intro-line block text-[clamp(5rem,22vw,20rem)]"><KineticText text="Work" /></span>
            </span>
          </h2>
          <div className="overflow-hidden md:self-end md:text-right">
            <span className="sp-intro-line block max-w-[32ch] font-[helvetica,Arial,sans-serif] text-[14px] md:text-[16px] leading-snug">
              Three projects, three different problems — scroll to open each one.
            </span>
          </div>
        </div>

        {/* ─── Project 1: SummAID (Ice Blue #E3EAF4, z-10) ─── */}
        <div
          ref={p1Ref}
          className="absolute inset-0 w-full h-full flex flex-col justify-between p-6 sm:p-10 md:p-16 z-10 will-change-transform will-change-[clip-path]"
          style={{
            backgroundColor: SELECTED_PROJECTS[0].bg,
            clipPath: "circle(0% at 50% 50%)",
            WebkitClipPath: "circle(0% at 50% 50%)",
          }}
        >
          {/* Ambient Ghost Watermark */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 select-none opacity-[0.035]"
            aria-hidden="true"
          >
            <span
              className="text-[32vw] font-custom-condensed leading-none tracking-tighter text-[#2d2a26]"
              style={{
                fontFamily: "var(--font-custom-condensed, var(--font-six-caps))",
              }}
            >
              01
            </span>
          </div>

          {/* Top Right: Project Index Readout */}
          <div
            ref={(el) => {
              metaTopRefs.current[0] = el;
            }}
            className="absolute top-[96px] md:top-16 right-6 sm:right-12 md:right-16 z-20 will-change-transform"
          >
            <span className="text-xs sm:text-sm font-mono tracking-[0.25em] uppercase text-[#2d2a26]/75 select-none">
              {`• SELECTED PROJECT ${SELECTED_PROJECTS[0].index}`}
            </span>
          </div>

          {/* Center: Massive Project Title with Data HUD */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 px-4">
            <ProjectTitle
              title={SELECTED_PROJECTS[0].title}
              slug={SELECTED_PROJECTS[0].id}
              onOpen={setOpenSlug}
              titleRef={(el) => {
                titleRefs.current[0] = el;
              }}
            />
          </div>

          {/* Bottom Left: Project Details Block */}
          <div
            ref={(el) => {
              metaBottomRefs.current[0] = el;
            }}
            className="absolute bottom-8 sm:bottom-12 md:bottom-16 left-6 sm:left-12 md:left-16 right-6 sm:right-12 md:right-auto z-20 max-w-lg will-change-transform select-none"
          >
            <div className="flex items-center gap-2 mb-2.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2d2a26]" />
              <p className="text-xs sm:text-sm font-mono font-bold tracking-[0.2em] uppercase text-[#2d2a26]">
                {SELECTED_PROJECTS[0].tagline}
              </p>
            </div>
            <p className="text-sm sm:text-base font-[helvetica,Arial,sans-serif] text-[#2d2a26]/85 leading-relaxed max-w-md">
              {SELECTED_PROJECTS[0].description}
            </p>
            <TactileStackDrawer stack={SELECTED_PROJECTS[0].stack} slug={SELECTED_PROJECTS[0].id} onOpenCaseFile={setOpenSlug} />
          </div>
        </div>

        {/* ─── Project 2: Krama (Lavender #ECE6FF, z-20) ─── */}
        <div
          ref={p2Ref}
          className="absolute inset-0 w-full h-full flex flex-col justify-between p-6 sm:p-10 md:p-16 z-20 will-change-transform will-change-[clip-path]"
          style={{
            backgroundColor: SELECTED_PROJECTS[1].bg,
            clipPath: "circle(0% at 50% 50%)",
            WebkitClipPath: "circle(0% at 50% 50%)",
          }}
        >
          {/* Ambient Ghost Watermark */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 select-none opacity-[0.035]"
            aria-hidden="true"
          >
            <span
              className="text-[32vw] font-custom-condensed leading-none tracking-tighter text-[#2d2a26]"
              style={{
                fontFamily: "var(--font-custom-condensed, var(--font-six-caps))",
              }}
            >
              02
            </span>
          </div>

          {/* Top Right: Project Index Readout */}
          <div
            ref={(el) => {
              metaTopRefs.current[1] = el;
            }}
            className="absolute top-[96px] md:top-16 right-6 sm:right-12 md:right-16 z-20 will-change-transform"
          >
            <span className="text-xs sm:text-sm font-mono tracking-[0.25em] uppercase text-[#2d2a26]/75 select-none">
              {`• SELECTED PROJECT ${SELECTED_PROJECTS[1].index}`}
            </span>
          </div>

          {/* Center: Massive Project Title with Data HUD */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 px-4">
            <ProjectTitle
              title={SELECTED_PROJECTS[1].title}
              slug={SELECTED_PROJECTS[1].id}
              onOpen={setOpenSlug}
              titleRef={(el) => {
                titleRefs.current[1] = el;
              }}
            />
          </div>

          {/* Bottom Left: Project Details Block */}
          <div
            ref={(el) => {
              metaBottomRefs.current[1] = el;
            }}
            className="absolute bottom-8 sm:bottom-12 md:bottom-16 left-6 sm:left-12 md:left-16 right-6 sm:right-12 md:right-auto z-20 max-w-lg will-change-transform select-none"
          >
            <div className="flex items-center gap-2 mb-2.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2d2a26]" />
              <p className="text-xs sm:text-sm font-mono font-bold tracking-[0.2em] uppercase text-[#2d2a26]">
                {SELECTED_PROJECTS[1].tagline}
              </p>
            </div>
            <p className="text-sm sm:text-base font-[helvetica,Arial,sans-serif] text-[#2d2a26]/85 leading-relaxed max-w-md">
              {SELECTED_PROJECTS[1].description}
            </p>
            <TactileStackDrawer stack={SELECTED_PROJECTS[1].stack} slug={SELECTED_PROJECTS[1].id} onOpenCaseFile={setOpenSlug} />
          </div>
        </div>

        {/* ─── Project 3: NagarikOne (Peach Orange #F9EAE1, z-30) ─── */}
        <div
          ref={p3Ref}
          className="absolute inset-0 w-full h-full flex flex-col justify-between p-6 sm:p-10 md:p-16 z-30 will-change-transform will-change-[clip-path]"
          style={{
            backgroundColor: SELECTED_PROJECTS[2].bg,
            clipPath: "circle(0% at 50% 50%)",
            WebkitClipPath: "circle(0% at 50% 50%)",
          }}
        >
          {/* Ambient Ghost Watermark */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 select-none opacity-[0.035]"
            aria-hidden="true"
          >
            <span
              className="text-[32vw] font-custom-condensed leading-none tracking-tighter text-[#2d2a26]"
              style={{
                fontFamily: "var(--font-custom-condensed, var(--font-six-caps))",
              }}
            >
              03
            </span>
          </div>

          {/* Top Right: Project Index Readout */}
          <div
            ref={(el) => {
              metaTopRefs.current[2] = el;
            }}
            className="absolute top-[96px] md:top-16 right-6 sm:right-12 md:right-16 z-20 will-change-transform"
          >
            <span className="text-xs sm:text-sm font-mono tracking-[0.25em] uppercase text-[#2d2a26]/75 select-none">
              {`• SELECTED PROJECT ${SELECTED_PROJECTS[2].index}`}
            </span>
          </div>

          {/* Center: Massive Project Title with Data HUD */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 px-4">
            <ProjectTitle
              title={SELECTED_PROJECTS[2].title}
              slug={SELECTED_PROJECTS[2].id}
              onOpen={setOpenSlug}
              titleRef={(el) => {
                titleRefs.current[2] = el;
              }}
            />
          </div>

          {/* Bottom Left: Project Details Block */}
          <div
            ref={(el) => {
              metaBottomRefs.current[2] = el;
            }}
            className="absolute bottom-8 sm:bottom-12 md:bottom-16 left-6 sm:left-12 md:left-16 right-6 sm:right-12 md:right-auto z-20 max-w-lg will-change-transform select-none"
          >
            <div className="flex items-center gap-2 mb-2.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2d2a26]" />
              <p className="text-xs sm:text-sm font-mono font-bold tracking-[0.2em] uppercase text-[#2d2a26]">
                {SELECTED_PROJECTS[2].tagline}
              </p>
            </div>
            <p className="text-sm sm:text-base font-[helvetica,Arial,sans-serif] text-[#2d2a26]/85 leading-relaxed max-w-md">
              {SELECTED_PROJECTS[2].description}
            </p>
            <TactileStackDrawer stack={SELECTED_PROJECTS[2].stack} slug={SELECTED_PROJECTS[2].id} onOpenCaseFile={setOpenSlug} />
          </div>
        </div>

        {/* ─── Step 4: Final Exit Transition Layer to Marquee (#F0EFEB Beige, z-40) ─── */}
        <div
          ref={exitWipeRef}
          className="absolute inset-0 w-full h-full z-40 pointer-events-none will-change-[clip-path]"
          style={{
            backgroundColor: "#F0EFEB",
            clipPath: "circle(0% at 50% 50%)",
            WebkitClipPath: "circle(0% at 50% 50%)",
          }}
          aria-hidden="true"
        />
      </div>

      <CaseFileDrawer slug={openSlug} onClose={closeDrawer} />
    </section>
  );
});

SelectedProjectsSection.displayName = "SelectedProjectsSection";

export default SelectedProjectsSection;
