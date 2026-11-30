"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { EASE } from "@/lib/motion";
import { PALETTES, nextRandomPalette, paletteVars, setPaletteIndex } from "@/lib/palettes";
import { usePaletteIndex } from "@/hooks/usePaletteIndex";
import { LiquidClip } from "@/lib/liquid/LiquidClip";

/**
 * PaletteShuffle — shows this visit's colour palette and re-rolls it live.
 * The new palette pours out of the button as liquid, the colours switch while
 * the screen is covered, and the liquid drains back into the button.
 * (Reduced motion: a short crossfade of the CSS variables instead.)
 */
export default function PaletteShuffle({ className = "" }: { className?: string }) {
  const index = usePaletteIndex();
  const iconRef = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const p = PALETTES[index];
  const total = String(PALETTES.length).padStart(2, "0");

  const shuffle = () => {
    if (busy.current) return;
    busy.current = true;
    const next = nextRandomPalette(index);
    gsap.to(iconRef.current, { rotate: "+=360", duration: 0.7, ease: EASE });

    const button = buttonRef.current;
    if (!button || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.to(document.documentElement, {
        ...paletteVars(next),
        duration: 0.9,
        ease: EASE,
        onComplete: () => {
          setPaletteIndex(next);
          busy.current = false;
        },
      });
      return;
    }

    // Liquid flood from the button in the new palette's main colour
    const b = button.getBoundingClientRect();
    const cx = b.left + b.width / 2;
    const cy = b.top + b.height / 2;
    const flood = document.createElement("div");
    flood.setAttribute("aria-hidden", "true");
    Object.assign(flood.style, {
      position: "fixed",
      inset: "0",
      zIndex: "9980",
      pointerEvents: "none",
      background: PALETTES[next].primary,
    });
    document.body.appendChild(flood);
    const clip = new LiquidClip(flood, {
      shape: (p, w, h) => {
        const far = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
        const r = p * (far + 80);
        return { cx, cy, rx: r, ry: r };
      },
      amp: 22,
      surge: 36,
      seed: next,
    });
    gsap
      .timeline({
        onComplete: () => {
          clip.kill();
          flood.remove();
          busy.current = false;
        },
      })
      .to(clip, { progress: 1, duration: 0.8, ease: EASE })
      .call(() => setPaletteIndex(next))
      .to(clip, { progress: 0, duration: 0.9, ease: EASE }, "+=0.06");
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={shuffle}
      className={`group inline-flex items-center gap-3 rounded-full bg-[#302c1a] py-2 pl-2 pr-4 text-left text-white shadow-[0_14px_30px_-12px_rgba(0,0,0,0.5)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${className}`}
      aria-label={`Colour palette: ${p.name}. Shuffle to a new palette`}
    >
      <span className="flex -space-x-1.5" aria-hidden="true">
        {[p.primary, p.secondary, p.card].map((c, i) => (
          <span key={i} className="h-6 w-6 rounded-full ring-2 ring-[#302c1a]" style={{ backgroundColor: c }} />
        ))}
      </span>
      <span className="font-[helvetica,Arial,sans-serif] leading-tight">
        <span className="block text-[9px] tracking-[0.2em] text-white/60">
          PALETTE {String(index + 1).padStart(2, "0")}/{total}
        </span>
        <span className="block text-[12px] font-semibold tracking-[0.04em] uppercase">{p.name}</span>
      </span>
      <span ref={iconRef} className="ml-1 inline-block text-[18px] leading-none" aria-hidden="true">
        ↻
      </span>
    </button>
  );
}
