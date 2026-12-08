"use client";

import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { EASE } from "@/lib/motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS, projectHref, type Project } from "@/data/projects";
import { curtainNavigate } from "@/components/layout/PageCurtain";

// Register ScrollTrigger client-side
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface SkillItem {
  name: string;
  tag: string;
  highlight: string;
  watermark: string;
  badge: string;
}

interface SkillCategory {
  id: string;
  label: string;
  code: string;
  color: string;
  description: string;
  skills: SkillItem[];
}

const SKILLS_DATA: SkillCategory[] = [
  {
    id: "cat-proficient",
    label: "PROFICIENT",
    code: "01",
    color: "#F9F6F0", // Cream
    description:
      "Core languages, runtimes, and database architectures actively utilized in building scalable web platforms and AI systems.",
    skills: [
      {
        name: "NODE.JS",
        tag: "SERVER RUNTIME",
        highlight: "EVENT LOOP & ASYNC I/O",
        watermark: "NODE",
        badge: "RUNTIME CORE",
      },
      {
        name: "EXPRESS.JS",
        tag: "BACKEND API",
        highlight: "MIDDLEWARE & REST PIPELINES",
        watermark: "EXP",
        badge: "API SERVICES",
      },
      {
        name: "POSTGRESQL",
        tag: "RELATIONAL DB",
        highlight: "SCHEMA DESIGN & QUERY OPT",
        watermark: "PG",
        badge: "DATA LAYER",
      },
      {
        name: "JAVA",
        tag: "OOP & ENTERPRISE",
        highlight: "CONCURRENCY & DATA STRUCTURES",
        watermark: "JAVA",
        badge: "CORE LANGUAGE",
      },
      {
        name: "PYTHON",
        tag: "AI & SCRIPTING",
        highlight: "DATA PIPELINES & ALGORITHMS",
        watermark: "PY",
        badge: "SYSTEMS",
      },
      {
        name: "JAVASCRIPT",
        tag: "WEB LANGUAGE",
        highlight: "ES6+ & ASYNCHRONOUS PATTERNS",
        watermark: "JS",
        badge: "CORE WEB",
      },
      {
        name: "GIT",
        tag: "VERSION CONTROL",
        highlight: "BRANCHING & COLLABORATIVE CI",
        watermark: "GIT",
        badge: "WORKFLOW",
      },
      {
        name: "LOCAL LLMS",
        tag: "ON-PREM AI",
        highlight: "OLLAMA & QUANTIZED INFERENCE",
        watermark: "LLM",
        badge: "EDGE INTEL",
      },
    ],
  },
  {
    id: "cat-familiar",
    label: "FAMILIAR",
    code: "02",
    color: "#E6E6FA", // Majestic Pale Lavender
    description:
      "Applied competencies across asynchronous Python services, generative AI architectures, retrieval systems, and foundational computer science.",
    skills: [
      {
        name: "FASTAPI",
        tag: "HIGH-PERF API",
        highlight: "ASYNC PYDANTIC MICROSERVICES",
        watermark: "FAST",
        badge: "API FRAMEWORK",
      },
      {
        name: "RAG",
        tag: "RETRIEVAL AUGMENTED",
        highlight: "CHUNK RETRIEVAL & CONTEXT INJECTION",
        watermark: "RAG",
        badge: "AI ARCHITECTURE",
      },
      {
        name: "LLMS",
        tag: "FOUNDATION MODELS",
        highlight: "PROMPT ENGINEERING & REASONING",
        watermark: "LLM",
        badge: "INTELLIGENCE",
      },
      {
        name: "TRANSFORMERS",
        tag: "DEEP LEARNING",
        highlight: "SELF-ATTENTION & HUGGING FACE",
        watermark: "TF",
        badge: "NEURAL MODELS",
      },
      {
        name: "C++",
        tag: "SYSTEMS PROGRAMMING",
        highlight: "POINTERS, STL & MEMORY MANAGEMENT",
        watermark: "C++",
        badge: "PERFORMANCE",
      },
      {
        name: "PGVECTOR",
        tag: "VECTOR EMBEDDINGS",
        highlight: "COSINE SIMILARITY & HNSW INDEXING",
        watermark: "VEC",
        badge: "VECTOR SEARCH",
      },
      {
        name: "REACT",
        tag: "UI LIBRARY",
        highlight: "COMPONENT LIFECYCLE & STATE HOOKS",
        watermark: "REACT",
        badge: "FRONTEND CORE",
      },
      {
        name: "LOW LEVEL DESIGN",
        tag: "SOFTWARE ARCHITECTURE",
        highlight: "DESIGN PATTERNS & MODULAR SCHEMAS",
        watermark: "LLD",
        badge: "SYSTEM DESIGN",
      },
      {
        name: "LANGCHAIN",
        tag: "AI ORCHESTRATION",
        highlight: "CHAINS, RETRIEVERS & AGENT TOOLS",
        watermark: "LC",
        badge: "FRAMEWORK",
      },
    ],
  },
  {
    id: "cat-exposure",
    label: "EXPOSURE",
    code: "03",
    color: "#E0F4E8", // Soft Mint / Matcha
    description:
      "Exploratory technical depth across agentic coordination, container infrastructure, spatial computing, fine-tuning, and bidirectional streams.",
    skills: [
      {
        name: "REACT NATIVE",
        tag: "MOBILE PLATFORMS",
        highlight: "CROSS-PLATFORM NATIVE INTERFACES",
        watermark: "RN",
        badge: "MOBILE UI",
      },
      {
        name: "DOCKER",
        tag: "CONTAINERIZATION",
        highlight: "DOCKERFILE & MULTI-CONTAINER APPS",
        watermark: "DOC",
        badge: "DEVOPS",
      },
      {
        name: "POSTGIS",
        tag: "SPATIAL DATABASE",
        highlight: "GEOSPATIAL QUERIES & RADIUS DEDUP",
        watermark: "GIS",
        badge: "GEOSPATIAL",
      },
      {
        name: "NEO4J",
        tag: "GRAPH DATABASE",
        highlight: "CYPHER & KNOWLEDGE RELATIONSHIPS",
        watermark: "NEO",
        badge: "GRAPH INTEL",
      },
      {
        name: "LANGGRAPH",
        tag: "AGENTIC STATE",
        highlight: "MULTI-AGENT CYCLES & CHECKPOINTING",
        watermark: "GRAPH",
        badge: "AGENTIC AI",
      },
      {
        name: "LORA",
        tag: "MODEL ADAPTATION",
        highlight: "LOW-RANK PARAMETER EFFICIENT TUNING",
        watermark: "LORA",
        badge: "FINE-TUNING",
      },
      {
        name: "WEBSOCKETS",
        tag: "REAL-TIME PROTOCOL",
        highlight: "BIDIRECTIONAL LOW-LATENCY STREAMING",
        watermark: "WS",
        badge: "NETWORKING",
      },
    ],
  },
];

