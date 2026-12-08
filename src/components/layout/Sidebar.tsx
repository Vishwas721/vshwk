"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LiquidClip } from "@/lib/liquid/LiquidClip";
import Link from "next/link";
import { PROJECTS, projectHref } from "@/data/projects";
import ProjectMotif from "@/components/projects/ProjectMotif";
import gsap from "gsap";
import { EASE } from "@/lib/motion";
import { useGSAP } from "@gsap/react";
import { useUIStore } from "@/store/useUIStore";


export interface CommandRoute {
  id: string;
  index: string;
  label: string;
  href: string;
  /** One line shown on hover: what's behind the link */
  hint: string;
}

export const COMMAND_ROUTES: CommandRoute[] = [
  { id: "about", index: "01", label: "About", href: "/about", hint: "Who's behind all this" },
  { id: "certificates", index: "02", label: "Certificates", href: "/about#certificates", hint: "Proof of the learning, on paper" },
  { id: "events", index: "03", label: "Events", href: "/about#events", hint: "Hackathons and rooms I've been in" },
  { id: "skills", index: "04", label: "Skills", href: "/about#skills", hint: "The toolbox, rated honestly" },
  { id: "projects", index: "05", label: "Projects", href: "/#projects", hint: "The three machines on the table" },
];

/** India Standard Time, ticking while the menu is open */
function IstClock({ on }: { on: boolean }) {
  const [now, setNow] = useState("");
  useEffect(() => {
    if (!on) return;
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [on]);
  return <span suppressHydrationWarning>{now || "--:--:--"}</span>;
}

/** The panel pours in from the right edge: a huge circle whose rim is liquid */
const pourIn = (p: number, w: number, h: number) => {
  const cx = w + h * 0.9;
  const cy = h / 2;
  const r = p * (Math.hypot(cx, cy) + 80);
  return { cx, cy, rx: r, ry: r };
};

/** Hover flood: the row fills with colour from where the cursor came in */
const floodFrom = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--fx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--fy", `${e.clientY - r.top}px`);
};

/**
 * Sidebar — 1:1 Architectural & UX Replica of Hisami Kurita's BaseHambergerMenu.vue
 *
 * Core Enhancements:
 * 1. Lenis Scroll Isolation:
 *    - data-lenis-prevent="true" and data-lenis-prevent-wheel="true" on <aside> and scroll container
 *    - overscroll-contain and onWheel propagation stop so parent website scroll is never triggered
 * 2. Overflow & Text Wrapping:
 *    - overflow-y-auto + overflow-x-hidden strictly enforced
 *    - break-words + w-full on all text nodes for fluid, dynamic wrapping without clipping or horizontal overflow
 *    - Hidden native scrollbar UX ([&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none])
 * 3. Grey Gutter Elimination:
 *    - 100% transparent click-away backdrop
 *    - Panel layers strictly bound to 510px width with rounded-l-[2rem]
 * 4. Close Button:
 *    - Perfect circle (rounded-full aspect-square w-[86px] h-[86px])
 *    - Positioned to intersect the left boundary of the 510px sidebar panel
 *    - Signature morphing into a centered 45°/ -45° close 'X'
 * 5. Exact Legacy Typography:
 *    - Six Caps 120px for "HISAMIKURITA" and "ABOUT"
 *    - Six Caps 56px for work titles
 *    - Helvetica 10px (leading: 1.3, tracking: 0.02em) for descriptions
 */
