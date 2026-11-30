"use client";

import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import "lenis/dist/lenis.css";
import { useEffect, useRef, type ReactNode } from "react";
import { useUIStore } from "@/store/useUIStore";

import gsap from "gsap";
// Registers the site-wide eases (kurita / kuritaColor) and GSAP defaults
import "@/lib/motion";
import { feedScrollVelocity, stepScrollVelocity } from "@/lib/scrollVelocity";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  // Phone address-bar show/hide fires resize; don't re-measure every pin for it
  ScrollTrigger.config({ ignoreMobileResize: true });
}

interface SmoothScrollProviderProps {
  children: ReactNode;
}

function LenisScrollController() {
  const isAppLoaded = useUIStore((state) => state.isAppLoaded);
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    if (!isAppLoaded) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [lenis, isAppLoaded]);

  useEffect(() => {
    if (!lenis) return;

    const handleScroll = () => {
      ScrollTrigger.update();
      feedScrollVelocity(lenis.velocity);
    };

    const handleRefresh = () => {
      lenis.resize();
    };

    lenis.on("scroll", handleScroll);
    ScrollTrigger.addEventListener("refresh", handleRefresh);

    return () => {
      lenis.off("scroll", handleScroll);
      ScrollTrigger.removeEventListener("refresh", handleRefresh);
    };
  }, [lenis]);

  return null;
}

export default function SmoothScrollProvider({
  children,
}: SmoothScrollProviderProps) {
  const lenisRef = useRef<LenisRef>(null);

  // Drive Lenis from GSAP's ticker so smooth scroll and every scrubbed /
  // pinned ScrollTrigger update in the same frame (no one-frame lag/jitter)
  useEffect(() => {
    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
      stepScrollVelocity();
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    // Reduced motion: native wheel scrolling (no smoothing)
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyRm = () => {
      const l = lenisRef.current?.lenis;
      if (l) l.options.smoothWheel = !rm.matches;
    };
    applyRm();
    const raf = requestAnimationFrame(applyRm);
    rm.addEventListener("change", applyRm);
    return () => {
      gsap.ticker.remove(update);
      cancelAnimationFrame(raf);
      rm.removeEventListener("change", applyRm);
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        // lerp drives the smoothing (a duration is ignored whenever lerp is set)
        lerp: 0.09,
        // Touch devices keep native momentum scrolling (smoothing felt floaty on phones)
        syncTouch: false,
      }}
    >
      <LenisScrollController />
      {children}
    </ReactLenis>
  );
}
