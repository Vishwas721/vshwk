"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { useUIStore } from "@/store/useUIStore";
import { PROJECTS, projectHref } from "@/data/projects";
import { curtainNavigate } from "@/components/layout/PageCurtain";
import { EASE_BEZIER } from "@/lib/motion";

/** Checks run against the missing page, in the order a verifier would */
const CHECKS = [
  { k: "URL", v: "no route" },
  { k: "DOM", v: "nothing rendered" },
  { k: "ARIA", v: "no landmarks" },
  { k: "Network", v: "404" },
];

/**
 * 404 — "this step couldn't be verified".
 *
 * The 4s are loose type you can throw around (they spring home); the 0 is a
 * turntable still spinning with nothing on it. A verifier's log lists the
 * failed checks for the path that was asked for, and the ways out: home,
 * the work, or a random project.
 */
export default function NotFoundView() {
  const path = usePathname();
  const ready = useUIStore((s) => s.isPageReady);
  const stageRef = useRef<HTMLDivElement>(null);

  const rise = (i: number) => ({
    initial: { y: 80, opacity: 0, rotate: i % 2 ? -8 : 8 },
    animate: ready ? { y: 0, opacity: 1, rotate: 0 } : undefined,
    transition: { duration: 1.1, ease: EASE_BEZIER, delay: 0.1 + i * 0.12 },
  });

  const randomProject = (e: React.MouseEvent<HTMLButtonElement>) => {
    const p = PROJECTS[Math.floor(Math.random() * PROJECTS.length)];
    curtainNavigate(projectHref(p.slug), e.currentTarget);
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#f0efeb] text-[#302c1a]">
      <HeaderLogo />

      <div className="relative z-10 flex min-h-screen flex-col justify-between pl-6 pr-6 sm:pl-10 sm:pr-10 lg:pl-[56px] md:pr-[150px] pt-[110px] pb-10">
        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase">
          <span className="text-xl leading-none">・</span>
          <span>Error 404 · Not found</span>
        </div>

        {/* ─── 4 · turntable · 4 ─── */}
        <div ref={stageRef} className="relative flex items-center justify-center select-none py-6">
          {["4", "0", "4"].map((d, i) => (
            <span key={i} className="block px-[1vw]">
              <motion.span {...rise(i)} className="block">
                {d === "0" ? (
                  <Turntable />
                ) : (
                  <motion.span
                    drag
                    dragConstraints={stageRef}
                    dragElastic={0.6}
                    dragSnapToOrigin
                    whileDrag={{ scale: 1.08, rotate: i === 0 ? -10 : 10 }}
                    whileHover={{ rotate: i === 0 ? -4 : 4 }}
                    className="block cursor-grab active:cursor-grabbing text-[clamp(10rem,36vw,34rem)] leading-[0.8] text-[var(--pal-ink)] touch-none"
                    style={{ fontFamily: "var(--font-six-caps)" }}
                  >
                    {d}
                  </motion.span>
                )}
              </motion.span>
            </span>
          ))}
        </div>

        {/* ─── The verifier's log + ways out ─── */}
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h1
              className="text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.88] uppercase"
              style={{ fontFamily: "var(--font-six-caps)" }}
            >
              This step couldn&apos;t be verified.
            </h1>
            <ul className="mt-5 max-w-[460px] font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.08em]">
              <li className="flex gap-3 border-b border-dashed border-[#302c1a]/25 py-1.5 text-[#302c1a]/60">
                <span className="w-20 shrink-0">Asked for</span>
                <span className="truncate normal-case">{path}</span>
              </li>
              {CHECKS.map((c, i) => (
                <motion.li
                  key={c.k}
                  initial={{ opacity: 0, x: -12 }}
                  animate={ready ? { opacity: 1, x: 0 } : undefined}
                  transition={{ delay: 0.7 + i * 0.18, duration: 0.5, ease: EASE_BEZIER }}
                  className="flex gap-3 border-b border-dashed border-[#302c1a]/25 py-1.5"
                >
                  <span className="w-20 shrink-0">{c.k}</span>
                  <span className="flex-1 text-[#302c1a]/60">{c.v}</span>
                  <span className="font-bold text-[var(--pal-card-ink)]">✕ fail</span>
                </motion.li>
              ))}
            </ul>
            <p className="mt-4 max-w-[460px] text-[13px] leading-relaxed text-[#302c1a]/75">
              Only proven steps make it onto this site, and this one isn&apos;t one of them. The link may be old, or
              mistyped.
            </p>
          </div>

          <nav className="flex flex-col items-start md:items-end gap-3" aria-label="Ways out">
            <Link
              href="/"
              className="group inline-flex items-center gap-3 rounded-full bg-[#302c1a] px-6 py-3 font-mono text-[12px] uppercase tracking-[0.18em] text-[#f0efeb] transition-colors hover:bg-[var(--pal-primary)]"
            >
              Back to the start
              <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
            <Link
              href="/#projects"
              className="font-mono text-[11px] uppercase tracking-[0.18em] underline underline-offset-4 hover:text-[var(--pal-card-ink)]"
            >
              See the selected work
            </Link>
            <button
              type="button"
              onClick={randomProject}
              className="font-mono text-[11px] uppercase tracking-[0.18em] underline underline-offset-4 hover:text-[var(--pal-card-ink)]"
            >
              Open a random project ↻
            </button>
          </nav>
        </div>
      </div>
    </main>
  );
}

/** The 0: a turntable still spinning, nothing on it */
function Turntable() {
  return (
    <span className="relative block h-[clamp(8.5rem,29vw,27rem)] w-[clamp(8.5rem,29vw,27rem)]" aria-label="0">
      <span className="nf-spin absolute inset-0 rounded-full bg-[var(--pal-primary)]">
        {/* grooves */}
        {[0.86, 0.72, 0.58].map((s) => (
          <span
            key={s}
            className="absolute rounded-full border border-white/25"
            style={{ inset: `${((1 - s) / 2) * 100}%` }}
          />
        ))}
        {/* tick marks round the rim */}
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2"
            style={{ transform: `rotate(${i * 15}deg)` }}
          >
            <span className="block h-[5%] w-full bg-white/60" />
          </span>
        ))}
        {/* label */}
        <span className="absolute inset-[34%] flex items-center justify-center rounded-full bg-[var(--pal-secondary)]">
          <span className="text-[clamp(2rem,6vw,5rem)] leading-none text-[var(--pal-ink)]" style={{ fontFamily: "var(--font-six-caps)" }}>
            ?
          </span>
        </span>
      </span>
    </span>
  );
}