export default function Sidebar() {
  const { isSidebarOpen, toggleSidebar, closeSidebar } = useUIStore();

  const rootRef = useRef<HTMLDivElement>(null);
  const contentsRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const btnHoverRef = useRef<HTMLSpanElement>(null);
  const openareaRef = useRef<HTMLSpanElement>(null);
  const line01Ref = useRef<HTMLSpanElement>(null);
  const line02Ref = useRef<HTMLSpanElement>(null);
  const isFirstRender = useRef(true);
  const pourRef = useRef<LiquidClip | null>(null);
  const pathname = usePathname();

  // The inner panel's liquid reveal
  useEffect(() => {
    const el = contentsRef.current;
    if (!el) return;
    const clip = new LiquidClip(el, { shape: pourIn, amp: 40, surge: 120, seed: 4.2 });
    pourRef.current = clip;
    return () => clip.kill();
  }, []);
  useEffect(() => {
    const clip = pourRef.current;
    if (!clip) return;
    gsap.killTweensOf(clip);
    if (isSidebarOpen) gsap.fromTo(clip, { progress: 0.001 }, { progress: 1, duration: 0.95, delay: 0.12, ease: EASE });
    else gsap.to(clip, { progress: 0, duration: 0.35, ease: "power2.in" });
  }, [isSidebarOpen]);

  useGSAP(
    () => {
      const kuritaEase = EASE;

      const isMobile = window.innerWidth <= 767;

      // Ensure Tailwind translate utility does not conflict with GSAP transform
      if (rootRef.current) {
        rootRef.current.style.translate = "none";
      }

      // On initial mount, establish clean off-screen state without running close animation
      if (isFirstRender.current) {
        isFirstRender.current = false;
        if (rootRef.current) {
          gsap.set(rootRef.current, { xPercent: 100 });
          rootRef.current.style.pointerEvents = "none";
        }
        if (btnRef.current) {
          gsap.set(btnRef.current, { autoAlpha: 0, scale: 0.8 });
          btnRef.current.style.pointerEvents = "none";
        }
        if (contentsRef.current) {
          gsap.set(contentsRef.current, { autoAlpha: 0 });
          contentsRef.current.style.pointerEvents = "none";
        }
        gsap.set(".sidebar-item-wrapper", { y: 180 });
        gsap.set(".sidebar-title-item", { y: 40, opacity: 0 });
        return;
      }

      if (isSidebarOpen) {
        if (!isMobile) {
          // ─── Desktop Open Animation ───
          // Root panel slides in with the website push
          if (rootRef.current) {
            rootRef.current.style.pointerEvents = "auto";
            gsap.to(rootRef.current, {
              xPercent: 0,
              duration: 0.3,
              delay: 0.16,
              ease: kuritaEase,
            });
          }

          if (contentsRef.current) {
            gsap.set(contentsRef.current, { autoAlpha: 1 });
            contentsRef.current.style.pointerEvents = "auto";
          }

          // Button morphs into perfect circle on the seam (-left-[43px])
          if (btnRef.current) {
            btnRef.current.style.pointerEvents = "auto";
            gsap.to(btnRef.current, {
              delay: 0.16,
              duration: 0.25,
              ease: kuritaEase,
              autoAlpha: 1,
              scale: 1,
            });
            gsap.to(btnHoverRef.current, {
              duration: 0.2,
              ease: kuritaEase,
              borderRadius: 100,
              boxShadow: "0px 10px 20px 5px rgba(193, 193, 192, 0.15)",
            });

            // Morph 2 horizontal lines into a 45° close 'X'
            gsap.to(line01Ref.current, {
              duration: 0.2,
              ease: kuritaEase,
              top: 3,
              height: 9,
              borderRadius: 4,
              rotate: 45,
            });
            gsap.to(line02Ref.current, {
              duration: 0.2,
              ease: kuritaEase,
              bottom: 2,
              height: 9,
              borderRadius: 4,
              rotate: -45,
            });
            gsap.to(openareaRef.current, {
              duration: 0.2,
              ease: kuritaEase,
              scale: 0.6,
            });
          }

          // Staggered reveal of titles and works cards
          gsap.to(".sidebar-title-item", {
            duration: 1.0,
            delay: 0.26,
            ease: kuritaEase,
            stagger: { each: 0.1 },
            y: 0,
            opacity: 1,
          });
          gsap.to(".sidebar-item-wrapper", {
            duration: 1.0,
            delay: 0.36,
            ease: kuritaEase,
            stagger: { each: 0.12 },
            y: 0,
          });
        } else {
          // ─── Mobile Open Animation ───
          if (rootRef.current) {
            rootRef.current.style.pointerEvents = "auto";
            gsap.to(rootRef.current, {
              xPercent: 0,
              duration: 0.3,
              delay: 0.16,
              ease: kuritaEase,
            });
          }

          if (contentsRef.current) {
            gsap.set(contentsRef.current, { autoAlpha: 1 });
            contentsRef.current.style.pointerEvents = "auto";
          }

          // Mobile button reveals on seam
          if (btnRef.current) {
            btnRef.current.style.pointerEvents = "auto";
            gsap.to(btnRef.current, {
              duration: 0.2,
              ease: kuritaEase,
              autoAlpha: 1,
              scale: 1,
            });
            gsap.to(btnHoverRef.current, {
              duration: 0.2,
              borderRadius: 100,
              boxShadow: "none",
            });

            // Lines morph
            gsap.to(line01Ref.current, {
              duration: 0.2,
              ease: kuritaEase,
              top: 5,
              rotate: 45,
            });
            gsap.to(line02Ref.current, {
              duration: 0.2,
              ease: kuritaEase,
              bottom: 4,
              rotate: -45,
            });
          }

          // Text reveals
          gsap.to(".sidebar-title-item", {
            duration: 1.0,
            delay: 0.26,
            ease: kuritaEase,
            stagger: { each: 0.1 },
            y: 0,
            opacity: 1,
          });
          gsap.to(".sidebar-item-wrapper", {
            duration: 1.0,
            delay: 0.36,
            ease: kuritaEase,
            stagger: { each: 0.12 },
            y: 0,
          });
        }
      } else {
        // ─── Closed State Animation ───
        if (!isMobile) {
          // Desktop Close
          if (rootRef.current) {
            gsap.to(rootRef.current, {
              xPercent: 100,
              duration: 0.3,
              delay: 0,
              ease: kuritaEase,
              onComplete: () => {
                if (rootRef.current) rootRef.current.style.pointerEvents = "none";
              },
            });
          }

          if (btnRef.current) {
            gsap.to(btnRef.current, {
              duration: 0.2,
              ease: kuritaEase,
              autoAlpha: 0,
              scale: 0.8,
              onComplete: () => {
                if (btnRef.current) btnRef.current.style.pointerEvents = "none";
              },
            });
            gsap.to(btnHoverRef.current, {
              duration: 0.2,
              borderRadius: 100,
              boxShadow: "none",
            });
            gsap.to(openareaRef.current, {
              delay: 0.2,
              duration: 0.2,
              ease: kuritaEase,
              scale: 1,
            });
            gsap.to(line01Ref.current, {
              delay: 0.2,
              duration: 0.2,
              ease: kuritaEase,
              top: 0,
              height: 4,
              borderRadius: 2,
              rotate: 0,
            });
            gsap.to(line02Ref.current, {
              delay: 0.2,
              duration: 0.2,
              ease: kuritaEase,
              bottom: 0,
              height: 4,
              borderRadius: 2,
              rotate: 0,
            });
          }

          if (contentsRef.current) {
            gsap.to(contentsRef.current, {
              duration: 0.2,
              autoAlpha: 0,
              onComplete: () => {
                if (contentsRef.current) {
                  contentsRef.current.scrollTo(0, 0);
                  contentsRef.current.style.pointerEvents = "none";
                }
                gsap.set(".sidebar-item-wrapper", { y: 180 });
                gsap.set(".sidebar-title-item", { y: 40, opacity: 0 });
              },
            });
          }
        } else {
          // Mobile Close
          if (rootRef.current) {
            gsap.to(rootRef.current, {
              xPercent: 100,
              duration: 0.3,
              delay: 0,
              ease: kuritaEase,
              onComplete: () => {
                if (rootRef.current) rootRef.current.style.pointerEvents = "none";
              },
            });
          }

          if (btnRef.current) {
            gsap.to(btnRef.current, {
              duration: 0.2,
              ease: kuritaEase,
              autoAlpha: 0,
              scale: 0.8,
              onComplete: () => {
                if (btnRef.current) btnRef.current.style.pointerEvents = "none";
              },
            });
            gsap.to(btnHoverRef.current, {
              duration: 0.2,
              borderRadius: 10,
              boxShadow: "none",
            });
            gsap.to(line01Ref.current, {
              duration: 0.2,
              ease: kuritaEase,
              top: 0,
              rotate: 0,
            });
            gsap.to(line02Ref.current, {
              duration: 0.2,
              ease: kuritaEase,
              bottom: 0,
              rotate: 0,
            });
          }

          if (contentsRef.current) {
            gsap.to(contentsRef.current, {
              duration: 0.2,
              autoAlpha: 0,
              onComplete: () => {
                if (contentsRef.current) {
                  contentsRef.current.scrollTo(0, 0);
                  contentsRef.current.style.pointerEvents = "none";
                }
                gsap.set(".sidebar-item-wrapper", { y: 180 });
                gsap.set(".sidebar-title-item", { y: 40, opacity: 0 });
              },
            });
          }
        }
      }
    },
    { dependencies: [isSidebarOpen] }
  );

  return (
    <>
      {/* ─── Backdrop: Click-outside to close; 100% transparent ─── */}
      <div
        aria-hidden="true"
        onClick={closeSidebar}
        className={`fixed inset-0 z-[998] ${isSidebarOpen
            ? "pointer-events-auto bg-transparent"
            : "pointer-events-none"
          }`}
      />

      {/* 
        ─── The Outer Wrapper (The Frame) ───
        - Fixed right-0 h-[100dvh], 560px wide (matching -560px website push)
        - Base flat legacy grey/beige background (#dfded9)
        - NO rounded corners (flat rectangular outer frame)
        - Left padding of 50px (pl-[50px]) creating the signature gap
        - Holds the close button positioned absolutely relative to this outer wrapper
      */}
      <aside
        ref={rootRef}
        data-lenis-prevent="true"
        data-lenis-prevent-wheel="true"
        aria-label="Site navigation menu"
        className="fixed top-0 right-0 h-[100dvh] w-[560px] max-[767px]:w-full z-[999] pl-[50px] max-[767px]:pl-0 overscroll-contain bg-transparent pointer-events-none translate-x-full will-change-transform"
      >
        {/* 
          ─── The Close Button ("X") ───
          Positioned absolutely relative to the Outer Wrapper.
          Sits at -left-[43px] (centered on the seam at 0px),
          floating completely clear of the inner rounded box (which begins at +50px).
        */}
        <button
          ref={btnRef}
          type="button"
          aria-label={isSidebarOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={toggleSidebar}
          className="absolute top-0 bottom-0 my-auto -left-[43px] w-[86px] h-[86px] rounded-full cursor-pointer z-20 opacity-0 pointer-events-none border-none outline-none focus:outline-none max-[767px]:left-auto max-[767px]:right-[20px] max-[767px]:top-[10px] max-[767px]:bottom-auto max-[767px]:w-[60px] max-[767px]:h-[60px]"
        >
          <span
            ref={btnHoverRef}
            className="flex justify-center items-center absolute inset-0 w-full h-full bg-white rounded-full transition-transform duration-250 hover:scale-[0.95] shadow-[0px_10px_20px_5px_rgba(193,193,192,0.15)]"
          >
            <span
              ref={openareaRef}
              className="relative w-[37px] h-[13px] max-[767px]:w-[26px] max-[767px]:h-[13px]"
            >
              <span
                ref={line01Ref}
                className="absolute top-0 left-0 w-full h-[4px] bg-[#302c1a] rounded-[2px]"
              />
              <span
                ref={line02Ref}
                className="absolute bottom-0 left-0 w-full h-[4px] bg-[#302c1a] rounded-[2px]"
              />
            </span>
          </span>
        </button>

        {/* 
          ─── The Inner Wrapper (The Content Box) ───
          - Takes up w-full h-full inside the pl-[50px] frame (yielding 510px width)
          - Styled with legacy darker beige-grey base color (#bcbbb4)
          - Rounded left corners: rounded-l-[2rem] max-[767px]:rounded-l-[1rem]
          - Dark moody gradient/inset shadow: shadow-[inset_35px_60px_50px_20px_rgba(24,23,13,0.50)]
          - Holds all the text and project cards with isolated scrolling
        */}
        <div
          ref={contentsRef}
          data-lenis-prevent="true"
          data-lenis-prevent-wheel="true"
          onWheel={(e) => e.stopPropagation()}
          className="relative z-10 w-full h-full rounded-l-[2rem] max-[767px]:rounded-l-none shadow-[-20px_0px_50px_rgba(0,0,0,0.25)]
            pt-[50px] pb-[40px] pr-[26px] pl-[28px] max-[767px]:px-[16px] max-[767px]:pt-[86px] max-[767px]:pb-[30px]
            overflow-y-auto overflow-x-hidden overscroll-contain
            [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]
            opacity-0 pointer-events-none text-[#FBF7EE]"
          style={{ backgroundColor: "var(--pal-ink)" }}
        >
          {/* a slow liquid glow of the palette in the corner */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[120px] -right-[140px] h-[420px] w-[420px] rounded-full opacity-40 blur-[60px] animate-[spin_18s_linear_infinite]"
            style={{ background: "conic-gradient(from 0deg, var(--pal-primary), var(--pal-secondary), var(--pal-card), var(--pal-primary))" }}
          />

          {/* Name and About */}
          <div className="relative mb-[28px] text-[110px] max-[767px]:text-[26vw] leading-[0.86] tracking-[-0.002em] font-[family-name:var(--font-sidebar-title)] z-[2] w-full">
            <div className="sidebar-title-item block translate-y-10 opacity-0">
              <Link href="/" onClick={closeSidebar} className="group inline-flex items-baseline gap-3 transition-colors hover:text-[var(--pal-secondary)]">
                VISHWAS
                {pathname === "/" && <span className="font-mono text-[10px] tracking-[0.25em] text-[var(--pal-secondary)] translate-y-[-0.6em]">● HERE</span>}
              </Link>
            </div>
          </div>

          {/* Sections: big rows that flood with colour from the cursor */}
          <div className="sidebar-title-item relative z-[2] mb-[40px] translate-y-10 opacity-0 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] opacity-70">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--pal-secondary)]" /> Sections
          </div>
          <nav className="relative z-[2] -mt-[28px] mb-[44px] border-t border-white/15" aria-label="Sections">
            {COMMAND_ROUTES.map((item) => {
              const here = item.href === pathname;
              return (
                <div key={item.id} className="sidebar-title-item translate-y-10 opacity-0 border-b border-white/15">
                  <Link
                    href={item.href}
                    onClick={closeSidebar}
                    onPointerEnter={floodFrom}
                    className="group relative flex items-center gap-4 overflow-hidden px-2 py-3 max-[767px]:py-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-[var(--pal-secondary)] [clip-path:circle(0px_at_var(--fx,0px)_var(--fy,50%))] group-hover:[clip-path:circle(140%_at_var(--fx,0px)_var(--fy,50%))] transition-[clip-path] duration-500 ease-[cubic-bezier(0.44,0.05,0.17,1)]"
                    />
                    <span className="relative font-mono text-[11px] tracking-[0.2em] opacity-60 transition-colors group-hover:text-[var(--pal-ink)] group-hover:opacity-100">{item.index}</span>
                    <span className="relative flex-1 min-w-0">
                      <span className="block text-[52px] max-[767px]:text-[12vw] leading-[0.9] uppercase transition-[transform,color] duration-500 ease-[cubic-bezier(0.44,0.05,0.17,1)] group-hover:translate-x-3 group-hover:text-[var(--pal-ink)]" style={{ fontFamily: "var(--font-sidebar-title, var(--font-six-caps))" }}>
                        {item.label}
                      </span>
                      <span className="block max-h-0 overflow-hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--pal-ink)] opacity-0 transition-all duration-500 group-hover:max-h-6 group-hover:opacity-80 group-hover:translate-x-3">
                        {item.hint}
                      </span>
                    </span>
                    {here ? (
                      <span className="relative font-mono text-[10px] tracking-[0.25em] text-[var(--pal-secondary)] group-hover:text-[var(--pal-ink)]">● HERE</span>
                    ) : (
                      <span className="relative text-[22px] leading-none transition-[transform,color] duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--pal-ink)]">↗</span>
                    )}
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* Works */}
          <div className="sidebar-title-item relative mb-[22px] z-[2] translate-y-10 opacity-0 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] opacity-70">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--pal-secondary)]" /> Works · {PROJECTS.length}
          </div>
          <ul className="relative z-[2] space-y-[14px] w-full">
            {PROJECTS.map((item) => {
              const here = pathname === projectHref(item.slug);
              return (
                <li key={item.slug} className="relative overflow-hidden w-full">
                  <div className="sidebar-item-wrapper translate-y-[180px] w-full">
                    <Link
                      href={projectHref(item.slug)}
                      onClick={closeSidebar}
                      className="group relative flex items-center gap-[18px] w-full rounded-[18px] p-2 transition-colors duration-300 hover:bg-white/[0.06]"
                    >
                      <span
                        data-morph
                        className="relative flex-shrink-0 w-[132px] h-[132px] max-[767px]:w-[25vw] max-[767px]:h-[25vw] rounded-[14px] overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.44,0.05,0.17,1)] group-hover:-rotate-3 group-hover:scale-[1.04]"
                        style={{ backgroundColor: item.theme.bg, boxShadow: `0 0 0 0 ${item.theme.accent}` }}
                      >
                        <span className="absolute inset-[6%] block">
                          <ProjectMotif kind={item.motif} theme={item.theme} still />
                        </span>
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="flex items-baseline gap-2 font-mono text-[10px] tracking-[0.2em] opacity-60">
                          {item.index}
                          {here && <span className="text-[var(--pal-secondary)] opacity-100">● HERE</span>}
                        </span>
                        <span
                          className="block text-[46px] max-[767px]:text-[10.5vw] leading-[0.9] uppercase transition-colors duration-300 group-hover:[color:var(--acc)]"
                          style={{ fontFamily: "var(--font-sidebar-title, var(--font-six-caps))", ["--acc" as string]: item.theme.accent }}
                        >
                          {item.name}
                        </span>
                        <span className="mt-1 block text-[10px] leading-[1.35] tracking-[0.02em] uppercase opacity-70 line-clamp-2">{item.category}</span>
                        <span
                          className="mt-2 block h-[2px] w-0 rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.44,0.05,0.17,1)] group-hover:w-full"
                          style={{ backgroundColor: item.theme.accent }}
                        />
                      </span>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Footer: local time */}
          <div className="sidebar-title-item relative z-[2] mt-[40px] translate-y-10 opacity-0 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4 font-mono text-[10px] uppercase tracking-[0.25em] opacity-70">
            <span>India · <IstClock on={isSidebarOpen} /> IST</span>
            <span>© Vishwas K</span>
          </div>
        </div>
      </aside>
    </>
  );
}
