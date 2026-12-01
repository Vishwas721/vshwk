"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useCoarsePointer } from "@/hooks/useCoarsePointer";
import { PROJECTS, FEATURED_SLUGS, projectHref } from "@/data/projects";
import ProjectMotif from "@/components/projects/ProjectMotif";
import { curtainNavigate } from "@/components/layout/PageCurtain";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/** Scattered drag-canvas formation (desktop) — one slot per card */
const CARD_SLOTS = [
  { top: "2%", left: "10%", rotate: -4 },
  { top: "11%", left: "56%", rotate: 3 },
  { top: "20%", left: "12%", rotate: -3 },
  { top: "29%", left: "54%", rotate: 4 },
  { top: "38%", left: "16%", rotate: -2 },
  { top: "47%", left: "58%", rotate: 3 },
  { top: "56%", left: "9%", rotate: -4 },
  { top: "65%", left: "52%", rotate: 2 },
  { top: "74%", left: "20%", rotate: -3 },
];

/** Every project not featured in the pinned "selected projects" section */
export const PROJECT_CARDS = PROJECTS.filter(
  (p) => !(FEATURED_SLUGS as readonly string[]).includes(p.slug)
).map((p, i) => ({ project: p, ...CARD_SLOTS[i % CARD_SLOTS.length] }));

const MARQUEE_TEXT = "MAINLY A SELECTION OF PROJECTS THAT I HAVE FOCUSED ON. — ";

/**
 * FloatingProjectsSection
 *
 * Implements:
 * 1. Dual-line continuous infinite marquee loop:
 *    - Continuous auto-drift at baseline speed.
 *    - Line 1 drifts LEFT, Line 2 drifts RIGHT.
 *    - Dynamic timeScale modulation linked to vertical scroll velocity via ScrollTrigger.
 *    - Thin dark divider lines above, between, and below marquee text rows.
 * 2. Top metadata header safely padded away from fixed custom scrollbar.
 * 3. Free Drag Playground of every non-featured project (data from @/data/projects):
 *    - 350vh canvas (300vh on phones) so the last card never touches the footer.
 *    - Unconstrained free drag with dragMomentum={false} on mouse devices; a click
 *      that wasn't a drag opens the project's case study.
 *    - whileHover sets rotate: 0 and scale: 1.05 to straighten cards out when grabbed.
 */
