"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useUIStore } from "@/store/useUIStore";
import { FACTS, STORY_SCREENS, meet } from "./facts";

const MeetCube = dynamic(() => import("./MeetCube"), { ssr: false });

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * The /about landing: a cube that tells who I am, one fact per scroll step.
 * The page (pinned by the about page) floods with each fact's colour, a giant
 * word slides behind the cube, and the caption spells the fact out.
 */
export default function MeetStory() {
  const rootRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const [active, setActive] = useState(true);
  const ready = useUIStore((s) => s.isPageReady);
  const fact = FACTS[cur];

  // Scroll drives the story; the ticker eases toward it
  useEffect(() => {
    meet.s = 0;
    meet.target = 0;
    const n = FACTS.length;
    const st = ScrollTrigger.create({
      start: 0,
      end: () => STORY_SCREENS * window.innerHeight,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        meet.target = self.progress * (n - 1);
      },
    });
    let last = -1;
    let inkAsked: string | null = null;
    const tick = () => {
      meet.s += (meet.target - meet.s) * 0.1;
      if (Math.abs(meet.target - meet.s) < 1e-4) meet.s = meet.target;
      const base = Math.floor(meet.s);
      const c = Math.min(n - 1, Math.round(base + smooth(0.3, 0.72, meet.s - base)));
      if (c !== last) {
        last = c;
        setCur(c);
      }
      // light logo over the dark facts, while the story is the thing behind it
      const want = FACTS[c].dark && window.scrollY < (STORY_SCREENS + 0.5) * window.innerHeight ? "#f0efeb" : null;
      if (want !== inkAsked) {
        inkAsked = want;
        window.dispatchEvent(new CustomEvent("logo-ink", { detail: want }));
      }
      // the giant word slides across with the story
      if (wordRef.current) {
        const frac = meet.s - base;
        wordRef.current.style.transform = `translate3d(${(0.5 - frac) * 18}vw, 0, 0)`;
      }
    };
    gsap.ticker.add(tick);
    const onMove = (e: MouseEvent) => {
      meet.tx = (e.clientX / window.innerWidth) * 2 - 1;
      meet.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      st.kill();
      gsap.ticker.remove(tick);
      window.dispatchEvent(new CustomEvent("logo-ink", { detail: null }));
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  // The cube drops in when the page is uncovered
  useEffect(() => {
    if (!ready) {
      meet.drop = 0;
      return;
    }
    const tw = gsap.to(meet, { drop: 1, duration: 1.4, ease: "bounce.out", delay: 0.15 });
    return () => {
      tw.kill();
    };
  }, [ready]);

  // Sleep while scrolled away
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ink = fact.dark ? "#f0efeb" : "#302c1a";

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 overflow-hidden transition-colors duration-700"
      style={{ backgroundColor: fact.page, color: ink, transitionTimingFunction: "cubic-bezier(0.44,0.05,0.17,1)" }}
    >
      {/* giant word behind the cube */}
      <div
        ref={wordRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center will-change-transform"
      >
        <span
          key={fact.id}
          className="meet-word whitespace-nowrap uppercase leading-[0.8] text-[clamp(9rem,30vw,30rem)]"
          style={{ fontFamily: "var(--font-six-caps)", WebkitTextStroke: `2px ${ink}`, opacity: 0.22 }}
        >
          {fact.word}
        </span>
      </div>

      {/* the cube */}
      <div className="absolute inset-0">
        <MeetCube active={active} />
      </div>

      {/* caption */}
      <div className="absolute left-6 sm:left-10 lg:left-[56px] bottom-10 md:bottom-14 z-10 w-[min(440px,calc(100%-48px))]">
        <div className="mb-4 flex items-center gap-1.5" aria-hidden="true">
          {FACTS.map((f, i) => (
            <span
              key={f.id}
              className="h-[3px] rounded-full transition-all duration-500"
              style={{ width: i === cur ? 34 : 10, backgroundColor: ink, opacity: i <= cur ? 1 : 0.25 }}
            />
          ))}
        </div>
        <div key={fact.id} className="meet-cap">
          <span className="block font-mono text-[11px] tracking-[0.22em] uppercase opacity-70">
            {String(cur + 1).padStart(2, "0")} / {String(FACTS.length).padStart(2, "0")} · {fact.label}
          </span>
          <span
            className="mt-1 block uppercase leading-[0.85] text-[clamp(2.4rem,4vw,3.8rem)]"
            style={{ fontFamily: "var(--font-six-caps)" }}
          >
            {fact.value}
          </span>
          <p className="mt-2 max-w-[380px] text-[13px] md:text-[14px] leading-snug opacity-80">{fact.detail}</p>
        </div>
      </div>

      {/* scroll cue, only on the first fact */}
      <div
        className="absolute right-6 top-[132px] md:top-auto md:right-[160px] md:bottom-14 z-10 flex items-center gap-3 font-mono text-[11px] tracking-[0.22em] uppercase transition-opacity duration-500"
        style={{ opacity: cur === 0 ? 0.8 : 0 }}
        aria-hidden="true"
      >
        <span>Scroll to meet me</span>
        <span className="meet-cue inline-block">↓</span>
      </div>
    </div>
  );
}

