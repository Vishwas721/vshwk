"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { EASE } from "@/lib/motion";
import { useGSAP } from "@gsap/react";
import { useUIStore } from "@/store/useUIStore";
import LiquidLayer from "@/components/liquid/LiquidLayer";

/** This visit's palette, in the order the columns are mixed */
const SWATCHES = [
  { v: "--pal-primary", label: "primary" },
  { v: "--pal-secondary", label: "secondary" },
  { v: "--pal-card", label: "card" },
  { v: "--pal-card-ink", label: "card ink" },
  { v: "--pal-ink", label: "ink" },
];

/**
 * Loader — the visit's palette is mixed in front of you.
 *
 * Five colour columns rise one by one as the counter climbs (each labelled
 * with its hex, read from the palette the head script picked), squeeze into a
 * single striped block at 100, and the liquid bubbles bloom out of it and lift
 * the cover away.
 */
export default function Loader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const logRef = useRef<HTMLSpanElement>(null);
  const colsRef = useRef<HTMLDivElement>(null);
  const bigRef = useRef<HTMLDivElement>(null);
  const smallRef = useRef<HTMLDivElement>(null);

  const isAppLoaded = useUIStore((state) => state.isAppLoaded);
  const setAppLoaded = useUIStore((state) => state.setAppLoaded);
  const setPageReady = useUIStore((state) => state.setPageReady);

  useGSAP(
    () => {
      if (isAppLoaded) {
        if (overlayRef.current) gsap.set(overlayRef.current, { yPercent: -100, pointerEvents: "none" });
        setPageReady(true);
        return;
      }

      const root = document.documentElement;
      const cols = Array.from(colsRef.current?.querySelectorAll<HTMLElement>("[data-col]") ?? []);
      const hexes = SWATCHES.map((s) => getComputedStyle(root).getPropertyValue(s.v).trim().toUpperCase());
      cols.forEach((c, i) => {
        const hex = c.querySelector<HTMLElement>("[data-hex]");
        if (hex) hex.textContent = hexes[i];
      });

      const counter = { val: 0 };
      const tl = gsap.timeline();
      gsap.set([bigRef.current, smallRef.current], { scale: 0 });
      gsap.set(cols, { scaleY: 0, transformOrigin: "50% 100%" });
      gsap.set(cols.map((c) => c.querySelector("[data-hex]")), { opacity: 0, y: 10 });

      tl.to(
        counter,
        {
          val: 100,
          duration: 1.85,
          ease: EASE,
          onUpdate: () => {
            if (textRef.current) textRef.current.textContent = `${Math.floor(counter.val)}`;
          },
        },
        0
      );
      // One column per fifth of the counter, each a little springy
      cols.forEach((c, i) => {
        const at = 0.06 + i * 0.27;
        tl.to(c, { scaleY: 1, duration: 0.75, ease: "back.out(1.6)" }, at);
        tl.to(c.querySelector("[data-hex]"), { opacity: 1, y: 0, duration: 0.4, ease: EASE }, at + 0.25);
        tl.call(
          () => {
            if (logRef.current) logRef.current.textContent = `Mixing ${SWATCHES[i].label} · ${hexes[i]}`;
          },
          undefined,
          at
        );
      });

      // At 100 the columns squeeze into one striped block…
      tl.call(() => {
        if (logRef.current) logRef.current.textContent = "Palette ready";
      });
      tl.to(colsRef.current, { gap: 0, duration: 0.45, ease: EASE }, "-=0.05");
      tl.to(cols.map((c) => c.querySelector("[data-hex]")), { opacity: 0, duration: 0.2 }, "<");
      // …and the bubbles bloom out of it, past the screen edges
      tl.to(smallRef.current, { scale: 1.4, duration: 0.7, ease: EASE }, "-=0.1");
      tl.to(bigRef.current, { scale: 3.2, duration: 0.8, ease: EASE }, "<0.05");
      tl.to(cols, { scaleY: 0, transformOrigin: "50% 0%", duration: 0.5, stagger: 0.04, ease: EASE }, "<0.15");
      tl.to(textRef.current?.parentElement ?? null, { yPercent: -40, opacity: 0, duration: 0.35, ease: EASE }, "<");

      // Entrances start as the cover starts leaving, so they overlap it
      tl.call(() => setPageReady(true), undefined, "-=0.15");

      tl.to(
        overlayRef.current,
        {
          yPercent: -100,
          duration: 0.85,
          ease: EASE,
          onComplete: () => {
            setAppLoaded(true);
            if (overlayRef.current) overlayRef.current.style.pointerEvents = "none";
            // Drop the bloomed (~3x viewport) bubble layers once off-screen
            gsap.set([bigRef.current, smallRef.current], { scale: 0 });
          },
        },
        "-=0.15"
      );
    },
    { scope: overlayRef }
  );

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#f0efeb] select-none overflow-hidden"
      aria-live="polite"
      aria-label="Loading page"
    >
      {/* This visit's palette bubbles (they bloom out of the mixed palette) */}
      <div
        ref={smallRef}
        data-liquid
        className="absolute left-[58%] top-[40%] h-[52vmin] w-[52vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--pal-secondary)]"
        style={{ transform: "scale(0)" }}
        aria-hidden="true"
      />
      <div
        ref={bigRef}
        data-liquid
        className="absolute left-1/2 top-[62%] h-[72vmin] w-[72vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--pal-primary)]"
        style={{ transform: "scale(0)" }}
        aria-hidden="true"
      />
      <LiquidLayer />

      {/* Top micro-indicator */}
      <div className="absolute top-8 left-8 sm:top-10 sm:left-12 flex items-center space-x-2 text-[#302c1a] text-[11px] md:text-[13px] tracking-[0.2em] uppercase font-[helvetica,Arial,sans-serif]">
        <span className="inline-block text-[22px] leading-none">・</span>
        <span>VISHWAS / PORTFOLIO</span>
      </div>

      {/* The counter */}
      <div className="relative z-10 flex items-start justify-center -mt-[14vh] sm:-mt-[18vh]">
        <span
          ref={textRef}
          className="text-[var(--pal-ink)] text-[34vw] sm:text-[20vw] md:text-[15vw] leading-[0.8] tabular-nums"
          style={{ fontFamily: "var(--font-six-caps)" }}
        >
          0
        </span>
        <span
          className="mt-[1vw] text-[var(--pal-ink)] text-[10vw] sm:text-[6vw] md:text-[4.5vw] leading-none"
          style={{ fontFamily: "var(--font-six-caps)" }}
        >
          %
        </span>
      </div>

      {/* The palette columns, mixed one by one */}
      <div
        ref={colsRef}
        className="absolute left-1/2 bottom-[12vh] z-10 flex h-[30vh] sm:h-[34vh] -translate-x-1/2 items-end gap-[2.4vw] sm:gap-[1.4vw]"
        aria-hidden="true"
      >
        {SWATCHES.map((s) => (
          <div
            key={s.v}
            data-col
            className="relative h-full w-[13vw] sm:w-[7vw] md:w-[5vw] rounded-t-full"
            style={{ backgroundColor: `var(${s.v})`, transform: "scaleY(0)" }}
          >
            <span
              data-hex
              className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] sm:text-[10px] tracking-[0.12em] text-[#302c1a]/70"
            />
          </div>
        ))}
      </div>

      {/* Bottom indicators */}
      <div className="absolute bottom-8 left-8 sm:bottom-10 sm:left-12 hidden sm:block text-[#302c1a]/60 text-[10px] md:text-[11px] tracking-[0.25em] uppercase font-[helvetica,Arial,sans-serif]">
        <span ref={logRef}>Mixing today&rsquo;s palette</span>
      </div>
      <div className="absolute bottom-8 right-8 sm:bottom-10 sm:right-12 text-right text-[#302c1a] text-[10px] md:text-[11px] tracking-[0.25em] uppercase font-[helvetica,Arial,sans-serif]">
        <span className="opacity-60">Today&rsquo;s palette — </span>
        {/* name comes from a CSS variable so it's right before hydration */}
        <span className="pal-name font-bold" />
      </div>
    </div>
  );
}
