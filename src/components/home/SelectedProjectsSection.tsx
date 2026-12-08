"use client";

import React, { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useLenis } from "lenis/react";
import { projectHref } from "@/data/projects";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { EASE_BEZIER } from "@/lib/motion";
import { LiquidClip } from "@/lib/liquid/LiquidClip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import KineticText from "@/components/dom/KineticText";
import CaseFile from "./selected/CaseFile";
import { CHAPTERS, FLOODS, STOPS, chapterT, locate, smooth, type StoryState } from "./selected/story";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export type SelectedProjectsSectionProps = React.HTMLAttributes<HTMLElement>;

const TurntableScene = dynamic(() => import("./selected/TurntableScene"), { ssr: false });

const PIN_LENGTH = 10; // screens of scroll the story takes
const NAMES_X = 18; // how far (vw) the giant names drift across a chapter

// Liquid floods grow from where the front machine stands
const floodFrom = (p: number, w: number, h: number) => {
  const mobile = w < 768;
  const cx = w * (mobile ? 0.5 : 0.72);
  const cy = h * (mobile ? 0.3 : 0.55);
  const far = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
  const r = p * (far + 120);
  return { cx, cy, rx: r, ry: r };
};

const OUTRO_BG = "#f0efeb";
const OUTRO_INK = "#2d2a26";

