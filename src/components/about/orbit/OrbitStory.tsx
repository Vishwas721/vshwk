"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { useUIStore } from "@/store/useUIStore";
import { PROJECTS, projectHref } from "@/data/projects";
import { curtainNavigate } from "@/components/layout/PageCurtain";
import { BEATS, STORY_END, orbit as story } from "./beats";

const OrbitScene = dynamic(() => import("./OrbitScene"), { ssr: false });

/**
 * The /about hero's 3D story ("One seed") plus its caption.
 * The story starts as soon as the page is uncovered; afterwards the system
 * keeps orbiting and the blocks can be pointed at and opened.
 */
export default function OrbitStory({
  className = "",
  stageClassName = "absolute inset-0",
  captionClassName = "absolute bottom-0 right-0",
}: {
  className?: string;
  stageClassName?: string;
  captionClassName?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(-1);
  const [hover, setHover] = useState(-1);
  const [active, setActive] = useState(true);
  const [done, setDone] = useState(false);
  const ready = useUIStore((s) => s.isPageReady);

  // A fresh story each visit; it starts once the page is uncovered
  useEffect(() => {
    story.t = 0;
    story.running = false;
    story.hover = -1;
  }, []);
  // (on phones the stage is below the fold: it starts when it is first seen)
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (ready && seen) story.running = true;
  }, [ready, seen]);

  // Hover / open callbacks from the canvas
  useEffect(() => {
    const s = story;
    s.onHover = (i) => {
      setHover(i);
      document.body.style.cursor = i >= 0 ? "pointer" : "";
    };
    s.onOpen = (i) => {
      const p = PROJECTS[i];
      if (p) curtainNavigate(projectHref(p.slug), wrapRef.current);
    };
    return () => {
      s.onHover = undefined;
      s.onOpen = undefined;
      document.body.style.cursor = "";
    };
  }, []);

  // Caption follows the story clock; the cursor tilts the system
  useEffect(() => {
    let last = -2;
    let fin = false;
    const tick = (_time: number, deltaMs: number) => {
      // the story clock runs here, so it keeps time even while the canvas sleeps
      const d = Math.min(deltaMs / 1000, 1 / 20);
      story.clock += d;
      if (story.running) story.t += d;
      story.mx += (story.tx - story.mx) * 0.06;
      story.my += (story.ty - story.my) * 0.06;
      const t = story.t;
      let b = -1;
      BEATS.forEach((x, i) => {
        if (t >= x.at) b = i;
      });
      if (b !== last) {
        last = b;
        setBeat(b);
      }
      const f = t >= STORY_END;
      if (f !== fin) {
        fin = f;
        setDone(f);
      }
    };
    gsap.ticker.add(tick);
    const onMove = (e: MouseEvent) => {
      story.cx = e.clientX;
      story.cy = e.clientY;
      story.tx = (e.clientX / window.innerWidth) * 2 - 1;
      story.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    // Clicking a named block opens its project (unless the click was on a link)
    const onClick = (e: MouseEvent) => {
      if (story.hover < 0 || (e.target as Element).closest("a, button")) return;
      story.onOpen?.(story.hover);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("click", onClick);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("click", onClick);
    };
  }, []);

  // Only render while on screen
  useEffect(() => {
    // (watch the stage: on desktop the wrapper itself has no size)
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setActive(e.isIntersecting);
      if (e.isIntersecting) setSeen(true);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const replay = () => {
    story.t = 0;
    story.running = true;
  };

  const hovered = hover >= 0 ? PROJECTS[hover] : null;
  const shown = beat >= 0 ? BEATS[beat] : null;

  return (
    <div ref={wrapRef} className={className}>
      <div ref={stageRef} data-orbit className={stageClassName}>
        <OrbitScene active={active} />
      </div>

      {/* ─── Caption ─── */}
      <div className={`pointer-events-none z-10 w-[min(320px,100%)] text-[#302c1a] ${captionClassName}`}>
        {/* beat dots */}
        <div className="mb-3 flex items-center gap-1.5">
          {BEATS.map((b, i) => (
            <span
              key={b.id}
              className="h-[3px] rounded-full bg-[#302c1a] transition-all duration-500"
              style={{ width: i === beat ? 26 : 8, opacity: i <= beat ? 1 : 0.2 }}
            />
          ))}
          <span className="ml-2 font-mono text-[10px] tracking-[0.2em]">
            {String(Math.max(beat + 1, 0)).padStart(2, "0")} / {String(BEATS.length).padStart(2, "0")}
          </span>
        </div>
        <div key={hovered ? `p-${hover}` : `b-${beat}`} className="orbit-cap">
          {hovered ? (
            <>
              <span className="block font-mono text-[10px] tracking-[0.2em] uppercase opacity-60">
                {hovered.index} · {hovered.category}
              </span>
              <span className="mt-1 block text-[clamp(2.4rem,3.6vw,3.4rem)] uppercase leading-[0.85]" style={{ fontFamily: "var(--font-six-caps)" }}>
                {hovered.name}
              </span>
              <span className="mt-2 block text-[12px] leading-snug opacity-75">{hovered.tagline}</span>
              <span className="mt-2 block font-mono text-[10px] tracking-[0.2em] uppercase">Click to open →</span>
            </>
          ) : shown ? (
            <>
              <span className="block font-mono text-[10px] tracking-[0.2em] uppercase opacity-60">{shown.kicker}</span>
              <span className="mt-1 block text-[clamp(2.4rem,3.6vw,3.4rem)] uppercase leading-[0.85]" style={{ fontFamily: "var(--font-six-caps)" }}>
                {shown.title}
              </span>
              <span className="mt-2 block text-[12px] leading-snug opacity-75">{shown.body}</span>
            </>
          ) : null}
        </div>
        {done && !hovered && (
          <div className="pointer-events-auto mt-3 flex items-center gap-4 font-mono text-[10px] tracking-[0.2em] uppercase">
            <span className="opacity-60 hidden md:inline">Point at a block</span>
            <button type="button" onClick={replay} className="underline underline-offset-4 hover:opacity-60">
              Replay ↻
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
