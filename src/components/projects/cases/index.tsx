"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { caseProps, type CaseProps } from "./shared";

/**
 * Each project has its own, completely different case-study design.
 * Loaded per page so a visitor only downloads the design they open.
 */
const CASES: Record<string, ComponentType<CaseProps>> = {
  summaid: dynamic(() => import("./SummaidCase")),
  krama: dynamic(() => import("./KramaCase")),
  privex: dynamic(() => import("./PrivexCase")),
  nagarikone: dynamic(() => import("./NagarikoneCase")),
  glacies: dynamic(() => import("./GlaciesCase")),
  panenka: dynamic(() => import("./PanenkaCase")),
  preuve: dynamic(() => import("./PreuveCase")),
  sisu: dynamic(() => import("./SisuCase")),
  prism: dynamic(() => import("./PrismCase")),
  freelancehub: dynamic(() => import("./FreelancehubCase")),
  artisanai: dynamic(() => import("./ArtisanaiCase")),
  honesta: dynamic(() => import("./HonestaCase")),
};

export default function ProjectCase({ slug }: { slug: string }) {
  const Case = CASES[slug];
  return <Case {...caseProps(slug)} />;
}
