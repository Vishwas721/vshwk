"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { EASE } from "@/lib/motion";
import { useUIStore } from "@/store/useUIStore";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/** Navigate with the curtain from anywhere (e.g. non-link click handlers) */
export const CURTAIN_EVENT = "vk:navigate";
export function curtainNavigate(href: string) {
  window.dispatchEvent(new CustomEvent(CURTAIN_EVENT, { detail: { href } }));
}

// Background of each destination: the curtain *is* the next page's colour,
// so removing it after the route change is an invisible cut.
const CASE_BG: Record<string, string> = {
  summaid: "#F7F8FA",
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
const routeBg = (path: string) => {
  const m = path.match(/^\/projects\/([^/?#]+)/);
  return (m && CASE_BG[m[1]]) || "#f0efeb";
};

const HIDDEN = (w: number) => `ellipse(${w}% 100% at 50% 200%)`;
const COVER = (w: number) => `ellipse(${w}% 100% at 50% 50%)`;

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
    gsap.set(curtain, { clipPath: HIDDEN(mobile() ? 130 : 70) });

    const go = (href: string) => {
      if (busy.current) return;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        window.location.href = url.href;
        return;
      }
      // Same page: just glide to the anchor (or stay)
      if (url.pathname === window.location.pathname) {
        if (url.hash) lenisRef.current?.scrollTo(url.hash, { duration: 1.4 });
        return;
      }
      busy.current = true;
      pending.current = { path: url.pathname, hash: url.hash };
      const w = mobile() ? 130 : 70;
      curtain.style.backgroundColor = routeBg(url.pathname);
      curtain.style.pointerEvents = "auto";
      lenisRef.current?.stop();

      const tl = gsap.timeline();
      tl.fromTo(curtain, { clipPath: HIDDEN(w) }, { clipPath: COVER(w), duration: 1.0, ease: EASE }, 0);

      // Desktop: the current page sinks back as the curtain rises
      const page = document.querySelector<HTMLElement>("[data-page-push]");
      if (page && !mobile() && !useUIStore.getState().isSidebarOpen) {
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
        0.8
      );
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.noCurtain !== undefined) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      e.preventDefault();
      go(url.href);
    };
    const onEvent = (e: Event) => go((e as CustomEvent<{ href: string }>).detail.href);

    document.addEventListener("click", onClick, true);
    window.addEventListener(CURTAIN_EVENT, onEvent);
    return () => {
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
        const mobile = window.matchMedia("(max-width: 767px)").matches;
        gsap.set(curtain, { clipPath: HIDDEN(mobile ? 130 : 70) });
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
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990]"
      style={{ clipPath: HIDDEN(70) }}
    />
  );
}
