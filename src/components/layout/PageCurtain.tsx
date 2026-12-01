"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { EASE, EASE_COLOR } from "@/lib/motion";
import { useUIStore } from "@/store/useUIStore";
import { LiquidClip } from "@/lib/liquid/LiquidClip";
import { holdFixed } from "@/lib/holdFixed";
import { getProject } from "@/data/projects";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/** Navigate with the curtain from anywhere (e.g. non-link click handlers) */
export const CURTAIN_EVENT = "vk:navigate";
type NavDetail = { href: string; from?: HTMLElement | null; liquid?: boolean };
/**
 * `from`: an element that grows into the next page (shared-element morph):
 * its box expands to fill the screen in its own colour, shifting to the
 * destination's background, instead of the curtain rising from below.
 */
export function curtainNavigate(href: string, from?: HTMLElement | null, opts?: { liquid?: boolean }) {
  window.dispatchEvent(new CustomEvent<NavDetail>(CURTAIN_EVENT, { detail: { href, from, liquid: opts?.liquid } }));
}

// Background of each destination: the curtain *is* the next page's colour,
// so removing it after the route change is an invisible cut.
const CASE_BG: Record<string, string> = {
  summaid: "#F7F8FA",
  krama: "#07060F",
  privex: "#040705",
  nagarikone: "#F3EBDD",
  glacies: "#06090D",
  panenka: "#0B0A10",
  preuve: "#7A5A3A",
  sisu: "#EEF2F0",
  prism: "#FFFFFF",
  freelancehub: "#F1ECDF",
  artisanai: "#F4E7D4",
  honesta: "#E9E6DE",
};
const routeSlug = (path: string) => path.match(/^\/projects\/([^/?#]+)/)?.[1];
const routeBg = (path: string) => {
  const slug = routeSlug(path);
  return (slug && CASE_BG[slug]) || "#f0efeb";
};

// Arrival for case studies: the cover lifts off the new page, its liquid
// lower edge sweeping up from below the screen to above it
const liftShape = (p: number, w: number, h: number) => ({
  cx: w / 2,
  cy: h * (-1 + 1.5 * p),
  rx: w * (w < 768 ? 1.3 : 0.7),
  ry: h,
});

// The curtain is a wide ellipse rising from below the screen to its centre
// (70% of the width wide on desktop, 130% on phones); its edge is liquid.
const curtainShape = (p: number, w: number, h: number) => {
  const wide = w < 768 ? 1.3 : 0.7;
  return { cx: w / 2, cy: h * (2 - 1.5 * p), rx: w * wide, ry: h };
};

/**
 * PageCurtain — the route transition used everywhere.
 *
 * A curved ellipse rises over 1.0s in the destination's background while (on
 * desktop) the current page sinks back. At 0.8s, fully covered, the route
 * changes; on arrival the scroll resets, the curtain is removed instantly
 * (same colour as the page beneath, so it can't be seen) and the new page's
 * entrance plays right away.
 *
 * Internal <a>/<Link> clicks are intercepted in the capture phase with
 * preventDefault: the link's own onClick still runs, and next/link skips its
 * navigation for default-prevented events.
 */
export default function PageCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const curtainRef = useRef<HTMLDivElement>(null);
  const pending = useRef<{ path: string; hash: string } | null>(null);
  const busy = useRef(false);
  const clipRef = useRef<LiquidClip | null>(null);
  const releaseFixed = useRef<(() => void) | null>(null);
  const burstRef = useRef<LiquidClip | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const inkA = useRef<HTMLDivElement>(null);
  const inkB = useRef<HTMLDivElement>(null);
  const inkClips = useRef<LiquidClip[]>([]);
  const liftRef = useRef<LiquidClip | null>(null);
  const lift = useRef(false);
  const setPageReady = useUIStore((s) => s.setPageReady);
  const setCurtainArrival = useUIStore((s) => s.setCurtainArrival);
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  useEffect(() => {
    const curtain = curtainRef.current;
    if (!curtain) return;
    const mobile = () => window.matchMedia("(max-width: 767px)").matches;
    const clip = new LiquidClip(curtain, { shape: curtainShape, amp: 50, surge: 110, seed: 0.7 });
    clipRef.current = clip;
    // Where the last press happened: case studies pour out from there
    let press: [number, number] | null = null;
    const onPress = (e: PointerEvent) => {
      press = [e.clientX, e.clientY];
    };

    const go = (href: string, from?: HTMLElement | null, liquid = false) => {
      if (busy.current) return;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        window.location.href = url.href;
        return;
      }
      // Same page: just glide to the anchor (or stay)
      if (url.pathname === window.location.pathname) {
        // From the menu: scrolling is paused while it's open and restarts
        // (resetting any scroll in flight) once it has slid shut, so glide after that
        const wait = useUIStore.getState().isSidebarOpen ? 450 : 0;
        window.setTimeout(() => {
          const target = url.hash && document.querySelector(url.hash) ? url.hash : url.hash ? null : 0;
          if (target !== null) lenisRef.current?.scrollTo(target, { duration: 1.4, force: true });
        }, wait);
        return;
      }
      busy.current = true;
      pending.current = { path: url.pathname, hash: url.hash };
      // start loading the next page now, while the transition plays
      router.prefetch(url.pathname + url.search);
      const bg = routeBg(url.pathname);
      curtain.style.backgroundColor = bg;
      curtain.style.pointerEvents = "auto";
      lenisRef.current?.stop();
      // Tells the sidebar not to restart scrolling while the curtain runs
      document.documentElement.dataset.curtain = "1";

      tlRef.current?.kill();
      liftRef.current?.kill();
      liftRef.current = null;
      inkClips.current.forEach((c) => c.kill());
      inkClips.current = [];
      const tl = gsap.timeline();
      tlRef.current = tl;
      const box = from?.getBoundingClientRect();
      const onScreen = !!(from && box && box.width > 0 && box.bottom > 0 && box.top < window.innerHeight);
      const project = getProject(routeSlug(url.pathname) ?? "");
      const inks = [inkA.current, inkB.current];
      lift.current = !!project;
      // the title card belongs to case studies only
      if (titleRef.current) titleRef.current.style.display = "none";
      if (project && inks[0] && inks[1]) {
        // Ink drop: the project's own colours pour out of whatever was
        // clicked (its accent, then its second accent, then the page's
        // background), three liquid layers chasing each other outwards
        const W = window.innerWidth;
        const H = window.innerHeight;
        const [cx, cy] =
          from && box && onScreen ? [box.left + box.width / 2, box.top + box.height / 2] : (press ?? [W / 2, H / 2]);
        const far = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy));
        const r0 = from && box && onScreen ? Math.min(Math.hypot(from.offsetWidth, from.offsetHeight) * 0.35, 120) : 24;
        const pour = (p: number) => {
          const r = r0 + p * (far + 160 - r0);
          return { cx, cy, rx: r, ry: r };
        };
        const layers: [HTMLElement, string][] = [
          [inks[0], project.theme.accent],
          [inks[1], project.theme.accent2],
          [curtain, bg],
        ];
        layers.forEach(([el, color], i) => {
          el.style.backgroundColor = color;
          const c = new LiquidClip(el, { shape: pour, amp: 40, surge: 90, seed: 1.3 + i * 2.1 });
          if (el === curtain) burstRef.current = c;
          else inkClips.current.push(c);
          tl.fromTo(c, { progress: 0.001 }, { progress: 1, duration: 0.95, ease: EASE }, i * 0.11);
        });
        if (from && onScreen) tl.to(from, { opacity: 0, scale: 0.9, duration: 0.3, ease: EASE_COLOR }, 0.05);
        // The cover carries the project's title card, so a slow load reads as
        // an intro rather than a blank screen; it lifts away with the cover
        const title = titleRef.current;
        if (title) {
          title.style.color = project.theme.ink;
          title.querySelector("[data-t=i]")!.textContent = `${project.index} — ${project.category}`;
          title.querySelector("[data-t=n]")!.textContent = project.name;
          (title.querySelector("[data-t=b]") as HTMLElement).style.background =
            `linear-gradient(90deg, ${project.theme.accent}, ${project.theme.accent2})`;
          gsap.set(title, { display: "flex" });
          tl.fromTo(title.querySelectorAll("[data-t]"), { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.07, ease: EASE }, 0.55);
        }
      } else if (from && box && onScreen && liquid) {
        // Liquid burst: the source melts into a blob of its own colour that
        // swells from its centre (splashing as it goes) and becomes the page
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;
        const r0 = Math.hypot(from.offsetWidth, from.offsetHeight) * 0.42;
        const burst = new LiquidClip(curtain, {
          shape: (p, w, h) => {
            const far = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
            const r = r0 + p * (far + 140 - r0);
            return { cx, cy, rx: r, ry: r };
          },
          amp: 45,
          surge: 70,
          seed: 2.3,
        });
        burstRef.current = burst;
        curtain.style.backgroundColor = from.dataset.morphColor || getComputedStyle(from).backgroundColor;
        // the source fades out as the liquid takes its place
        tl.to(from, { opacity: 0, duration: 0.25, ease: EASE_COLOR }, 0.05);
        tl.fromTo(burst, { progress: 0.001 }, { progress: 1, duration: 1.1, ease: EASE }, 0);
        tl.to(curtain, { backgroundColor: bg, duration: 0.6, ease: EASE_COLOR }, 0.35);
      } else if (from && box && onScreen) {
        // Shared-element morph: the source's box grows to the full screen,
        // its colour shifting into the destination's background on the way
        const W = window.innerWidth;
        const H = window.innerHeight;
        const cs = getComputedStyle(from);
        // Untransformed size around the on-screen centre: a tilted card starts
        // as its own straightened shape, not its larger bounding box
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;
        const hw = from.offsetWidth / 2;
        const hh = from.offsetHeight / 2;
        const m = {
          t: cy - hh,
          r: W - (cx + hw),
          b: H - (cy + hh),
          l: cx - hw,
          radius: parseFloat(cs.borderTopLeftRadius) || 0,
        };
        const paint = () => {
          curtain.style.clipPath = `inset(${m.t}px ${m.r}px ${m.b}px ${m.l}px round ${m.radius}px)`;
        };
        // data-morph-color: for sources whose own colour changes on hover
        curtain.style.backgroundColor = from.dataset.morphColor || cs.backgroundColor;
        paint();
        tl.to(m, { t: 0, r: 0, b: 0, l: 0, radius: 0, duration: 1.0, ease: EASE, onUpdate: paint }, 0);
        // the card's own colour leads the growth, then it becomes the page
        tl.to(curtain, { backgroundColor: bg, duration: 0.55, ease: EASE_COLOR }, 0.3);
      } else {
        tl.fromTo(clip, { progress: 0 }, { progress: 1, duration: 1.0, ease: EASE }, 0);
      }

      // Desktop: the current page sinks back as the curtain rises
      const page = document.querySelector<HTMLElement>("[data-page-push]");
      if (page && !mobile() && !useUIStore.getState().isSidebarOpen) {
        // pinned sections are position: fixed; keep them on screen while the page sinks
        releaseFixed.current = holdFixed(page);
        gsap.set(page, { transformOrigin: `50% ${window.scrollY + window.innerHeight / 2}px`, overflow: "hidden" });
        tl.to(page, { scaleX: 0.97, duration: 1.0, ease: EASE }, 0);
        tl.to(page, { scaleY: 0.94, y: -120, borderRadius: 14, duration: 0.92, ease: EASE }, 0);
      }

      tl.call(
        () => {
          setPageReady(false);
          setCurtainArrival(true);
          router.push(url.pathname + url.search + url.hash, { scroll: false });
        },
        undefined,
        lift.current ? 1.0 : 0.8
      );
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.noCurtain !== undefined) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      e.preventDefault();
      // A link marked data-morph (or its data-morph child, e.g. a thumbnail)
      // grows into the next page
      go(url.href, a.dataset.morph !== undefined ? a : a.querySelector<HTMLElement>("[data-morph]"));
    };
    const onEvent = (e: Event) => {
      const d = (e as CustomEvent<NavDetail>).detail;
      go(d.href, d.from, d.liquid);
    };

    window.addEventListener("pointerdown", onPress, { capture: true, passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener(CURTAIN_EVENT, onEvent);
    return () => {
      clip.kill();
      window.removeEventListener("pointerdown", onPress, { capture: true });
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(CURTAIN_EVENT, onEvent);
    };
  }, [router, setPageReady, setCurtainArrival]);

  // Arrival: reset scroll while covered, uncover instantly, start the entrance
  useEffect(() => {
    const target = pending.current;
    const curtain = curtainRef.current;
    if (!target || !curtain || pathname !== target.path) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        const l = lenisRef.current;
        l?.scrollTo(0, { immediate: true, force: true });
        const page = document.querySelector<HTMLElement>("[data-page-push]");
        if (page) gsap.set(page, { clearProps: "transform,transformOrigin,borderRadius,overflow" });
        releaseFixed.current?.();
        releaseFixed.current = null;
        delete document.documentElement.dataset.curtain;
        // Stop the cover's tweens first so none repaints it after this
        tlRef.current?.kill();
        tlRef.current = null;
        burstRef.current?.kill();
        burstRef.current = null;
        // the ink layers sit under the cover: drop them while it still hides them
        inkClips.current.forEach((c) => {
          c.kill();
          c.progress = 0;
        });
        inkClips.current = [];
        if (lift.current) {
          // Case study: the cover lifts away instead of vanishing
          const l = new LiquidClip(curtain, { shape: liftShape, amp: 45, surge: 100, seed: 3.1 });
          l.progress = 1;
          liftRef.current = l;
          tlRef.current = gsap.timeline().to(l, {
            progress: 0,
            duration: 1.0,
            ease: EASE,
            onComplete: () => {
              l.kill();
              if (liftRef.current === l) liftRef.current = null;
            },
          });
          lift.current = false;
        } else if (clipRef.current) clipRef.current.progress = 0;
        curtain.style.pointerEvents = "none";
        l?.start();
        ScrollTrigger.refresh();
        if (target.hash) l?.scrollTo(target.hash, { immediate: true, force: true });
        pending.current = null;
        busy.current = false;
        setPageReady(true);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [pathname, setPageReady]);

  return (
    <>
      {/* the ink layers poured before the cover (case studies only) */}
      <div ref={inkA} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9988]" style={{ clipPath: "circle(0px at 50% 50%)" }} />
      <div ref={inkB} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9989]" style={{ clipPath: "circle(0px at 50% 50%)" }} />
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9990]"
        style={{ clipPath: "circle(0px at 50% 50%)" }}
      >
        <div ref={titleRef} className="absolute inset-0 hidden flex-col items-center justify-center px-6 text-center uppercase">
          <span className="block overflow-hidden">
            <span data-t="i" className="block font-mono text-[11px] tracking-[0.3em] opacity-70" />
          </span>
          <span className="block overflow-hidden">
            <span data-t="n" className="block leading-[0.85] text-[clamp(5rem,20vw,17rem)]" style={{ fontFamily: "var(--font-six-caps)" }} />
          </span>
          <span data-t="b" className="mt-4 block h-[3px] w-[min(240px,40vw)] rounded-full" />
        </div>
      </div>
    </>
  );
}
