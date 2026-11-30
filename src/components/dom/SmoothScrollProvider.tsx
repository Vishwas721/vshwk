"use client";

import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import "lenis/dist/lenis.css";
import { useEffect, useRef, type ReactNode } from "react";
import { useUIStore } from "@/store/useUIStore";

import gsap from "gsap";
// Registers the site-wide eases (kurita / kuritaColor) and GSAP defaults
import "@/lib/motion";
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
  const isTransitioning = useUIStore((state) => state.isTransitioning);
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    if (!isAppLoaded || isTransitioning) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [lenis, isAppLoaded, isTransitioning]);

  useEffect(() => {
    if (!lenis) return;

    const handleScroll = () => {
      ScrollTrigger.update();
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
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(update);
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.08,
        duration: 1.5,
        // Touch devices keep native momentum scrolling (smoothing felt floaty on phones)
        syncTouch: false,
      }}
    >
      <LenisScrollController />
      {children}
    </ReactLenis>
  );
}
