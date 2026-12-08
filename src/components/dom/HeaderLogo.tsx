"use client";

import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { EASE } from "@/lib/motion";
import { useUIStore } from "@/store/useUIStore";
import { useLenis } from "lenis/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Sections declare the ink the logo should switch to while behind it:
// <section data-logo-ink="#f0efeb">
const INK = "#302c1a";

interface HeaderLogoProps {
  name?: string[];
  /** Ink colour override, e.g. light ink on dark project pages */
  ink?: string;
}

/**
 * HeaderLogo — Fixed top-left branding logo replicating legacy BaseHeader.vue
 *
 * Characteristics:
 * - Position: fixed top-5 left-10 (top: 20px, left: 40px)
 * - Font: Six Caps 50px
 * - Color: #302c1a (sits directly over the light blue #55b1ff blob for maximum contrast)
 * - Micro-interaction: staggered entrance reveal, odd/even letters stagger on hover
 */
export default function HeaderLogo({
  name = ["V", "I", "S", "H", "W", "A", "S", " ", "K"],
  ink,
}: HeaderLogoProps) {
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const lenis = useLenis();

  const isPageReady = useUIStore((s) => s.isPageReady);

  // Letters wait hidden, then rise in as the page is uncovered
  useEffect(() => {
    const validLetters = lettersRef.current.filter(Boolean);
    if (validLetters.length === 0) return;
    if (!isPageReady) {
      gsap.set(validLetters, { y: 50, opacity: 0 });
      return;
    }
    const tween = gsap.to(validLetters, {
      duration: 1.0,
      delay: 0.2,
      y: 0,
      opacity: 1,
      stagger: 0.04,
      ease: EASE,
    });
    return () => {
      tween.kill();
    };
  }, [isPageReady]);

  // Switch ink while a section that asks for it ([data-logo-ink]) is behind the logo
  useEffect(() => {
    const text = textRef.current;
    const sections = [...document.querySelectorAll<HTMLElement>("[data-logo-ink]")];
    if (!text) return;

    const baseInk = ink ?? INK;
    const active = new Set<HTMLElement>();
    // A live scene can also ask for an ink ("logo-ink" event, detail: colour or null)
    let asked: string | null = null;
    const apply = () => {
      // Last active section in document order wins
      const current = sections.filter((s) => active.has(s)).pop();
      gsap.to(text, { color: current?.dataset.logoInk ?? asked ?? baseInk, duration: 0.3, ease: EASE, overwrite: "auto" });
    };
    const onAsk = (e: Event) => {
      asked = (e as CustomEvent<string | null>).detail;
      apply();
    };
    window.addEventListener("logo-ink", onAsk);

    // The logo spans roughly the top 70px of the viewport
    const triggers = sections.map((section) =>
      ScrollTrigger.create({
        trigger: section,
        start: "top 70px",
        end: "bottom 35px",
        // Created before the page's pinned sections; refresh after them
        refreshPriority: -1,
        onToggle: (self) => {
          if (self.isActive) active.add(section);
          else active.delete(section);
          apply();
        },
      })
    );

    return () => {
      window.removeEventListener("logo-ink", onAsk);
      triggers.forEach((t) => t.kill());
      gsap.killTweensOf(text);
      gsap.set(text, { color: baseInk });
    };
  }, [ink]);

  const handleMouseEnter = () => {
    lettersRef.current.forEach((el, index) => {
      if (!el) return;
      if (index % 2 === 1) {
        gsap.to(el, { y: -4, duration: 0.25, ease: EASE });
      } else {
        gsap.to(el, { y: 4, duration: 0.25, ease: EASE });
      }
    });
  };

  const handleMouseLeave = () => {
    lettersRef.current.forEach((el) => {
      if (!el) return;
      gsap.to(el, { y: 0, duration: 0.4, ease: EASE });
    });
  };

  return (
    <div
      ref={containerRef}
      className="header-logo-container fixed top-[20px] left-[20px] md:left-[40px] z-50 select-none overflow-hidden will-change-transform"
    >
      <button
        onClick={() => {
          // Native smooth scroll fights Lenis' own smoothing; let Lenis drive it
          if (lenis) lenis.scrollTo(0, { duration: 1.4 });
          else window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="group flex items-center cursor-pointer bg-transparent border-none p-0 tracking-[0.04em] leading-none"
        aria-label="Scroll to top"
      >
        <span
          ref={textRef}
          className="text-[#302c1a] text-[40px] md:text-[50px] font-normal leading-none inline-flex"
          style={{ fontFamily: "var(--font-six-caps)", ...(ink ? { color: ink } : null) }}
        >
          {name.map((char, index) => (
            <span
              key={index}
              ref={(el) => {
                lettersRef.current[index] = el;
              }}
              className="inline-block transition-transform duration-200"
              style={{ minWidth: char === " " ? "10px" : "auto" }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </span>
      </button>
    </div>
  );
}
