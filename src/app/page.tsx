"use client";

import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { EASE } from "@/lib/motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { mouseCoordinator } from "@/lib/mouseCoordinator";
import { useUIStore } from "@/store/useUIStore";
import FloatingCard from "@/components/dom/FloatingCard";
import BounceLine from "@/components/dom/BounceLine";
import HeaderLogo from "@/components/dom/HeaderLogo";
import PaletteShuffle from "@/components/dom/PaletteShuffle";
import HomeBriefAbout from "@/components/home/HomeBriefAbout";
import SelectedProjectsSection from "@/components/home/SelectedProjectsSection";
import FloatingProjectsSection from "@/components/home/FloatingProjectsSection";
import ContactSection from "@/components/home/ContactSection";
import LiquidLayer from "@/components/liquid/LiquidLayer";
import KineticText from "@/components/dom/KineticText";

// Register ScrollTrigger plugin
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Home — Hisami Kurita-style Portfolio Hero Section
 *
 * Bugs Fixed:
 * 1. Disabled scroll restoration (window.history.scrollRestoration = 'manual' + window.scrollTo(0, 0))
 * 2. Fixed GSAP scale bug: blue circle starts at baseline scale: 1 and scrubs to scale: 18 (never shrinking < 1)
 * 3. Shifted pink card horizontally (translate-x-24 md:translate-x-36 lg:translate-x-44) to completely clear 'ENGINEER'
 */
