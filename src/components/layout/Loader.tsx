"use client";

import React, { useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import gsap from "gsap";
import { EASE } from "@/lib/motion";
import { useGSAP } from "@gsap/react";
import { useUIStore } from "@/store/useUIStore";

export default function Loader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const subtextRef = useRef<HTMLDivElement>(null);
  const bigRef = useRef<HTMLDivElement>(null);
  const smallRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const pathname = usePathname();

  const isAppLoaded = useUIStore((state) => state.isAppLoaded);
  const isTransitioning = useUIStore((state) => state.isTransitioning);
  const transitionTarget = useUIStore((state) => state.transitionTarget);
  const setAppLoaded = useUIStore((state) => state.setAppLoaded);
  const setPageReady = useUIStore((state) => state.setPageReady);
  const endTransition = useUIStore((state) => state.endTransition);

  // 1. Initial Page Load Animation
  useGSAP(
    () => {
      // If already loaded in an existing session, stay hidden
      if (isAppLoaded) {
        if (overlayRef.current) {
          gsap.set(overlayRef.current, { yPercent: -100, pointerEvents: "none" });
        }
        setPageReady(true);
        return;
      }

      const counter = { val: 0 };
      const tl = gsap.timeline();
      gsap.set([bigRef.current, smallRef.current], { scale: 0 });

      // The visit's palette bubbles fill up with the counter (0 → 100)
      tl.to(smallRef.current, { scale: 1, duration: 1.6, ease: EASE }, 0);
      tl.to(bigRef.current, { scale: 1, duration: 2.0, ease: EASE }, 0);
      tl.to(counter, {
        val: 100,
        duration: 2.0,
        ease: EASE,
        onUpdate: () => {
          if (textRef.current) {
            textRef.current.textContent = `${Math.floor(counter.val)}%`;
          }
        },
      }, 0);

      // Big bubble blooms past the screen edges, then the overlay lifts away
      tl.to(bigRef.current, { scale: 3.2, duration: 0.7, ease: EASE }, "+=0.05");
      tl.to(textRef.current, { opacity: 0, duration: 0.3 }, "<");

      // Entrances start as the cover starts leaving, so they overlap it
      tl.call(() => setPageReady(true), undefined, "-=0.15");

      // Slide loader overlay out of viewport
      tl.to(
        overlayRef.current,
        {
          yPercent: -100,
          duration: 0.85,
          ease: EASE,
          onComplete: () => {
            setAppLoaded(true);
            if (overlayRef.current) {
              overlayRef.current.style.pointerEvents = "none";
            }
            // Drop the bloomed (~3x viewport) bubble layers once off-screen
            gsap.set([bigRef.current, smallRef.current], { scale: 0 });
          },
        },
        "-=0.15"
      );
    },
    { scope: overlayRef }
  );

  // 2. Route Transition In Animation (when pink card is clicked)
  useEffect(() => {
    if (!isTransitioning || !overlayRef.current) return;

    overlayRef.current.style.pointerEvents = "auto";
    setPageReady(false);
    const counter = { val: 0 };
    if (textRef.current) {
      textRef.current.textContent = "0%";
    }
    gsap.set([bigRef.current, smallRef.current], { scale: 0 });
    gsap.set(textRef.current, { opacity: 1 });

    const tl = gsap.timeline();

    // Slide overlay in from bottom
    tl.fromTo(
      overlayRef.current,
      { yPercent: 100 },
      {
        yPercent: 0,
        duration: 0.55,
        ease: EASE,
      }
    );

    // Bubbles fill with the counter
    tl.to(smallRef.current, { scale: 1, duration: 1.1, ease: EASE }, "<0.2");
    tl.to(bigRef.current, { scale: 1, duration: 1.4, ease: EASE }, "<");

    // Animate counter from 0 to 100
    tl.to(counter, {
      val: 100,
      duration: 1.4,
      ease: EASE,
      onUpdate: () => {
        if (textRef.current) {
          textRef.current.textContent = `${Math.floor(counter.val)}%`;
        }
      },
      onComplete: () => {
        const target = transitionTarget || "/about";
        router.push(target);
      },
    }, "<"); // count alongside the bubbles, not after them
  }, [isTransitioning, transitionTarget, router]);

  // 3. Route Transition Out Animation (after arriving on destination route)
  useEffect(() => {
    if (!isTransitioning || !overlayRef.current) return;
    const target = transitionTarget || "/about";

    if (pathname === target) {
      const timer = setTimeout(() => {
        setPageReady(true);
        gsap.to(overlayRef.current, {
          yPercent: -100,
          duration: 0.85,
          ease: EASE,
          onComplete: () => {
            endTransition();
            if (overlayRef.current) {
              overlayRef.current.style.pointerEvents = "none";
            }
            gsap.set([bigRef.current, smallRef.current], { scale: 0 });
          },
        });
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [pathname, isTransitioning, transitionTarget, endTransition]);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#f0efeb] select-none overflow-hidden"
      aria-live="polite"
      aria-label="Loading page"
    >
      {/* This visit's palette bubbles (they fill up with the counter) */}
      <div
        ref={smallRef}
        className="absolute left-[58%] top-[34%] h-[52vmin] w-[52vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--pal-secondary)]"
        style={{ transform: "scale(0)" }}
        aria-hidden="true"
      />
      <div
        ref={bigRef}
        className="absolute left-1/2 top-1/2 h-[72vmin] w-[72vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--pal-primary)]"
        style={{ transform: "scale(0)" }}
        aria-hidden="true"
      />

      {/* Top micro-indicator */}
      <div
        ref={subtextRef}
        className="absolute top-8 left-8 sm:top-10 sm:left-12 flex items-center space-x-2 text-[#302c1a] text-[11px] md:text-[13px] tracking-[0.2em] uppercase font-[helvetica,Arial,sans-serif]"
      >
        <span className="inline-block text-[22px] leading-none">・</span>
        <span>VISHWAS / PORTFOLIO</span>
      </div>

      {/* Center Massive Typographic Percentage */}
      <div className="relative flex items-center justify-center">
        <span
          ref={textRef}
          className="text-[var(--pal-ink)] text-[28vw] sm:text-[22vw] md:text-[18vw] leading-none tracking-normal font-normal select-none pointer-events-none"
          style={{ fontFamily: "var(--font-six-caps)" }}
        >
          0%
        </span>
      </div>

      {/* Bottom indicators */}
      <div className="absolute bottom-8 left-8 sm:bottom-10 sm:left-12 hidden sm:block text-[#302c1a]/60 text-[10px] md:text-[11px] tracking-[0.25em] uppercase font-[helvetica,Arial,sans-serif]">
        Initializing experience
      </div>
      <div className="absolute bottom-8 right-8 sm:bottom-10 sm:right-12 text-right text-[#302c1a] text-[10px] md:text-[11px] tracking-[0.25em] uppercase font-[helvetica,Arial,sans-serif]">
        <span className="opacity-60">Today&rsquo;s palette — </span>
        {/* name comes from a CSS variable so it's right before hydration */}
        <span className="pal-name font-bold" />
      </div>
    </div>
  );
}