/**
 * Where each skill was actually used, read from the projects' own stack lists
 * (src/data/projects.ts). Skills with no match are shown as studied, not shipped.
 */
const USED_IN: Record<string, RegExp> = {
  "NODE.JS": /\bNode\b/,
  "EXPRESS.JS": /Express/,
  POSTGRESQL: /PostgreSQL/,
  PYTHON: /Python|FastAPI/,
  JAVASCRIPT: /React|Next\.js|Node|Vite|TypeScript/,
  "LOCAL LLMS": /Ollama/,
  FASTAPI: /FastAPI/,
  RAG: /pgvector/,
  LLMS: /Gemini|Llama|Ollama|GPT|Groq|Qwen/,
  PGVECTOR: /pgvector/,
  REACT: /React(?! Native)|Next\.js/,
  "REACT NATIVE": /React Native|Expo/,
  DOCKER: /Docker/,
  POSTGIS: /PostGIS/,
  NEO4J: /Neo4j/,
  LANGGRAPH: /LangGraph/,
  WEBSOCKETS: /WebSockets|Socket\.io/,
};
const evidence = (name: string): Project[] => {
  const re = USED_IN[name];
  return re ? PROJECTS.filter((p) => p.stack.some((g) => g.items.some((i) => re.test(i)))) : [];
};

