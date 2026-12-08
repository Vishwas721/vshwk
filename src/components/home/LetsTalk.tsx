"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { EASE } from "@/lib/motion";

const EMAIL = "vishwasvishu2830@gmail.com";

/**
 * The sign-off: "LET'S TALK" in giant type.
 *
 * A pool of ink follows the cursor through the words and inverts them where
 * it passes (a second, ink-filled copy of the type clipped to a circle).
 * The words lean toward the cursor a little. A click floods the whole word,
 * copies the address and opens the mail app.
 */
export default function LetsTalk() {
  const rootRef = useRef<HTMLAnchorElement>(null);
  const lensRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const lens = lensRef.current;
    const word = wordRef.current;
    if (!root || !lens || !word) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    // Lens centre and radius live in CSS variables; GSAP eases them
    const s = { x: 0, y: 0, r: 0 };
    const paint = () => {
      lens.style.clipPath = `circle(${s.r.toFixed(1)}px at ${s.x.toFixed(1)}px ${s.y.toFixed(1)}px)`;
    };
    paint();
    const xTo = gsap.quickTo(s, "x", { duration: 0.45, ease: "power3.out", onUpdate: paint });
    const yTo = gsap.quickTo(s, "y", { duration: 0.45, ease: "power3.out", onUpdate: paint });
    const leanX = gsap.quickTo(word, "x", { duration: 0.8, ease: "power3.out" });
    const leanY = gsap.quickTo(word, "y", { duration: 0.8, ease: "power3.out" });

    const onEnter = (e: PointerEvent) => {
      const b = root.getBoundingClientRect();
      s.x = e.clientX - b.left;
      s.y = e.clientY - b.top;
      gsap.to(s, { r: Math.min(190, b.height * 0.55), duration: 0.7, ease: EASE, onUpdate: paint, overwrite: "auto" });
    };
    const onMove = (e: PointerEvent) => {
      const b = root.getBoundingClientRect();
      xTo(e.clientX - b.left);
      yTo(e.clientY - b.top);
      leanX(((e.clientX - b.left) / b.width - 0.5) * 36);
      leanY(((e.clientY - b.top) / b.height - 0.5) * 18);
    };
    const onLeave = () => {
      gsap.to(s, { r: 0, duration: 0.5, ease: EASE, onUpdate: paint, overwrite: "auto" });
      leanX(0);
      leanY(0);
    };
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(s);
    };
  }, []);

  const onClick = () => {
    navigator.clipboard?.writeText(EMAIL).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
    // The ink floods the whole word (the mailto link carries on as normal)
    const lens = lensRef.current;
    const root = rootRef.current;
    if (lens && root) {
      const b = root.getBoundingClientRect();
      const m = /circle\(([\d.]+)px at ([\d.]+)px ([\d.]+)px\)/.exec(lens.style.clipPath);
      const s = m ? { r: +m[1], x: +m[2], y: +m[3] } : { r: 0, x: b.width / 2, y: b.height / 2 };
      gsap.to(s, {
        r: Math.hypot(b.width, b.height),
        duration: 0.8,
        ease: EASE,
        overwrite: "auto",
        onUpdate: () => (lens.style.clipPath = `circle(${s.r}px at ${s.x}px ${s.y}px)`),
      });
    }
  };

  const type = "block whitespace-nowrap uppercase leading-[0.8] text-[clamp(5rem,14vw,15rem)]";
  return (
    <div className="relative z-20 md:text-right">
      <a
        ref={rootRef}
        href={`mailto:${EMAIL}`}
        onClick={onClick}
        data-cursor-off
        aria-label={`Let's talk: email ${EMAIL}`}
        className="relative inline-block cursor-pointer select-none overflow-hidden rounded-[0.4rem] px-1"
        style={{ fontFamily: "var(--font-six-caps)" }}
      >
        <span ref={wordRef} className="relative block will-change-transform">
          <span className={`${type} text-[var(--pal-card-ink)]`}>LET&apos;S TALK</span>
          {/* The ink lens: the same words, inverted, clipped to a circle */}
          <span
            ref={lensRef}
            aria-hidden="true"
            className={`${type} absolute inset-0 bg-[var(--pal-card-ink)] text-[var(--pal-card)]`}
            style={{ clipPath: "circle(0px at 50% 50%)" }}
          >
            LET&apos;S TALK
          </span>
        </span>
      </a>
      <div className="mt-3 flex items-center gap-3 md:justify-end font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[var(--pal-card-ink)]">
        <span className="inline-block h-2 w-2 rounded-full bg-[var(--pal-card-ink)] animate-pulse" aria-hidden="true" />
        <span aria-live="polite">{copied ? "Address copied — opening your mail" : `${EMAIL} · click to write`}</span>
      </div>
    </div>
  );
}