export default function FloatingProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const marqueeContainerRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLDivElement>(null);
  const line2Ref = useRef<HTMLDivElement>(null);
  // Touch devices: dragging would lock page scroll over the cards
  const isCoarsePointer = useCoarsePointer();
  // A drag must not count as a click that opens the case study
  const draggedRef = useRef(false);
  // Card motifs rest on a still frame and only animate while hovered (mouse);
  // eight animated SVGs at once made phone scrolling stutter
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  useGSAP(
    () => {
      const line1 = line1Ref.current;
      const line2 = line2Ref.current;
      const section = sectionRef.current;
      if (!line1 || !line2 || !section) return;

      // ─── Continuous TimeScale Dual Marquee ───
      // Line 1: moves continuously to the LEFT (xPercent: -50)
      const marqueeTween1 = gsap.to(line1, {
        xPercent: -50,
        repeat: -1,
        duration: 15,
        ease: "none",
      });
      marqueeTween1.totalTime(marqueeTween1.duration() * 100);

      // Line 2: moves continuously to the RIGHT (-50% to 0%)
      const marqueeTween2 = gsap.fromTo(
        line2,
        { xPercent: -50 },
        {
          xPercent: 0,
          repeat: -1,
          duration: 15,
          ease: "none",
        }
      );
      marqueeTween2.totalTime(marqueeTween2.duration() * 100);

      // Scroll velocity dynamically drives timeScale and direction
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const velocity = self.getVelocity();
          const targetTimeScale = 1 + velocity / 100;

          gsap.to([marqueeTween1, marqueeTween2], {
            timeScale: targetTimeScale,
            duration: 0.5,
            overwrite: true,
            onComplete: () => {
              gsap.to([marqueeTween1, marqueeTween2], {
                timeScale: 1,
                duration: 0.5,
              });
            },
          });
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="floating-projects"
      aria-label="Selected Projects Gallery"
      className="relative w-full bg-[#f0efeb] text-[#302c1a] pt-24 md:pt-32 pb-40 overflow-hidden z-10 select-none"
    >
      {/* ─── Top Read-Area Metadata Badge (Clearance for Fixed Scrollbar) ─── */}
      <div className="relative z-10 flex items-center justify-end pr-24 sm:pr-28 md:pr-36 pl-6 mb-6 md:mb-8 text-right font-[helvetica,Arial,sans-serif]">
        <div className="flex items-center gap-2 text-xs md:text-sm tracking-[0.2em] uppercase font-semibold text-[#302c1a]">
          <span className="text-xl leading-none font-bold">・</span>
          <span>SELECTED</span>
          <span>PROJECTS</span>
        </div>
      </div>

      {/* ─── Dual-Line Continuous Marquee with Thin Dark Dividers ─── */}
      <div ref={marqueeContainerRef} data-kinetic="x" className="relative z-10 w-full overflow-hidden">
        {/* Marquee Line 1 (Continuous Left Drift + Borders Above and Between) */}
        <div className="overflow-hidden w-full whitespace-nowrap py-2 sm:py-3.5 border-t border-b border-[#2d2a26]">
          <div ref={line1Ref} className="flex w-max will-change-transform">
            <div className="flex shrink-0">
              {Array.from({ length: 3 }).map((_, i) => (
                <span
                  key={i}
                  className="inline-block text-[clamp(4.2rem,11.2vw,11.2rem)] leading-[0.88] uppercase tracking-[-0.01em] text-[#302c1a] px-4 md:px-8 select-none"
                  style={{ fontFamily: "var(--font-six-caps)" }}
                >
                  {MARQUEE_TEXT}
                </span>
              ))}
            </div>
            <div className="flex shrink-0">
              {Array.from({ length: 3 }).map((_, i) => (
                <span
                  key={`dup-${i}`}
                  className="inline-block text-[clamp(4.2rem,11.2vw,11.2rem)] leading-[0.88] uppercase tracking-[-0.01em] text-[#302c1a] px-4 md:px-8 select-none"
                  style={{ fontFamily: "var(--font-six-caps)" }}
                >
                  {MARQUEE_TEXT}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Marquee Line 2 (Continuous Right Drift + Border Below) */}
        <div className="overflow-hidden w-full whitespace-nowrap py-2 sm:py-3.5 border-b border-[#2d2a26]">
          <div ref={line2Ref} className="flex w-max will-change-transform">
            <div className="flex shrink-0">
              {Array.from({ length: 3 }).map((_, i) => (
                <span
                  key={i}
                  className="inline-block text-[clamp(4.2rem,11.2vw,11.2rem)] leading-[0.88] uppercase tracking-[-0.01em] text-[#302c1a] px-4 md:px-8 select-none"
                  style={{ fontFamily: "var(--font-six-caps)" }}
                >
                  {MARQUEE_TEXT}
                </span>
              ))}
            </div>
            <div className="flex shrink-0">
              {Array.from({ length: 3 }).map((_, i) => (
                <span
                  key={`dup-${i}`}
                  className="inline-block text-[clamp(4.2rem,11.2vw,11.2rem)] leading-[0.88] uppercase tracking-[-0.01em] text-[#302c1a] px-4 md:px-8 select-none"
                  style={{ fontFamily: "var(--font-six-caps)" }}
                >
                  {MARQUEE_TEXT}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Free Drag Canvas (No teleports, endless room) ─── */}
      <div className="relative z-10 w-full min-h-[350vh] h-[350vh] max-[767px]:min-h-[300vh] max-[767px]:h-[300vh] overflow-hidden mt-8 md:mt-12">
        {PROJECT_CARDS.map((card, idx) => (
          <motion.div
            key={card.project.slug}
            drag={!isCoarsePointer}
            dragMomentum={false}
            onHoverStart={() => setHoveredSlug(card.project.slug)}
            onHoverEnd={() => setHoveredSlug((s) => (s === card.project.slug ? null : s))}
            onDragStart={() => {
              draggedRef.current = true;
            }}
            onPointerDown={() => {
              draggedRef.current = false;
            }}
            onClick={(e) => {
              // The card's colour panel grows into the case study page
              const panel = (e.currentTarget as HTMLElement).querySelector<HTMLElement>("[data-morph]");
              if (!draggedRef.current) curtainNavigate(projectHref(card.project.slug), panel);
            }}
            initial={{ rotate: card.rotate }}
            whileHover={{ scale: 1.05, rotate: 0, zIndex: 50, cursor: "grab" }}
            whileTap={{ scale: 1.05, zIndex: 50, cursor: "grabbing" }}
            className="project-card-item absolute select-none will-change-transform"
            role="link"
            tabIndex={0}
            aria-label={`${card.project.name} case study`}
            onKeyDown={(e) => {
              if (e.key === "Enter")
                curtainNavigate(projectHref(card.project.slug), e.currentTarget.querySelector<HTMLElement>("[data-morph]"));
            }}
            style={
              {
                // Desktop (md+): scattered formation
                "--top-d": card.top,
                "--left-d": card.left,
                // Mobile: alternate cards between the left and right gutters
                "--top-m": `${3 + idx * 10}%`,
                "--left-m": idx % 2 === 0 ? "4vw" : "auto",
                "--right-m": idx % 2 === 0 ? "auto" : "4vw",
              } as React.CSSProperties
            }
          >
            {/* Card Surface */}
            <div className="project-card-surface group relative w-[250px] sm:w-[275px] md:w-[295px] h-[350px] sm:h-[375px] md:h-[405px] rounded-[14px] p-[20px_16px] md:p-[28px_18px] bg-white text-[#302c1a] shadow-[0_20px_50px_rgba(48,44,26,0.11)] hover:shadow-[0_30px_70px_rgba(48,44,26,0.22)] transition-shadow duration-300 ease-out select-none flex flex-col justify-between overflow-hidden cursor-grab active:cursor-grabbing">
              {/* Header: Dot & Category (right padding clears the corner motif) */}
              <div className="pr-[88px] md:pr-[102px]">
                <span className="block text-[30px] md:text-[36px] leading-[0.79] font-bold text-[#302c1a] indent-[-2px]">
                  ・
                </span>
                <span className="block font-mono text-[10px] tracking-[0.2em] text-[#302c1a]/50 uppercase mt-2">
                  {card.project.index} / {String(PROJECTS.length).padStart(2, "0")}
                </span>
                <h3 className="text-xs md:text-base font-sans font-bold uppercase tracking-tight mt-1 text-[#302c1a] leading-tight">
                  {card.project.category}
                </h3>
              </div>

              {/* Project motif peeking from the corner */}
              <span
                className="pointer-events-none absolute top-[14px] right-[14px] w-[78px] h-[78px] md:w-[92px] md:h-[92px] rounded-[10px] overflow-hidden transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3"
                data-morph
                style={{ backgroundColor: card.project.theme.bg }}
                aria-hidden="true"
              >
                <ProjectMotif kind={card.project.motif} theme={card.project.theme} still={hoveredSlug !== card.project.slug} />
              </span>

              {/* Description & Tech Stack */}
              <div className="max-w-[215px]">
                <p className="text-[11px] sm:text-[12px] font-sans text-[#302c1a]/80 leading-[1.35] tracking-[0.02em]">
                  {card.project.tagline}
                </p>
                <span className="block mt-2 font-mono text-[9px] sm:text-[10px] text-[#302c1a]/50 uppercase tracking-wider">
                  {card.project.stack.flatMap((g) => g.items).slice(0, 4).join(" • ")}
                </span>
                <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-[#302c1a] opacity-60 group-hover:opacity-100 transition-opacity">
                  OPEN CASE FILE <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </span>
              </div>

              {/* Bottom Six Caps Title */}
              <div className="w-full">
                <span
                  className="block text-[72px] sm:text-[88px] md:text-[110px] leading-[0.82] uppercase select-none tracking-[-0.01em] text-[#302c1a] transition-transform duration-300 group-hover:scale-105 origin-left"
                  style={{ fontFamily: "var(--font-six-caps)" }}
                >
                  {card.project.cardTitle}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