/** Type size per tier: what I know best is set biggest */
const TIER_SIZE = [
  "text-[clamp(3.6rem,6.4vw,7.6rem)]",
  "text-[clamp(3.1rem,5vw,6rem)]",
  "text-[clamp(2.8rem,4.2vw,5rem)]",
];

export type SkillsMatrixSectionProps = React.HTMLAttributes<HTMLElement>;

type Active = { tier: number; skill: SkillItem; left: number; top?: number; bottom?: number; flip: boolean };

/**
 * SkillsMatrixSection — the skills as a wall of type, with receipts.
 *
 * - Three tiers (proficient → familiar → exposure), each a full-height block
 *   with a sticky label; the background crossfades cream → lavender → mint.
 * - Every skill is one word, set biggest for the tier I know best, with a
 *   count of the projects on this site that use it.
 * - Pointing at (or tapping) a word lights it with a highlighter, dims the
 *   rest and opens a card under it: what the skill is for, and the projects
 *   it shipped in (straight from their stack lists), each a link.
 * - Words rise into place the first time a tier scrolls in.
 */
const SkillsMatrixSection = forwardRef<HTMLElement, SkillsMatrixSectionProps>((props, forwardedRef) => {
  const containerRef = useRef<HTMLElement>(null);
  const cat1Ref = useRef<HTMLDivElement>(null);
  const cat2Ref = useRef<HTMLDivElement>(null);
  const cat3Ref = useRef<HTMLDivElement>(null);
  const wallRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leaveTimer = useRef<number | undefined>(undefined);
  const [active, setActive] = useState<Active | null>(null);

  useImperativeHandle(forwardedRef, () => containerRef.current as HTMLElement);

  // ─── Background crossfades + words rising in ───
  useGSAP(
    () => {
      if (!containerRef.current || !cat2Ref.current || !cat3Ref.current) return;
      gsap.set(containerRef.current, { backgroundColor: "#F9F6F0" });
      gsap.fromTo(
        containerRef.current,
        { backgroundColor: "#F9F6F0" },
        {
          backgroundColor: "#E6E6FA",
          ease: "none",
          scrollTrigger: { trigger: cat2Ref.current, start: "top 80%", end: "top 20%", scrub: 0.8 },
        }
      );
      gsap.fromTo(
        containerRef.current,
        { backgroundColor: "#E6E6FA" },
        {
          backgroundColor: "#E0F4E8",
          ease: "none",
          // Don't apply this start colour at load (it would override the cream)
          immediateRender: false,
          scrollTrigger: { trigger: cat3Ref.current, start: "top 80%", end: "top 20%", scrub: 0.8 },
        }
      );

      // (An observer, not a ScrollTrigger: the page's pins above move these
      // walls after they are measured)
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            io.unobserve(en.target);
            gsap.to(en.target.querySelectorAll(".skill-rise"), {
              yPercent: 0,
              rotate: 0,
              duration: 1.1,
              ease: EASE,
              stagger: 0.05,
            });
          });
        },
        { rootMargin: "0px 0px -18% 0px" }
      );
      wallRefs.current.forEach((wall) => {
        if (!wall) return;
        gsap.set(wall.querySelectorAll(".skill-rise"), { yPercent: 110, rotate: 4 });
        io.observe(wall);
      });
      return () => io.disconnect();
    },
    { scope: containerRef }
  );

  // ─── Lighting a word: the card opens under it, inside the wall ───
  const open = (tier: number, skill: SkillItem, el: HTMLElement) => {
    window.clearTimeout(leaveTimer.current);
    const wall = wallRefs.current[tier];
    if (!wall) return;
    const w = wall.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const CARD = Math.min(320, w.width);
    const left = Math.max(0, Math.min(r.left - w.left, w.width - CARD));
    // Open upward when the word sits low on the screen
    const flip = r.bottom + 260 > window.innerHeight && r.top > 300;
    setActive(
      flip
        ? { tier, skill, left, bottom: w.bottom - r.top, flip }
        : { tier, skill, left, top: r.bottom - w.top, flip }
    );
  };
  const closeSoon = () => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setActive(null), 160);
  };
  const hold = () => window.clearTimeout(leaveTimer.current);
  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);
  // Touch: a tap anywhere outside the open word or its card closes it
  useEffect(() => {
    if (!active) return;
    const wall = wallRefs.current[active.tier];
    const onDown = (e: PointerEvent) => {
      if (!wall?.contains(e.target as Node)) setActive(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActive(null);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  const categoryRefs = [cat1Ref, cat2Ref, cat3Ref];

  return (
    <section
      ref={containerRef}
      id="skills-matrix"
      {...props}
      className={`relative w-full text-[#302c1a] select-none ${props.className || ""}`}
      style={{ backgroundColor: "#F9F6F0" }}
    >
      {/* Anchor for #skills navigation */}
      <div id="skills" className="absolute top-0 pointer-events-none" aria-hidden="true" />

      {SKILLS_DATA.map((cat, idx) => {
        const shipped = cat.skills.filter((sk) => evidence(sk.name).length > 0).length;
        return (
          <div
            key={cat.id}
            ref={categoryRefs[idx]}
            className="relative w-full min-h-screen px-6 sm:px-10 lg:px-[56px] py-20 lg:py-32 flex flex-col lg:flex-row lg:items-start justify-between gap-12 lg:gap-16 border-b border-[#302c1a]/10 last:border-b-0"
          >
            {/* ─── Left Column (Sticky Label) ─── */}
            <div className="lg:w-[240px] xl:w-[280px] shrink-0 lg:sticky lg:top-[140px] self-start">
              <span className="block text-[32px] md:text-[36px] leading-[0.79] indent-[-2px] text-[#302c1a] font-[helvetica,Arial,sans-serif]">
                ・
              </span>
              <div className="mt-2 text-[11px] font-mono tracking-[0.2em] uppercase text-[#302c1a]/60">
                {`0${idx + 1} / CATEGORY`}
              </div>
              <h2 className="mt-1 text-[24px] sm:text-[28px] font-bold font-mono tracking-[0.08em] uppercase text-[#302c1a]">
                {cat.label}
              </h2>
              <p className="mt-4 text-[13px] font-[helvetica,Arial,sans-serif] text-[#302c1a]/75 leading-[1.6] max-w-[240px]">
                {cat.description}
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                <span className="inline-block px-3 py-1 rounded-full border border-[#302c1a]/20 text-[10px] font-mono tracking-[0.15em] uppercase text-[#302c1a]/70">
                  {`${cat.skills.length} technologies`}
                </span>
                <span className="inline-block px-3 py-1 rounded-full bg-[#302c1a] text-[10px] font-mono tracking-[0.15em] uppercase text-[#f0efeb]">
                  {`${shipped} shipped in projects`}
                </span>
              </div>
              <p className="mt-6 hidden lg:block text-[10px] font-mono tracking-[0.18em] uppercase text-[#302c1a]/45">
                Point at a word for the receipts
              </p>
            </div>

            {/* ─── Right Column: the wall of words ─── */}
            <div
              ref={(el) => {
                wallRefs.current[idx] = el;
              }}
              className="relative flex-1 w-full max-w-[1100px] pr-4 sm:pr-12 md:pr-20 lg:pr-28"
              onPointerLeave={(e) => e.pointerType === "mouse" && closeSoon()}
            >
              <ul className="flex flex-wrap items-start gap-x-10 sm:gap-x-16 lg:gap-x-20 gap-y-8 sm:gap-y-12">
                {cat.skills.map((skill, sIdx) => {
                  const used = evidence(skill.name).length;
                  const on = active?.tier === idx && active.skill.name === skill.name;
                  const dim = active?.tier === idx && !on;
                  return (
                    <li key={skill.name} className="overflow-hidden pt-[0.08em]">
                      <button
                        type="button"
                        aria-expanded={on}
                        onPointerEnter={(e) => e.pointerType === "mouse" && open(idx, skill, e.currentTarget)}
                        onFocus={(e) => e.currentTarget.matches(":focus-visible") && open(idx, skill, e.currentTarget)}
                        onClick={(e) => (on ? setActive(null) : open(idx, skill, e.currentTarget))}
                        className="skill-rise group relative flex flex-col items-start text-left transition-opacity duration-300"
                        style={{ opacity: dim ? 0.18 : 1 }}
                      >
                        <span
                          className={`relative ${TIER_SIZE[idx]} leading-[0.84] tracking-[0.01em] uppercase text-[#302c1a]`}
                          style={{ fontFamily: "var(--font-six-caps)" }}
                        >
                          {/* highlighter band behind the lit word */}
                          <span
                            aria-hidden="true"
                            className="absolute left-[-0.12em] right-[-0.12em] bottom-[0.04em] h-[0.42em] bg-[var(--pal-secondary)] origin-left transition-transform duration-500"
                            style={{ transform: `scaleX(${on ? 1 : 0})`, transitionTimingFunction: "cubic-bezier(0.44,0.05,0.17,1)" }}
                          />
                          <span className="relative">{skill.name}</span>
                        </span>
                        {/* a quiet caption under the word: index and how many projects use it */}
                        <span className="mt-2 flex items-center gap-2 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-[#302c1a]/50">
                          <span>{`0${sIdx + 1}`}</span>
                          <span className="h-px w-4 bg-[#302c1a]/30" />
                          <span>{used ? `${used} project${used > 1 ? "s" : ""}` : "studied"}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* ─── The receipt card ─── */}
              {active?.tier === idx && (
                <SkillCard key={active.skill.name} active={active} onEnter={hold} onLeave={closeSoon} />
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
});

SkillsMatrixSection.displayName = "SkillsMatrixSection";

function SkillCard({ active, onEnter, onLeave }: { active: Active; onEnter: () => void; onLeave: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const used = evidence(active.skill.name);
  useGSAP(() => {
    gsap.fromTo(
      ref.current,
      { opacity: 0, y: active.flip ? 14 : -14, rotate: active.flip ? 2 : -2, scale: 0.94 },
      { opacity: 1, y: 0, rotate: 0, scale: 1, duration: 0.45, ease: EASE }
    );
  });
  return (
    <div
      ref={ref}
      onPointerEnter={onEnter}
      onPointerLeave={(e) => e.pointerType === "mouse" && onLeave()}
      className="absolute z-30 w-[min(320px,100%)] rounded-[14px] bg-[#302c1a] text-[#f0efeb] p-5 shadow-[0_24px_60px_rgba(48,44,26,0.28)]"
      style={{
        left: active.left,
        top: active.top,
        bottom: active.bottom,
        margin: active.flip ? "0 0 10px" : "10px 0 0",
        transformOrigin: active.flip ? "bottom left" : "top left",
      }}
    >
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase text-[#f0efeb]/60">
        <span>{active.skill.badge}</span>
        <span>{active.skill.tag}</span>
      </div>
      <p className="mt-2 text-[13px] font-bold uppercase leading-snug tracking-tight">{active.skill.highlight}</p>
      <div className="my-3 border-t border-dashed border-[#f0efeb]/25" />
      {used.length ? (
        <>
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#f0efeb]/60">
            {`Shipped in ${used.length} project${used.length > 1 ? "s" : ""}`}
          </span>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {used.map((p) => (
              <li key={p.slug}>
                <a
                  href={projectHref(p.slug)}
                  onClick={(e) => {
                    e.preventDefault();
                    curtainNavigate(projectHref(p.slug), e.currentTarget);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#f0efeb]/25 px-2.5 py-1 text-[11px] font-mono uppercase tracking-[0.08em] transition-colors hover:border-transparent hover:bg-[var(--acc)] hover:text-[var(--abg)]"
                  style={{ "--acc": p.theme.accent, "--abg": p.theme.bg } as React.CSSProperties}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.theme.accent }} />
                  {p.name}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#f0efeb]/60">
          Studied and practised — not in a project on this site yet
        </span>
      )}
    </div>
  );
}

export default SkillsMatrixSection;
