"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { EASE } from "@/lib/motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HeaderLogo from "@/components/dom/HeaderLogo";
import SkillsMatrixSection from "@/components/about/SkillsMatrixSection";
import EventsHackathonsSection from "@/components/about/EventsHackathonsSection";
import CertificatesSection from "@/components/about/CertificatesSection";
import LiquidLayer from "@/components/liquid/LiquidLayer";
import MeetStory from "@/components/about/meet/MeetStory";
import { STORY_SCREENS } from "@/components/about/meet/facts";

// Register ScrollTrigger client-side
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * AboutPage — 1:1 Architectural Replica of Hisami Kurita's /about Route
 *
 * Includes:
 * - "Meet me": the landing is a 3D cube that tumbles through who I am (name,
 *   born, college, base, hackathons, projects, now), one fact per scroll step,
 *   while the hero is pinned
 * - "The Z-Axis Depth Drop":
 *   - Hero stays pinned for a further 75vh once the story is told
 *   - Hero physically recedes into the screen: scale 0.85, rounded corners (3rem), darkening to brightness(0.6)
 *   - SkillsMatrixSection (z-20, rounded-t-[3rem], shadow-[0_-40px_80px_rgba(0,0,0,0.14)]) slides smoothly over the sunken Hero
 * - 3-Tier Interactive Skills Matrix Section (Cream #F9F6F0 -> Pale Lavender #E6E6FA -> Soft Mint #E0F4E8)
 *   with M-Trust style scattered floating cards hover effect
 * - "The Brutalist Horizon Wipe":
 *   - 100vh spacer runway bridging Skills (Mint #E0F4E8) and Events (Hermès Orange #F37021)
 *   - Razor-thin horizontal laser strike (scaleX: 0 -> 1)
 *   - An orange circle grows out of the line and swallows the screen (transform-only)
 * - Events & Hackathons Section:
 *   - Full-screen Hermès Orange (#F37021) horizontal scrolling marquee driven by vertical scroll
 *   - Brutalist Monolithic Ticket hover effect snapping with GSAP quickSetter
 * - "The Eclipse Inversion" transition:
 *   - Scrubbed expanding black circular void (w-[150vw] h-[150vw]) anchored at the boundary
 *   - Curved wipe swallowing the Hermès Orange theme into pure black
 *   - Seamless staggered entrance of the dark-mode CertificatesSection
 * - CertificatesSection (Legacy AwardSection.vue 1:1 clone)
 * - Harmonious dark-mode footer
 */
export default function AboutPage() {
  const pageWrapperRef = useRef<HTMLDivElement>(null);
  const heroPinContainerRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroSpacerRef = useRef<HTMLDivElement>(null);
  const heroShadeRef = useRef<HTMLDivElement>(null);
  const skillsWrapperRef = useRef<HTMLDivElement>(null);
  const skillsMatrixRef = useRef<HTMLElement>(null);
  const horizonSpacerRef = useRef<HTMLDivElement>(null);
  const horizonRef = useRef<HTMLDivElement>(null);
  const horizonCircleRef = useRef<HTMLDivElement>(null);
  const eventsSectionRef = useRef<HTMLElement>(null);
  const eclipseCircleRef = useRef<HTMLDivElement>(null);
  const certsSectionRef = useRef<HTMLElement>(null);

  // ─── Master ScrollTrigger Timeline: Z-Axis Depth Drop, Horizon Wipe & Eclipse Inversion ───
  useGSAP(
    () => {
      if (
        !heroPinContainerRef.current ||
        !heroSectionRef.current ||
        !heroSpacerRef.current ||
        !skillsWrapperRef.current
      )
        return;

      // 1. The Hero "Z-Axis Depth Drop" (Delayed until user scrolls through the entire Hero)
      // Darkening uses a black overlay at 40% (identical to brightness(0.6)) instead of
      // animating a CSS filter, which repainted the whole full-screen hero every frame.
      // Pinned from the top: first the cube story (STORY_SCREENS screens,
      // driven by MeetStory), then the 75vh depth drop.
      const depthDrop = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: heroPinContainerRef.current,
          start: "top top",
          // ScrollTrigger doesn't understand "vh" in relative ends; measure explicitly.
          end: () => `+=${window.innerHeight * (STORY_SCREENS + 0.75)}`,
          invalidateOnRefresh: true,
          pin: true,
          pinSpacing: false,
          scrub: 0.8,
        },
      });
      depthDrop.fromTo(
        heroSectionRef.current,
        { scale: 1, borderRadius: "0rem", transformOrigin: "center bottom" },
        { scale: 0.85, borderRadius: "3rem", transformOrigin: "center bottom", duration: 0.75 },
        STORY_SCREENS
      );
      if (heroShadeRef.current) {
        depthDrop.fromTo(heroShadeRef.current, { opacity: 0 }, { opacity: 0.4, duration: 0.75 }, STORY_SCREENS);
      }

      // 2. "The Brutalist Horizon Wipe" ScrollTrigger Master Timeline
      if (horizonSpacerRef.current && horizonRef.current && horizonCircleRef.current) {
        // Initial state: razor-thin horizontal line, flat, horizontally collapsed, hidden
        gsap.set(horizonRef.current, {
          scaleX: 0,
          scaleY: 1,
          opacity: 0,
          transformOrigin: "center center",
        });
        gsap.set(horizonCircleRef.current, { xPercent: -50, yPercent: -50, scale: 0 });

        const horizonTl = gsap.timeline({
          scrollTrigger: {
            trigger: horizonSpacerRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        });

        // Phase 1 (The Strike): As spacer enters, razor line strikes across screen
        horizonTl.to(horizonRef.current, {
          scaleX: 1,
          opacity: 1,
          duration: 0.15,
          ease: EASE,
        });

        // Phase 2: an orange circle grows out of the line and swallows the screen.
        // (Stretching the 2px line with scaleY: 1000 repainted a huge layer every frame.)
        horizonTl.to(horizonCircleRef.current, {
          scale: 1,
          duration: 0.8,
          ease: EASE,
        });
        horizonTl.to(horizonRef.current, { opacity: 0, duration: 0.2, ease: "none" }, "<0.1");
      }

      // 3. "The Eclipse Inversion" ScrollTrigger Master Timeline
      if (eclipseCircleRef.current && certsSectionRef.current) {
        // Initial state of the Eclipse Inversion circle
        gsap.set(eclipseCircleRef.current, {
          scale: 0,
          xPercent: -50,
          yPercent: 50,
          transformOrigin: "center center",
        });

        // Target reveal elements inside CertificatesSection
        const revealItems = certsSectionRef.current.querySelectorAll(
          ".certificate-reveal-item"
        );

        // Initial state of certificate items (hidden)
        gsap.set(revealItems, {
          opacity: 0,
          y: 50,
        });

        const eclipseTl = gsap.timeline({
          scrollTrigger: {
            trigger: certsSectionRef.current,
            start: "top bottom",
            end: "top 18%",
            scrub: 0.8,
          },
        });

        // Scrubbed expanding black circle wipe
        eclipseTl.to(eclipseCircleRef.current, {
          scale: 2.2,
          ease: "none",
          duration: 1,
        });

        // Certificates rise in once, on their own clock, as the black takes over
        // (scrubbing them made the list half-visible whenever scrolling paused)
        gsap.to(revealItems, {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: EASE,
          duration: 1.0,
          scrollTrigger: {
            trigger: certsSectionRef.current,
            start: "top 30%",
            once: true,
          },
        });
      }

      // Triggers created earlier (scroll indicator, logo ink) were measured before
      // these pins added their scroll distance; re-measure once everything exists
      const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(refreshId);
    },
    { scope: pageWrapperRef }
  );

  return (
    <main className="relative min-h-screen w-full bg-[#0d0c0a] text-[#302c1a] overflow-x-hidden">
      {/* ─── Navigation Elements ─── */}
      <HeaderLogo />

      {/* ─── Page Content Wrapper with Strict Horizontal Overflow Containment ─── */}
      <div ref={pageWrapperRef} className="relative z-10 w-full overflow-x-clip">

        {/* ─── Hero Pin Container (z-10) ─── */}
        <div ref={heroPinContainerRef} className="relative w-full z-10">
          <section
            ref={heroSectionRef}
            className="relative w-full h-[100svh] overflow-hidden will-change-transform"
          >
            {/* Depth-drop shade (animated opacity; replaces a brightness filter) */}
            <div
              ref={heroShadeRef}
              className="pointer-events-none absolute inset-0 z-40 bg-black opacity-0"
              aria-hidden="true"
            />

            {/* ─── "Meet me": the cube story ─── */}
            <h1 className="sr-only">Vishwas K — AI &amp; full-stack engineer</h1>
            <MeetStory />

            {/* Top Back Link */}
            <div className="absolute left-6 sm:left-10 top-[92px] z-30 pt-4 pointer-events-auto">
              <Link
                href="/"
                className="relative z-30 inline-flex items-center gap-2 text-[12px] font-mono tracking-[0.15em] mix-blend-difference text-white hover:opacity-60 transition-opacity cursor-pointer pointer-events-auto select-none"
              >
                <span>←</span>
                <span>BACK TO HERO</span>
              </Link>
            </div>
          </section>
        </div>

        {/* ─── Step 1: The Runway (75vh Spacer between Hero and Skills) ─── */}
        <div
          ref={heroSpacerRef}
          className="w-full pointer-events-none bg-transparent"
          style={{ height: `${(STORY_SCREENS + 0.75) * 100}vh` }}
          aria-hidden="true"
        />

        {/* ─── Step 3: Skills Section Layer Overlap (z-20, rounded-t-[3rem], shadow) ─── */}
        <div
          ref={skillsWrapperRef}
          className="relative w-full z-20 shadow-[0_-40px_80px_rgba(0,0,0,0.14)] rounded-t-[3rem] bg-[#F9F6F0]"
        >
          <SkillsMatrixSection ref={skillsMatrixRef} className="rounded-t-[3rem]" />
        </div>

        {/* ─── The Brutalist Horizon Wipe: 100vh Runway Spacer & Orange Laser (z-25) ─── */}
        <div
          ref={horizonSpacerRef}
          className="relative w-full h-[100vh] bg-transparent pointer-events-none overflow-hidden z-25"
          style={{ backgroundColor: "#E0F4E8" }}
          aria-hidden="true"
        >
          <div
            ref={horizonRef}
            className="absolute top-1/2 left-0 w-full h-[2px] bg-[#F37021] -translate-y-1/2 origin-center z-30 will-change-transform"
          />
          {/* Diameter 150vmax: covers the runway's corners from its centre */}
          <div
            ref={horizonCircleRef}
            data-liquid
            className="absolute top-1/2 left-1/2 w-[150vmax] h-[150vmax] rounded-full bg-[#F37021] z-20 will-change-transform"
          />
          <LiquidLayer className="z-20" />
        </div>

        {/* ─── Events & Hackathons Section: Hermès Orange (#F37021) Horizontal Marquee (z-25) ─── */}
        {/* overflow-x-clip: the eclipse circle grows to ~3.3x the viewport width; clip it
            sideways (it may still spill down into the certificates) so it can never
            widen the page — mobile Safari shrinks wide pages to fit */}
        <div className="relative w-full z-25 overflow-x-clip">
          <EventsHackathonsSection ref={eventsSectionRef} />

          {/* ─── The Eclipse Inversion: Expanding Black Geometric Void (z-30) ─── */}
          <div
            ref={eclipseCircleRef}
            data-liquid
            className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-[150vw] h-[150vw] rounded-full bg-black z-30 will-change-transform"
            aria-hidden="true"
          />
          {/* The eclipse grows as liquid (viewport-sized canvas: this wrapper is pinned and tall) */}
          <LiquidLayer fixed className="z-30" />
        </div>

        {/* ─── Certificates Section (z-30, revealed after eclipse expands) ─── */}
        <CertificatesSection ref={certsSectionRef} />

        {/* ─── Bottom Footer Bar ─── */}
        <footer data-logo-ink="#f0efeb" className="relative z-30 bg-black py-12 pl-6 sm:pl-10 pr-6 sm:pr-12 md:pr-[160px] flex flex-col sm:flex-row justify-between items-center text-[11px] font-mono tracking-[0.15em] text-[#828282] border-t border-[#828282]/20">
          <span>VISHWAS K ・ PORTFOLIO 2026</span>
          <Link href="/" className="hover:text-white transition-colors mt-4 sm:mt-0">
            RETURN TO HOME ↑
          </Link>
        </footer>
      </div>
    </main>
  );
}
