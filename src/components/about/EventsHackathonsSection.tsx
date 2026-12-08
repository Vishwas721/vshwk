"use client";

import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { EASE } from "@/lib/motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger client-side
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface EventItem {
  id: string;
  title: string;
  subtitle: string;
  details: string;
  href: string;
  code: string;
  category: string;
}

const EVENTS_DATA: EventItem[] = [
  {
    id: "event-1",
    title: "CODE CUBICLE 5.0 FINALIST",
    subtitle: "MICROSOFT BANGALORE",
    details: "MICROSOFT BANGALORE",
    href: "https://github.com/Vishwas721/Certificates/blob/main/IMG_20251017_193634.jpg",
    code: "01",
    category: "FINALIST SHOWCASE",
  },
  {
    id: "event-2",
    title: "THE GREAT BENGALURU HACKATHON",
    subtitle: "ZYSK & HACKCULTURE",
    details: "ZYSK & HACKCULTURE",
    href: "https://github.com/Vishwas721/Certificates/blob/main/Vishwas%20%20K.pdf",
    code: "02",
    category: "CITY HACKATHON",
  },
  {
    id: "event-3",
    title: "GEN AI EXCHANGE HACKATHON",
    subtitle: "GOOGLE CLOUD",
    details: "GOOGLE CLOUD",
    href: "https://github.com/Vishwas721/Certificates/blob/main/Hack2skill-Certificate%20(2).png",
    code: "03",
    category: "GLOBAL CLOUD SPRINT",
  },
  {
    id: "event-4",
    title: "HACC-IT 2.0",
    subtitle: "TEAM XCAPE MATRIX",
    details: "TEAM XCAPE MATRIX",
    href: "https://github.com/Vishwas721/Certificates/blob/main/IMG_20251017_193643_1.jpg",
    code: "04",
    category: "TEAM CODEATHON",
  },
  {
    id: "event-5",
    title: "ADOBE INDIA HACKATHON",
    subtitle: "TEAM ERROR 404",
    details: "TEAM ERROR 404",
    href: "https://github.com/Vishwas721/Certificates/blob/main/799b4739-fb88-4744-ba4e-e6088c3d2f0e_copy.pdf",
    code: "05",
    category: "NATIONAL HACKATHON",
  },
  {
    id: "event-6",
    title: "AI RENA 2.0 HACKATHON",
    subtitle: "REVA UNIVERSITY",
    details: "REVA UNIVERSITY",
    href: "https://github.com/Vishwas721/Certificates/blob/main/Vishwas%20k%20(1).pdf",
    code: "06",
    category: "CAMPUS INNOVATION",
  },
];

export type EventsHackathonsSectionProps = React.HTMLAttributes<HTMLElement>;

/**
 * EventsHackathonsSection
 *
 * Horizontal scrolling marquee driven by vertical scroll.
 *
 * Features:
 * - Rich Hermès Orange background (#F37021), completely bubble-free.
 * - Pinned full-screen viewport (min-h-screen) with horizontal GSAP scroll translation.
 * - Massive ultra-condensed typography (Six Caps) in solid jet black (#0a0a0a).
 * - Monolithic Ticket Hover Effect:
 *   - Brutalist cursor pass (rounded-none, bg-[#0a0a0a], text-[#F37021], p-6, w-72).
 *   - Zero-lag GSAP quickSetter mouse tracking.
 *   - Marquee dimming (opacity: 0.3) on hover while Ticket smoothly pops to scale: 1, opacity: 1.
 */