export default function Home() {
  const heroRef = useRef<HTMLElement>(null);
  const blueCircleRef = useRef<HTMLDivElement>(null);
  const yellowCircleRef = useRef<HTMLDivElement>(null);
  const blueParallaxRef = useRef<HTMLDivElement>(null);
  const yellowParallaxRef = useRef<HTMLDivElement>(null);

  // ─── 1. Disable Scroll Restoration on Mount ───
  useEffect(() => {
    if (typeof window !== "undefined") {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo(0, 0);
      ScrollTrigger.refresh();
    }
  }, []);

  // ─── 2. GSAP ScrollTrigger Timeline & Entry Reveal using useGSAP ───
  useGSAP(
    () => {
      const yellowCircle = yellowCircleRef.current;
      const blueCircle = blueCircleRef.current;
      const hero = heroRef.current;
      if (!yellowCircle || !blueCircle || !hero) return;

      // Explicit Initial State: ensure starting scales/positions are explicitly set
      gsap.set(yellowCircle, {
        scale: 1,
        transformOrigin: "center center",
        force3D: true,
      });
      gsap.set(blueCircle, {
        scale: 1,
        transformOrigin: "center center",
        force3D: true,
      });

      // Arriving through the page curtain (cream): the big bubble grows back in too
      if (useUIStore.getState().curtainArrival && blueParallaxRef.current) {
        gsap.set(blueParallaxRef.current, { scale: 0, transformOrigin: "50% 30%" });
      }

      // Small bubble and headline lines wait hidden; they play once the page is uncovered (effect below)
      if (!useUIStore.getState().isPageReady) {
        gsap.set(yellowCircle, { scale: 0 });
        const mobile = window.matchMedia("(max-width: 767px)").matches;
        hero.querySelectorAll<HTMLElement>(".hero-mask").forEach((mask) => {
          gsap.set(mask, { rotate: Number(mask.dataset.rot) });
          gsap.set(mask.querySelector(".hero-line"), { yPercent: mobile ? 127 : 105 });
        });
      }

      // Scroll-based expansion: assumes scale: 1 baseline in CSS, scales smoothly on scroll
      gsap.to(blueCircle, {
        scale: 5,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          // light damping: the bubble trails the wheel a little instead of jumping
          scrub: 0.35,
        },
      });

      // Force layout calculation on mount to fix the invisible canvas/shapes bug
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

      const refreshTimer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 100);

      return () => {
        clearTimeout(refreshTimer);
      };
    },
    { scope: heroRef }
  );

  // ─── Small bubble grows in as the page is uncovered ───
  const isPageReady = useUIStore((s) => s.isPageReady);
  useEffect(() => {
    const yellowCircle = yellowCircleRef.current;
    if (!yellowCircle || !isPageReady) return;
    const tl = gsap.timeline();
    if (useUIStore.getState().curtainArrival && blueParallaxRef.current) {
      tl.to(blueParallaxRef.current, { scale: 1, duration: 1.2, ease: EASE }, 0);
    }
    tl.to(yellowCircle, { scale: 1, duration: 1.2, ease: EASE }, 0.2);
    // Masked line reveal: the line rises in 1.0s while its tilt settles over 2.0s
    heroRef.current?.querySelectorAll<HTMLElement>(".hero-mask").forEach((mask) => {
      const at = Number(mask.dataset.start);
      tl.to(mask, { rotate: 0, duration: 2.0, ease: EASE }, at);
      tl.to(mask.querySelector(".hero-line"), { yPercent: 0, duration: 1.0, ease: EASE }, at);
    });
    return () => {
      tl.kill();
    };
  }, [isPageReady]);

  // ─── Subtle Mouse Parallax subscribed to unified mouseCoordinator ───
  useEffect(() => {
    const blueParallax = blueParallaxRef.current;
    const yellowParallax = yellowParallaxRef.current;
    if (!blueParallax || !yellowParallax) return;

    const BLUE_FACTOR = -42;
    const YELLOW_FACTOR = -26;

    // One reusable tween per axis instead of new tweens every frame
    const quick = { duration: 0.35, ease: "none" };
    const blueX = gsap.quickTo(blueParallax, "x", quick);
    const blueY = gsap.quickTo(blueParallax, "y", quick);
    const yellowX = gsap.quickTo(yellowParallax, "x", quick);
    const yellowY = gsap.quickTo(yellowParallax, "y", quick);
    let lastX = NaN;
    let lastY = NaN;

    const unsubscribe = mouseCoordinator.subscribe(({ normX, normY }) => {
      if (normX === lastX && normY === lastY) return;
      lastX = normX;
      lastY = normY;
      blueX(normX * BLUE_FACTOR);
      blueY(normY * BLUE_FACTOR);
      yellowX(normX * YELLOW_FACTOR);
      yellowY(normY * YELLOW_FACTOR);
    });

    return () => {
      unsubscribe();
      gsap.killTweensOf(blueParallax);
      gsap.killTweensOf(yellowParallax);
    };
  }, []);

  return (
    <main className="relative w-full bg-[#f0efeb]">
      {/* ─── Top-Left Branding Logo in Six Caps ─── */}
      <HeaderLogo />

      {/* ─── Hero and About Realm (Clipped at bottom to prevent blue circle bleeding downward) ─── */}
      <div id="hero-about-realm" className="relative overflow-hidden w-full z-40">
        {/* ─── Hero Section ─── */}
        <section ref={heroRef} className="relative w-full min-h-screen z-0">
          {/* ─── Background Blobs Layer (Z-Index: 0, securely behind typography & card) ─── */}
          <div data-liquid-cursor className="absolute inset-0 pointer-events-none z-0 overflow-visible">
            {/* Draws the two bubbles below as one liquid (they become invisible anchors) */}
            <LiquidLayer className="z-[1]" />
            {/* Small bubble: hero-bg-circle-01 (palette secondary) */}
            <div
              ref={yellowParallaxRef}
              className="absolute pointer-events-none z-0 will-change-transform"
              style={{
                top: "clamp(-220px, -14.375vw, -184px)",
                right: "clamp(-160px, -7.03vw, -90px)",
              }}
            >
              <div
                ref={yellowCircleRef}
                data-liquid
                className="rounded-full bg-[var(--pal-secondary)] will-change-transform"
                style={{
                  width: "clamp(520px, 64.06vw, 950px)",
                  height: "clamp(520px, 64.06vw, 950px)",
                  transformOrigin: "center center",
                }}
              />
            </div>

            {/* Big bubble: hero-bg-circle-02 (palette primary) */}
            <div
              ref={blueParallaxRef}
              className="absolute pointer-events-none z-0 will-change-transform"
              style={{
                top: "0",
                left: "clamp(-320px, -16.875vw, -216px)",
              }}
            >
              <div
                ref={blueCircleRef}
                data-liquid
                className="rounded-full bg-[var(--pal-primary)] will-change-transform pointer-events-none select-none"
                style={{
                  width: "clamp(680px, 80.78vw, 1250px)",
                  height: "clamp(680px, 80.78vw, 1250px)",
                  transformOrigin: "center center",
                }}
              />
            </div>
          </div>

          {/* ─── Foreground Content Container (Layered at z-10) ─── */}
          <div className="relative z-10 w-full px-6 sm:px-10 pt-[92px] pb-[92px]">
            {/* Massive Heading Container - Crisp White Typography */}
            <h1
              data-kinetic
              className="relative uppercase leading-[0.88] tracking-[-0.002em] text-white select-none"
              style={{ fontFamily: "var(--font-six-caps)" }}
            >
              {/* ─── Top-Left Read-Area Metadata ─── */}
              <div className="absolute top-[8px] left-[2px] z-20 pointer-events-none text-left hidden md:block">
                <span className="block text-[32px] md:text-[36px] leading-[0.79] text-white indent-[-2px] font-[helvetica,Arial,sans-serif]">
                  ・
                </span>
                <div className="font-[helvetica,Arial,sans-serif] text-[10px] md:text-[12px] tracking-[0.02em] leading-[1.12] text-white opacity-90 mt-1 hidden md:block">
                  <span className="block">AUTHOR : VISHWAS K</span>
                  <span className="block">FRAMEWORK : NEXT.JS/REACT</span>
                  <span className="block">LIBRARY : R3F/GSAP</span>
                  <span className="block">AI : GENAI/LLMS</span>
                </div>
              </div>

              {/* ─── Line 1: Le Folio de VISHWAS K (wrapper-01) ─── */}
              <div className="relative block mb-6 md:mb-8 ml-0 sm:ml-[clamp(0px,20.31vw,260px)] max-w-[clamp(500px,61.17vw,783px)]">
                <BounceLine width={840} origin="left" delay={0} strokeColor="#ffffff" />
                <span className="hero-mask block overflow-hidden pb-[0.08em] -mb-[0.08em] origin-left text-[clamp(4.5rem,14.06vw,11.25rem)] text-white pt-2 md:pt-4" data-rot="3" data-start="0">
                  <span className="hero-line block"><KineticText text="Le Folio de VISHWAS" /></span>
                </span>
              </div>

              {/* ─── Line 2: 05/MAR.2006 + ( BASED IN INDIA ) (wrapper-02) ─── */}
              <div className="relative flex flex-col md:flex-row md:items-baseline md:justify-between mb-6 md:mb-8 max-w-[clamp(650px,75.39vw,965px)]">
                <BounceLine width={1080} origin="right" delay={0.176} strokeColor="#ffffff" />

                {/* Left: Date */}
                <span className="hero-mask block overflow-hidden pb-[0.08em] -mb-[0.08em] origin-right text-[clamp(4.5rem,14.06vw,11.25rem)] text-white pt-2 md:pt-4" data-rot="-3" data-start="0.176">
                  <span className="hero-line block"><KineticText text="05/MAR.2006" /></span>
                </span>

                {/* Right: Base Area block */}
                <div className="relative pt-2 md:pt-3 text-right">
                  <span
                    className="hero-mask block overflow-hidden pb-[0.08em] -mb-[0.08em] origin-right text-[clamp(2.5rem,6.25vw,5rem)] text-white tracking-[0.0025em] leading-none"
                    style={{ fontFamily: "var(--font-six-caps)" }}
                    data-rot="-3"
                    data-start="0.3"
                  >
                    <span className="hero-line block"><KineticText text="( BASED IN INDIA )" /></span>
                  </span>

                  {/* Positioned SOMETIMES and ALLWAYS matching legacy vw offsets */}

                </div>
              </div>

              {/* ─── Line 3: AI & FULL-STACK (wrapper-03) ─── */}
              <div className="relative block mb-6 md:mb-8 ml-[22vw] sm:ml-[clamp(0px,32.34vw,414px)] max-w-[clamp(450px,54.53vw,698px)] whitespace-nowrap">
                <BounceLine width={700} origin="left" delay={0.4} strokeColor="#ffffff" />
                <span className="hero-mask block overflow-hidden pb-[0.08em] -mb-[0.08em] origin-left text-[clamp(4.5rem,14.06vw,11.25rem)] text-white pt-2 md:pt-4" data-rot="3" data-start="0.4">
                  <span className="hero-line block"><KineticText text="AI & FULL-STACK" /></span>
                </span>
              </div>

              {/* ─── Line 4: ENGINEER (wrapper-04) ─── */}
              <div className="relative block ml-[90px] sm:ml-[clamp(0px,16.09vw,206px)] max-w-[clamp(240px,26.25vw,336px)] whitespace-nowrap">
                <BounceLine width={350} origin="right" delay={0.42} strokeColor="#ffffff" />
                <span className="hero-mask block overflow-hidden pb-[0.08em] -mb-[0.08em] origin-right text-[clamp(4.5rem,14.06vw,11.25rem)] text-white pt-2 md:pt-4" data-rot="-3" data-start="0.42">
                  <span className="hero-line block"><KineticText text="ENGINEER" /></span>
                </span>
              </div>
            </h1>

            {/* ─── 3. Pink Floating 3D Tilt Card (Pinned strictly to left wall, hanging off Line 2 date) ─── */}
            {/* Mobile: flows below the heading instead of covering the stacked lines */}
            <div className="relative w-fit mt-14 ml-auto mr-[6vw] md:absolute md:w-auto md:mt-0 md:ml-0 md:mr-0 md:left-12 lg:left-[5vw] md:top-[320px] lg:top-[375px] xl:top-[400px] z-20 pointer-events-auto">
              <FloatingCard />
            </div>

            {/* ─── This visit's colour palette, with a live shuffle ─── */}
            <div className="relative z-20 mt-10 flex justify-start md:absolute md:mt-0 md:right-[150px] md:top-[100px]">
              <PaletteShuffle />
            </div>
          </div>
        </section>

        {/* ─── Brief About Introduction Section ─── */}
        <HomeBriefAbout />
      </div>

      {/* ─── Selected Projects Section (Cinematic Full-Screen Snapping & Mask Reveal) ─── */}
      <SelectedProjectsSection />

      {/* ─── Floating Projects Section (Dual Marquee & 160vh Drag Playground) ─── */}
      <FloatingProjectsSection />

      {/* ─── Footer / Contact Section (Pink Bubble Bloom & Draggable Cards) ─── */}
      <ContactSection />

    </main>
  );
}
