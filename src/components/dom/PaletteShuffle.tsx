"use client";

import React, { useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import {
  PALETTES,
  PALETTE_EVENT,
  currentPaletteIndex,
  nextRandomPalette,
  paletteVars,
  setPaletteIndex,
} from "@/lib/palettes";

const subscribe = (cb: () => void) => {
  window.addEventListener(PALETTE_EVENT, cb);
  return () => window.removeEventListener(PALETTE_EVENT, cb);
};

/**
 * PaletteShuffle — shows this visit's colour palette and re-rolls it live.
 * The new colours are tweened on the <html> CSS variables, so the bubbles,
 * card, about intro and contact section all blend into the new palette.
 */
export default function PaletteShuffle({ className = "" }: { className?: string }) {
  const index = useSyncExternalStore(subscribe, currentPaletteIndex, () => 0);
  const iconRef = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const p = PALETTES[index];
  const total = String(PALETTES.length).padStart(2, "0");

  const shuffle = () => {
    if (busy.current) return;
    busy.current = true;
    const next = nextRandomPalette(index);
    gsap.to(iconRef.current, { rotate: "+=360", duration: 0.7, ease: "power3.inOut" });
    gsap.to(document.documentElement, {
      ...paletteVars(next),
      duration: 0.9,
      ease: "power2.inOut",
      onComplete: () => {
        setPaletteIndex(next);
        busy.current = false;
      },
    });
  };

  return (
    <button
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
