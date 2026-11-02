"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getNextProject, getProject, PROJECTS, type Project } from "@/data/projects";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/** Every case study starts at the top (Lenis keeps its own scroll target) */
export function useCaseScrollTop(slug: string) {
  const lenis = useLenis();
  useEffect(() => {
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [lenis, slug]);
}

/** Pins created by a design add scroll distance after other triggers (e.g. the
 *  logo's) were measured; client-side navigation has no load event to redo it. */
export function refreshAfterPins() {
  const id = requestAnimationFrame(() => ScrollTrigger.refresh());
  return () => cancelAnimationFrame(id);
}

export interface CaseProps {
  project: Project;
  next: Project;
  total: number;
}

export function caseProps(slug: string): CaseProps {
  return { project: getProject(slug)!, next: getNextProject(slug), total: PROJECTS.length };
}

/** GitHub URL for a file or directory in the repo's default branch */
export const repoPath = (repo: string, path: string) =>
  `${repo}/${/\.[a-z0-9]+$/i.test(path) ? "blob" : "tree"}/main/${path}`;

export const pad2 = (n: number) => String(n).padStart(2, "0");