const EventsHackathonsSection = forwardRef<HTMLElement, EventsHackathonsSectionProps>(
  (props, forwardedRef) => {
    const sectionRef = useRef<HTMLElement>(null);
    const marqueeTrackRef = useRef<HTMLDivElement>(null);
    const ticketRef = useRef<HTMLDivElement>(null);

    // Fast quickSetters for cursor coordinates
    const xSet = useRef<((value: number) => void) | null>(null);
    const ySet = useRef<((value: number) => void) | null>(null);

    const [activeTicket, setActiveTicket] = useState<EventItem | null>(null);
    const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
    // The stop nearest the middle of the screen: solid type, stamped, lit on the route
    const [current, setCurrent] = useState(0);
    const stampRef = useRef<HTMLDivElement>(null);
    const firstStamp = useRef(true);

    // Forward ref to parent
    useImperativeHandle(forwardedRef, () => sectionRef.current as HTMLElement);

    // ─── Step 4: Setup GSAP quickSetter for Zero-Lag Mouse Snapping ───
    useEffect(() => {
      if (!ticketRef.current) return;
      xSet.current = gsap.quickSetter(ticketRef.current, "x", "px") as (value: number) => void;
      ySet.current = gsap.quickSetter(ticketRef.current, "y", "px") as (value: number) => void;

      // Initial state: hidden and scaled down
      gsap.set(ticketRef.current, {
        opacity: 0,
        scale: 0.8,
        transformOrigin: "top left",
      });
    }, []);

    // ─── Stamp: thumps down each time the current stop changes ───
    useEffect(() => {
      const el = stampRef.current;
      if (!el) return;
      if (firstStamp.current) {
        firstStamp.current = false;
        gsap.set(el, { rotate: -12 });
        return;
      }
      gsap.fromTo(
        el,
        { scale: 1.45, rotate: -12 + (current % 2 ? 14 : -14), opacity: 0.2 },
        { scale: 1, rotate: -12 + (current % 2 ? 6 : -6), opacity: 1, duration: 0.45, ease: "back.out(2.4)" }
      );
    }, [current]);

    // ─── Step 2: Scroll-Driven Horizontal Translation via ScrollTrigger ───
    useGSAP(
      () => {
        const section = sectionRef.current;
        const track = marqueeTrackRef.current;
        if (!section || !track) return;

        const getScrollAmount = () => {
          const trackWidth = track.scrollWidth;
          const viewportWidth = window.innerWidth;
          return Math.max(0, trackWidth - viewportWidth + 160); // 160px end padding
        };

        const titles = Array.from(track.querySelectorAll<HTMLElement>(".ev-title"));
        let last = -1;
        const spot = () => {
          const mid = window.innerWidth / 2;
          let best = 0;
          let bestD = Infinity;
          titles.forEach((t, i) => {
            const r = t.getBoundingClientRect();
            const d = Math.abs(r.left + r.width / 2 - mid);
            if (d < bestD) {
              bestD = d;
              best = i;
            }
          });
          if (best !== last) {
            last = best;
            setCurrent(best);
          }
        };
        spot();

        const horizontalTween = gsap.to(track, {
          x: () => -getScrollAmount(),
          ease: "none",
          onUpdate: spot,
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${getScrollAmount()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        return () => {
          horizontalTween.scrollTrigger?.kill();
        };
      },
      { scope: sectionRef }
    );

    // Mousemove handler to keep Monolithic Ticket snapped directly to cursor
    const handleMouseMove = (e: React.MouseEvent) => {
      if (!xSet.current || !ySet.current) return;

      // Keep ticket in-bounds near screen edges
      const ticketWidth = 290;
      const ticketHeight = 220;
      const offsetX = e.clientX + ticketWidth > window.innerWidth ? -ticketWidth - 15 : 20;
      const offsetY = e.clientY + ticketHeight > window.innerHeight ? -ticketHeight - 15 : 20;

      xSet.current(e.clientX + offsetX);
      ySet.current(e.clientY + offsetY);
    };

    // ─── Hover In / Out Handlers ───
    const handleEventEnter = (event: EventItem) => {
      // Hover-only effect: on touch screens a tap fires mouseenter with no
      // mouseleave, which left the fixed black ticket stuck over the page
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      setActiveTicket(event);
      setHoveredEventId(event.id);

      if (ticketRef.current) {
        gsap.killTweensOf(ticketRef.current);
        gsap.to(ticketRef.current, {
          opacity: 1,
          scale: 1,
          duration: 0.2,
          ease: EASE,
        });
      }
    };

    const handleEventLeave = () => {
      setHoveredEventId(null);

      if (ticketRef.current) {
        gsap.killTweensOf(ticketRef.current);
        gsap.to(ticketRef.current, {
          opacity: 0,
          scale: 0.8,
          duration: 0.16,
          ease: EASE,
          onComplete: () => {
            setActiveTicket(null);
          },
        });
      } else {
        setActiveTicket(null);
      }
    };

    return (
      <section
        ref={sectionRef}
        id="events-hackathons"
        {...props}
        className={`relative w-full h-screen min-h-screen overflow-hidden bg-[#F37021] text-[#0a0a0a] flex flex-col justify-between pt-24 pb-12 sm:pb-16 md:pt-16 select-none ${props.className || ""
          }`}
        onMouseMove={handleMouseMove}
      >
        {/* Anchor for #events navigation */}
        <div id="events" className="absolute top-0 pointer-events-none" aria-hidden="true" />

        {/* ─── Top Category Header & Indicator ─── */}
        <div className="relative z-10 w-full pl-6 sm:pl-12 pr-6 sm:pr-12 md:pr-[160px] flex justify-between items-center text-[#0a0a0a]">
          <div className="flex items-center gap-2">
            <span className="text-[28px] sm:text-[32px] leading-none font-bold indent-[-2px]">
              ・
            </span>
            <span className="text-[11px] sm:text-[13px] font-mono tracking-[0.25em] uppercase font-bold">
              EVENTS & HACKATHONS
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-[10px] font-mono tracking-[0.2em] uppercase opacity-75">
            <span>SCROLL HORIZONTAL</span>
            <span>→</span>
          </div>
        </div>

        {/* ─── Step 1 & 2: Massive Horizontal Scroll Marquee Track ─── */}
        <div data-kinetic="x" className="relative z-10 w-full overflow-visible my-auto">
          <div
            ref={marqueeTrackRef}
            className={`flex items-center whitespace-nowrap will-change-transform transition-opacity duration-300 ${hoveredEventId ? "opacity-30" : "opacity-100"
              }`}
          >
            {/* Initial leading spacer */}
            <div className="w-[8vw] shrink-0" aria-hidden="true" />

            {EVENTS_DATA.map((event) => {
              const isCurrentHovered = hoveredEventId === event.id;
              return (
                <div key={event.id} className="flex items-center shrink-0">
                  {/* Event Title Link / Trigger */}
                  <a
                    href={event.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-on={EVENTS_DATA[current]?.id === event.id || undefined}
                    className={`ev-title inline-block cursor-pointer px-4 sm:px-8 py-2 uppercase leading-[0.82] tracking-tight transition-opacity duration-300 hover:opacity-70 ${isCurrentHovered
                      ? "!opacity-100 text-black"
                      : "text-[#0a0a0a]"
                      }`}
                    style={{
                      fontFamily: "var(--font-six-caps)",
                      fontSize: "clamp(6.5rem, 16vw, 17.5rem)",
                    }}
                    data-details={event.details}
                    onMouseEnter={() => handleEventEnter(event)}
                    onMouseLeave={handleEventLeave}
                  >
                    {event.title}
                  </a>

                  {/* Bullet Point Separator */}
                  <span
                    className="inline-block px-4 sm:px-10 text-[#0a0a0a]/60 select-none"
                    style={{
                      fontFamily: "var(--font-six-caps)",
                      fontSize: "clamp(4rem, 10vw, 11rem)",
                    }}
                    aria-hidden="true"
                  >
                    •
                  </span>
                </div>
              );
            })}

            {/* Trailing spacer */}
            <div className="w-[12vw] shrink-0" aria-hidden="true" />
          </div>
        </div>

        {/* ─── The route: six stops, the current one lit ─── */}
        <div className="relative z-10 w-full pl-6 sm:pl-12 pr-6 sm:pr-12 md:pr-[160px]">
          <div className="relative flex items-center justify-between">
            <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#0a0a0a]/20" aria-hidden="true" />
            <div
              className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#0a0a0a] origin-left transition-transform duration-700"
              style={{ width: "100%", transform: `scaleX(${current / (EVENTS_DATA.length - 1)})`, transitionTimingFunction: "cubic-bezier(0.44,0.05,0.17,1)" }}
              aria-hidden="true"
            />
            {EVENTS_DATA.map((ev, i) => (
              <span key={ev.id} className="relative flex flex-col items-center">
                <span
                  className="block h-3 w-3 rounded-full border-2 border-[#0a0a0a] transition-all duration-500"
                  style={{
                    backgroundColor: i <= current ? "#0a0a0a" : "#F37021",
                    transform: i === current ? "scale(1.7)" : "scale(1)",
                  }}
                />
                <span
                  className="absolute top-5 whitespace-nowrap font-mono text-[9px] sm:text-[10px] tracking-[0.2em] transition-opacity duration-300"
                  style={{ opacity: i === current ? 1 : 0.45 }}
                >
                  {ev.code}
                </span>
              </span>
            ))}
          </div>
          <div className="mt-9 flex justify-between items-center gap-4 text-[10px] sm:text-[11px] font-mono tracking-[0.2em] uppercase opacity-75">
            <span>{`STOP ${EVENTS_DATA[current].code} / ${String(EVENTS_DATA.length).padStart(2, "0")}`}</span>
            <span className="text-right">{EVENTS_DATA[current].subtitle}</span>
          </div>
        </div>

        {/* ─── The stamp: re-stamped for every stop ─── */}
        <div
          ref={stampRef}
          className="pointer-events-none absolute right-6 sm:right-12 md:right-[180px] top-[18%] sm:top-[16%] z-20 flex h-[120px] w-[120px] sm:h-[150px] sm:w-[150px] flex-col items-center justify-center rounded-full border-[3px] border-dashed border-[#0a0a0a] text-center text-[#0a0a0a] mix-blend-multiply"
          aria-hidden="true"
        >
          <span className="font-mono text-[9px] tracking-[0.25em]">STOP</span>
          <span className="text-[56px] sm:text-[72px] leading-[0.8]" style={{ fontFamily: "var(--font-six-caps)" }}>
            {EVENTS_DATA[current].code}
          </span>
          <span className="mt-1 max-w-[100px] font-mono text-[8px] sm:text-[9px] leading-tight tracking-[0.15em] uppercase">
            {EVENTS_DATA[current].category}
          </span>
        </div>

        {/* ─── Step 4: The Monolithic Ticket Cursor Element ─── */}
        <div
          ref={ticketRef}
          className="pointer-events-none fixed top-0 left-0 z-50 rounded-none bg-[#0a0a0a] text-[#F37021] p-6 w-72 shadow-[0_30px_70px_rgba(0,0,0,0.5)] border border-[#F37021]/30 will-change-transform select-none"
          style={{ transform: "translate(0px, 0px)" }}
        >
          {activeTicket && (
            <div className="flex flex-col">
              {/* Ticket Top Meta */}
              <div className="flex items-center justify-between text-[10px] font-mono tracking-[0.2em] uppercase opacity-70">
                <span>ADMIT ONE // PASS</span>
                <span>{`NO. ${activeTicket.code}`}</span>
              </div>

              {/* Perforated Divider */}
              <div className="border-t border-dashed border-[#F37021]/30 my-3" />

              {/* Category Tag */}
              <span className="text-[9px] font-mono tracking-[0.25em] uppercase opacity-60">
                {activeTicket.category}
              </span>

              {/* Event Name */}
              <h4 className="mt-1 text-[15px] font-bold font-[helvetica,Arial,sans-serif] uppercase tracking-tight leading-snug text-[#F37021]">
                {activeTicket.title}
              </h4>

              {/* Event Details */}
              <p className="mt-3 text-[11px] font-mono tracking-wider text-[#F37021]/85 uppercase leading-relaxed">
                {activeTicket.details}
              </p>

              {/* Bottom Perforated Stamping */}
              <div className="border-t border-dashed border-[#F37021]/30 mt-4 pt-3 flex justify-between items-center text-[9px] font-mono tracking-[0.2em] uppercase opacity-60">
                <span>STATUS: VERIFIED</span>
                <span>2025 - 2026</span>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }
);

EventsHackathonsSection.displayName = "EventsHackathonsSection";

export default EventsHackathonsSection;