function Mask({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: "105%", rotate: 2 }}
        animate={{ y: "0%", rotate: 0, transition: { duration: 0.8, delay, ease: EASE_BEZIER } }}
        exit={{ y: "-60%", opacity: 0, transition: { duration: 0.25, ease: [0.7, 0, 0.84, 0] } }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * SelectedProjectsSection — "the table turns".
 *
 * A pinned, scroll-scrubbed 3D story. Three machines (one per project) sit
 * on a turntable; each chapter plays problem → machine → proof, the table
 * turns between chapters while the page floods with the next project's
 * colour, and the scroll settles beat by beat. The words live in the DOM
 * (readable, selectable, accessible); the 3D only illustrates them.
 */
const SelectedProjectsSection = forwardRef<HTMLElement, SelectedProjectsSectionProps>((props, forwardedRef) => {
  const containerRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const floodRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nameRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  // Mutated every frame by the ticker and read by the 3D scene; never rendered
  const [story] = useState<StoryState>(() => ({ p: 0, target: 0, mouseX: 0, mouseY: 0, mobile: false }));
  const [where, setWhere] = useState({ chapter: -1, beat: 0 });
  const [active, setActive] = useState(false);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const closeDrawer = useCallback(() => setOpenSlug(null), []);

  useImperativeHandle(forwardedRef, () => containerRef.current as HTMLElement);

  // Only render the 3D while the section is anywhere near the screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "50% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const pin = pinRef.current;
      if (!pin) return;
      const clips = floodRefs.current.map((el, i) =>
        el ? new LiquidClip(el, { shape: floodFrom, amp: 55, surge: 90, seed: 0.9 + i * 1.7 }) : null
      );

      const st = ScrollTrigger.create({
        trigger: pin,
        start: "top top",
        end: `+=${PIN_LENGTH * 100}%`,
        pin: true,
        pinSpacing: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          story.target = self.progress;
        },
      });

      let mx = 0;
      let my = 0;
      const onPointer = (e: PointerEvent) => {
        mx = (e.clientX / window.innerWidth) * 2 - 1;
        my = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      let last = "";
      const tick = () => {
        // a touch of extra easing on top of Lenis, so the 3D glides
        story.p += (story.target - story.p) * 0.16;
        if (Math.abs(story.target - story.p) < 1e-5) story.p = story.target;
        story.mouseX += (mx - story.mouseX) * 0.05;
        story.mouseY += (my - story.mouseY) * 0.05;
        const p = story.p;
        FLOODS.forEach(([a, b], i) => {
          const c = clips[i];
          if (c) {
            const v = smooth(a, b, p);
            if (Math.abs(c.progress - v) > 1e-4) c.progress = v;
          }
        });
        nameRefs.current.forEach((el, k) => {
          if (el) el.style.transform = `translate3d(${(1.5 - chapterT(p, k)) * NAMES_X}vw,0,0)`;
        });
        const at = locate(p);
        if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, at.within)).toFixed(3)})`;
        const key = `${at.chapter}:${at.beat}`;
        if (key !== last) {
          last = key;
          setWhere({ chapter: at.chapter, beat: at.beat });
        }
      };
      gsap.ticker.add(tick);

      // ─── Settling: once the scroll rests, glide to the next beat in the
      // direction of travel (through Lenis, so trackpads never fight it) ───
      let dir = 1;
      let lastY = window.scrollY;
      let idle = 0;
      const settle = () => {
        const l = lenisRef.current;
        if (!l || l.isStopped || document.documentElement.dataset.curtain) return;
        const y = window.scrollY;
        const stops = STOPS.map((s) => st.start + s * (st.end - st.start));
        if (y <= stops[0] + 1 || y >= stops[stops.length - 1] - 1) return;
        let i = 0;
        while (i < stops.length - 2 && y > stops[i + 1]) i++;
        const a = stops[i];
        const b = stops[i + 1];
        const f = (y - a) / (b - a);
        const target = dir > 0 ? (f > 0.1 ? b : a) : f < 0.9 ? a : b;
        if (Math.abs(target - y) < 2) return;
        l.scrollTo(target, {
          duration: 0.6 + 0.5 * Math.min(1, Math.abs(target - y) / (b - a)),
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

      return () => {
        gsap.ticker.remove(tick);
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("scroll", onScroll);
        clearTimeout(idle);
        clips.forEach((c) => c?.kill());
        st.kill();
      };
    },
    { scope: containerRef }
  );

  const ch = where.chapter >= 0 && where.chapter < 3 ? CHAPTERS[where.chapter] : null;
  const ink = ch ? ch.ink : where.chapter === 3 ? OUTRO_INK : "var(--pal-ink)";
  const beat = ch ? ch.beats[where.beat] : null;

  return (
    <section ref={containerRef} {...props} aria-label="Selected projects" className={`relative w-full select-none ${props.className || ""}`}>
      {/* #projects lands on the first chapter's opening beat */}
      <div id="projects" className="absolute top-[118vh] left-0 w-full h-px pointer-events-none invisible" aria-hidden="true" />

      <div ref={pinRef} className="relative h-screen w-full overflow-hidden bg-[var(--pal-primary)]" style={{ color: ink }}>
        {/* ─── Colour floods: one layer per chapter, each with its giant name ─── */}
        {[...CHAPTERS.map((c) => c.bg), OUTRO_BG].map((bg, i) => (
          <div
            key={i}
            ref={(el) => {
              floodRefs.current[i] = el;
            }}
            className="absolute inset-0 overflow-hidden"
            style={{ backgroundColor: bg, clipPath: "circle(0px at 50% 50%)" }}
            aria-hidden="true"
          >
            {i < 3 && (
              <span
                ref={(el) => {
                  nameRefs.current[i] = el;
                }}
                className="absolute top-[9vh] right-[-0.04em] whitespace-nowrap uppercase leading-[0.8] text-[clamp(9rem,30vw,32rem)] will-change-transform"
                style={{ fontFamily: "var(--font-six-caps)", color: CHAPTERS[i].ink, opacity: CHAPTERS[i].bg === "#0A0716" ? 0.09 : 0.14 }}
              >
                {CHAPTERS[i].name}
              </span>
            )}
          </div>
        ))}

        {/* ─── The turntable ─── */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          <TurntableScene story={story} active={active} />
        </div>

        {/* ─── Words ─── */}
        <div className="absolute inset-0 z-20 pointer-events-none px-6 sm:px-10 md:pl-[48px] md:pr-[120px] transition-colors duration-500">
          {/* Phones: the words sit over the table, so they get a scrim of the chapter's colour */}
          <div
            className="md:hidden absolute inset-x-0 bottom-0 h-[62%] transition-opacity duration-500"
            style={{ opacity: ch ? 1 : 0, background: ch ? `linear-gradient(to top, ${ch.bg} 58%, ${ch.bg}00)` : undefined }}
            aria-hidden="true"
          />

          {/* Intro */}
          <AnimatePresence>
            {where.chapter === -1 && (
              <motion.div key="intro" className="absolute left-6 sm:left-10 md:left-[48px] top-[13vh] md:top-[16vh]" exit={{ opacity: 0, transition: { duration: 0.3 } }}>
                <Mask className="font-[helvetica,Arial,sans-serif] text-[11px] md:text-[13px] font-bold uppercase tracking-[0.25em]">
                  <span className="text-[22px] leading-none align-middle mr-2">・</span>Selected work · 01 — 03
                </Mask>
                <h2 data-kinetic className="mt-3 uppercase leading-[0.8]" style={{ fontFamily: "var(--font-six-caps)" }}>
                  <Mask delay={0.05} className="text-[clamp(5rem,19vw,17rem)]">
                    <KineticText text="Selected" />
                  </Mask>
                  <Mask delay={0.12} className="text-[clamp(5rem,19vw,17rem)] md:pl-[10vw]">
                    <KineticText text="Work" />
                  </Mask>
                </h2>
                <Mask delay={0.2} className="mt-4 max-w-[34ch] font-[helvetica,Arial,sans-serif] text-[14px] md:text-[16px] leading-snug">
                  Three problems, three machines built to solve them. Keep scrolling — the table turns.
                </Mask>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chapter header */}
          <AnimatePresence mode="wait">
            {ch && (
              <motion.div
                key={ch.slug}
                className="absolute top-[92px] md:top-[34px] left-6 sm:left-10 md:left-[150px] right-6 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em]"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_BEZIER } }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                <span className="font-bold">Chapter {String(where.chapter + 1).padStart(2, "0")} / 03</span>
                <span className="opacity-70">{ch.name}</span>
                <span className="opacity-70 hidden sm:inline">{ch.kicker}</span>
                <span className="opacity-70">{ch.when}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* The beat */}
          <AnimatePresence>
            {ch && beat && (
              <motion.div
                key={`${ch.slug}-${where.beat}`}
                className="absolute left-6 sm:left-10 md:left-[48px] right-6 md:right-auto md:w-[min(40vw,560px)] bottom-[150px] md:bottom-auto md:top-1/2 md:-translate-y-1/2"
                exit={{ opacity: 0, transition: { duration: 0.3 } }}
              >
                <Mask className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.3em]">
                  <span className="inline-flex items-center gap-2 rounded-full border border-current px-3 py-1">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: ch.accent }} />
                    {String(where.beat + 1).padStart(2, "0")} — {beat.label}
                  </span>
                </Mask>
                <h3 className="mt-4 uppercase leading-[0.9] text-[clamp(2.9rem,11vw,4rem)] md:text-[clamp(3.4rem,5.6vw,6.6rem)]" style={{ fontFamily: "var(--font-six-caps)" }}>
                  {beat.title.split(" ").reduce<string[][]>((lines, w) => {
                    const lastLine = lines[lines.length - 1];
                    if (!lastLine || lastLine.join(" ").length + w.length > 18) lines.push([w]);
                    else lastLine.push(w);
                    return lines;
                  }, []).map((line, i) => (
                    <Mask key={i} delay={0.06 + i * 0.07}>
                      {line.join(" ")}
                    </Mask>
                  ))}
                </h3>
                <Mask delay={0.25} className="mt-4 max-w-[44ch] font-[helvetica,Arial,sans-serif] text-[13px] md:text-[15px] leading-[1.55] opacity-90">
                  {beat.body}
                </Mask>
                {beat.stat && (
                  <div className="mt-5 flex items-end gap-4">
                    <Mask delay={0.32} className="text-[clamp(4.5rem,9vw,9rem)] leading-[0.8]">
                      <span style={{ fontFamily: "var(--font-six-caps)", color: ch.accent }}>{beat.stat.value}</span>
                    </Mask>
                    <Mask delay={0.38} className="pb-2 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] max-w-[16ch]">
                      {beat.stat.label}
                    </Mask>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <AnimatePresence>
            {ch && (
              <motion.div
                key={`act-${ch.slug}`}
                className="absolute left-6 sm:left-10 md:left-[48px] bottom-[84px] md:bottom-[40px] flex flex-wrap gap-2 pointer-events-auto"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.2, ease: EASE_BEZIER } }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                <button
                  type="button"
                  onClick={() => setOpenSlug(ch.slug)}
                  className="rounded-full border border-current px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] cursor-pointer transition-opacity hover:opacity-70"
                >
                  Case file +
                </button>
                <Link
                  href={projectHref(ch.slug)}
                  data-morph
                  data-morph-color={ch.ink}
                  className="rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-transform hover:-translate-y-0.5"
                  style={{ backgroundColor: ch.ink, color: ch.bg }}
                >
                  Read the case study →
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Progress rail: three chapters × three beats */}
          <AnimatePresence>
            {ch && (
              <motion.ol
                key="rail"
                className="absolute right-6 sm:right-10 md:right-[120px] bottom-[40px] max-[767px]:bottom-[44px] max-[767px]:left-6 flex gap-4 md:gap-6 font-mono text-[10px] uppercase tracking-[0.2em]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.4 } }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                {CHAPTERS.map((c, k) => (
                  <li key={c.slug} className={`flex flex-col gap-1.5 transition-opacity duration-300 ${k === where.chapter ? "opacity-100" : "opacity-40"}`}>
                    <span>
                      {String(k + 1).padStart(2, "0")} {c.name}
                    </span>
                    <span className="flex gap-1">
                      {[0, 1, 2].map((b) => {
                        const done = k < where.chapter || (k === where.chapter && b < where.beat);
                        const now = k === where.chapter && b === where.beat;
                        return (
                          <span key={b} className="relative h-[3px] w-6 md:w-9 overflow-hidden rounded-full bg-current/25">
                            {(done || now) && (
                              <span
                                ref={now ? barRef : undefined}
                                className="absolute inset-0 origin-left rounded-full bg-current"
                                style={{ transform: done ? "scaleX(1)" : undefined }}
                              />
                            )}
                          </span>
                        );
                      })}
                    </span>
                  </li>
                ))}
              </motion.ol>
            )}
          </AnimatePresence>

          {/* Outro */}
          <AnimatePresence>
            {where.chapter === 3 && (
              <motion.div key="outro" className="absolute left-6 sm:left-10 md:left-[48px] top-[14vh]" exit={{ opacity: 0, transition: { duration: 0.3 } }}>
                <h3 className="uppercase leading-[0.82] text-[clamp(4rem,12vw,12rem)]" style={{ fontFamily: "var(--font-six-caps)" }}>
                  <Mask>Three down.</Mask>
                  <Mask delay={0.08}>Nine to play with.</Mask>
                </h3>
                <Mask delay={0.18} className="mt-4 max-w-[34ch] font-[helvetica,Arial,sans-serif] text-[14px] md:text-[16px] leading-snug">
                  The rest of the experiments are loose on the table below — drag them around ↓
                </Mask>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <CaseFile slug={openSlug} onClose={closeDrawer} />
    </section>
  );
});

SelectedProjectsSection.displayName = "SelectedProjectsSection";

export default SelectedProjectsSection;
