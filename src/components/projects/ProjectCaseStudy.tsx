"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import BounceLine from "@/components/dom/BounceLine";
import ProjectMotif from "@/components/projects/ProjectMotif";
import { PROJECTS, getNextProject, getProject, projectHref } from "@/data/projects";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const SIX_CAPS = { fontFamily: "var(--font-six-caps)" } as const;

/** GitHub URL for a file or directory in the repo's default branch */
const repoPath = (repo: string, path: string) =>
  `${repo}/${/\.[a-z0-9]+$/i.test(path) ? "blob" : "tree"}/main/${path}`;

/** Splits "822,775" / "21.9ms" / "85/86" into an animatable number + affixes */
const parseCount = (value: string) => {
  const m = value.match(/^([^0-9]*)([0-9][0-9,]*\.?[0-9]*)(.*)$/);
  if (!m || value.includes("/") || value.includes("–")) return null;
  const raw = m[2].replace(/,/g, "");
  return { prefix: m[1], num: parseFloat(raw), decimals: raw.includes(".") ? raw.split(".")[1].length : 0, comma: m[2].includes(","), suffix: m[3] };
};

/**
 * ProjectCaseStudy — the /projects/[slug] page.
 *
 * Same design language as the rest of the site (Six Caps display type,
 * BounceLines, mono labels, masked reveals) but every page is re-themed from
 * the project's own palette and carries its signature motif.
 */
export default function ProjectCaseStudy({ slug }: { slug: string }) {
  const project = getProject(slug)!;
  const next = getNextProject(slug);
  const t = project.theme;
  const rootRef = useRef<HTMLElement>(null);
  const lenis = useLenis();

  // Always start a case study at the top (Lenis keeps its own scroll target)
  useEffect(() => {
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [lenis, slug]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const q = gsap.utils.selector(root);

      // ── Hero entrance ──
      gsap.from(q(".cs-char"), { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.045, delay: 0.15 });
      gsap.from(q(".cs-hero-fade"), { y: 24, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.45 });
      gsap.from(q(".cs-motif"), { scale: 0.85, opacity: 0, rotate: -4, duration: 1.4, ease: "expo.out", delay: 0.3 });

      // ── Brief: words light up as you read ──
      gsap.fromTo(
        q(".cs-word"),
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: q(".cs-brief")[0], start: "top 75%", end: "bottom 55%", scrub: true },
        }
      );

      // ── Generic reveals ──
      ScrollTrigger.batch(q(".cs-reveal"), {
        start: "top 88%",
        once: true,
        onEnter: (els) => gsap.from(els, { y: 48, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 }),
      });

      // ── Numbers count up ──
      q(".cs-count").forEach((el) => {
        const parsed = parseCount(el.dataset.value || "");
        if (!parsed) return;
        const counter = { v: 0 };
        const render = () => {
          const n = counter.v.toFixed(parsed.decimals);
          const withComma = parsed.comma ? Number(n).toLocaleString("en-US", { minimumFractionDigits: parsed.decimals }) : n;
          el.textContent = `${parsed.prefix}${withComma}${parsed.suffix}`;
        };
        render();
        gsap.to(counter, {
          v: parsed.num,
          duration: 1.8,
          ease: "power3.out",
          onUpdate: render,
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      // ── How it works: horizontal pinned run on desktop, drawn timeline on phones ──
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const section = q(".cs-steps")[0];
        const track = q(".cs-steps-track")[0];
        if (!section || !track) return;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        gsap.fromTo(
          q(".cs-steps-progress"),
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top top", end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true },
          }
        );
      });
      mm.add("(max-width: 767px)", () => {
        gsap.fromTo(
          q(".cs-steps-line"),
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: q(".cs-steps")[0], start: "top 70%", end: "bottom 70%", scrub: true } }
        );
      });

      // Pins add scroll distance after other triggers (e.g. the logo's) were
      // measured; client-side navigation has no load event to re-measure them
      const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());

      return () => {
        cancelAnimationFrame(refreshId);
        mm.revert();
      };
    },
    { scope: rootRef, dependencies: [slug] }
  );

  const stackFlat = project.stack.flatMap((g) => g.items);
  const words = project.summary.split(" ");
  const total = String(PROJECTS.length).padStart(2, "0");

  return (
    <main
      ref={rootRef}
      className="relative w-full min-h-screen overflow-x-clip select-none"
      style={{ backgroundColor: t.bg, color: t.ink }}
    >
      <HeaderLogo ink={t.ink} />

      {/* ══════════ HERO ══════════ */}
      <section className="relative w-full min-h-screen px-6 sm:px-10 md:pl-[56px] md:pr-[150px] pt-[110px] md:pt-[120px] pb-16 overflow-hidden">
        {/* Ghost index watermark */}
        <span
          className="pointer-events-none absolute -bottom-[0.18em] right-[2vw] text-[60vw] md:text-[42vw] leading-none opacity-[0.05]"
          style={{ ...SIX_CAPS, color: t.ink }}
          aria-hidden="true"
        >
          {project.index}
        </span>

        <div className="cs-hero-fade relative z-10 flex items-center justify-between gap-4 font-mono text-[10px] md:text-[11px] tracking-[0.25em] uppercase" style={{ color: t.muted }}>
          <Link href="/" className="hover:opacity-60 transition-opacity">← HOME</Link>
          <span>
            ・ CASE FILE {project.index} / {total}
          </span>
        </div>

        <div className="relative z-10 mt-10 md:mt-16 grid md:grid-cols-[1.15fr_0.85fr] gap-10 md:gap-6 items-center">
          <div>
            <p className="cs-hero-fade font-mono text-[11px] md:text-[12px] tracking-[0.25em] uppercase" style={{ color: t.accent }}>
              ● {project.category}
            </p>
            <div className="relative mt-6">
              <BounceLine width={900} origin="left" strokeColor={t.ink} delay={0.2} />
              <h1
                className="uppercase leading-[0.8] pt-4 pb-[0.06em] text-[clamp(6.5rem,24vw,24rem)] md:text-[clamp(7rem,15vw,19rem)] tracking-[-0.005em] overflow-hidden"
                style={SIX_CAPS}
                aria-label={project.name}
              >
                {project.name.split("").map((c, i) => (
                  <span key={i} className="cs-char inline-block" aria-hidden="true">
                    {c === " " ? " " : c}
                  </span>
                ))}
              </h1>
            </div>
            <p className="cs-hero-fade mt-6 max-w-[34ch] text-[clamp(1.25rem,2.2vw,1.9rem)] leading-[1.2] font-[helvetica,Arial,sans-serif] font-medium">
              {project.tagline}
            </p>
          </div>

          <div className="cs-motif relative mx-auto w-full max-w-[520px] aspect-square">
            <div className="absolute inset-[6%] rounded-full blur-3xl opacity-25" style={{ backgroundColor: t.accent }} aria-hidden="true" />
            <ProjectMotif kind={project.motif} theme={t} className="relative" title={`${project.name} illustration`} />
          </div>
        </div>

        {/* Meta strip */}
        <dl className="relative z-10 mt-12 md:mt-16 grid grid-cols-2 md:grid-cols-4 border-t" style={{ borderColor: `${t.ink}26` }}>
          {[
            ["TIMELINE", project.timeline],
            ["BUILT", project.team],
            ["STATUS", project.status.split(" — ")[0]],
            ["CORE STACK", project.stack[0].items.slice(0, 3).join(" · ")],
          ].map(([k, v]) => (
            <div key={k} className="cs-hero-fade py-5 pr-4 border-b md:border-b-0" style={{ borderColor: `${t.ink}1a` }}>
              <dt className="font-mono text-[10px] tracking-[0.25em]" style={{ color: t.muted }}>{k}</dt>
              <dd className="mt-2 text-[13px] md:text-[15px] font-[helvetica,Arial,sans-serif] font-semibold uppercase tracking-[0.02em] leading-snug">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ══════════ STACK MARQUEE ══════════ */}
      <div className="relative w-full overflow-hidden py-4 md:py-5" style={{ backgroundColor: t.accent, color: t.dark ? t.bg : t.surface }} aria-hidden="true">
        <div className="cs-marquee flex w-max whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0">
              {[...stackFlat, ...stackFlat].map((item, i) => (
                <span key={`${dup}-${i}`} className="px-6 md:px-8 text-[clamp(2.4rem,5vw,4.5rem)] leading-none uppercase" style={SIX_CAPS}>
                  {item} <span className="pl-6 md:pl-8 opacity-60">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ══════════ BRIEF + PROBLEM ══════════ */}
      <section className="cs-brief relative w-full px-6 sm:px-10 md:pl-[56px] md:pr-[150px] py-24 md:py-40 grid md:grid-cols-[220px_1fr] gap-8 md:gap-16">
        <SectionLabel color={t.muted}>THE BRIEF</SectionLabel>
        <div>
          <p className="text-[clamp(1.6rem,3.4vw,3.2rem)] leading-[1.15] font-[helvetica,Arial,sans-serif] font-medium tracking-[-0.01em]">
            {words.map((w, i) => (
              <span key={i} className="cs-word">{w} </span>
            ))}
          </p>
          <blockquote className="cs-reveal mt-16 md:mt-24 relative pl-6 md:pl-10 border-l-4" style={{ borderColor: t.accent }}>
            <span className="block font-mono text-[10px] tracking-[0.25em] uppercase" style={{ color: t.accent }}>THE PROBLEM</span>
            <p className="mt-4 text-[clamp(2.4rem,5vw,4.8rem)] leading-[0.95] uppercase" style={SIX_CAPS}>
              {project.problem}
            </p>
          </blockquote>
        </div>
      </section>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <section className="cs-steps relative w-full md:h-screen overflow-hidden flex flex-col justify-center py-20 md:py-0" style={{ backgroundColor: t.surface }}>
        <div className="px-6 sm:px-10 md:pl-[56px] md:pr-[150px] flex items-end justify-between gap-6">
          <h2 className="text-[clamp(3.5rem,8vw,8rem)] leading-[0.85] uppercase" style={SIX_CAPS}>HOW IT WORKS</h2>
          <span className="hidden md:block font-mono text-[11px] tracking-[0.25em] pb-3" style={{ color: t.muted }}>
            {String(project.steps.length).padStart(2, "0")} STEPS · SCROLL →
          </span>
        </div>
        {/* desktop progress rail */}
        <div className="hidden md:block mx-[56px] mr-[150px] mt-8 h-[2px] relative" style={{ backgroundColor: `${t.ink}1f` }}>
          <div className="cs-steps-progress absolute inset-0 origin-left" style={{ backgroundColor: t.accent }} />
        </div>

        <div className="relative mt-10 md:mt-12">
          {/* mobile timeline line */}
          <div className="md:hidden absolute left-[34px] top-0 bottom-0 w-[2px]" style={{ backgroundColor: `${t.ink}1f` }}>
            <div className="cs-steps-line absolute inset-0 origin-top" style={{ backgroundColor: t.accent }} />
          </div>
          <ol className="cs-steps-track flex flex-col md:flex-row gap-10 md:gap-8 px-6 sm:px-10 md:pl-[56px] md:pr-[150px] md:w-max">
            {project.steps.map((step, i) => (
              <li key={i} className="relative pl-14 md:pl-0 md:w-[min(400px,32vw)] md:shrink-0">
                <span
                  className="absolute left-0 md:static md:block text-[64px] md:text-[clamp(7rem,11vw,11rem)] leading-[0.8]"
                  style={{ ...SIX_CAPS, color: t.accent }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="md:mt-6 text-[20px] md:text-[24px] font-[helvetica,Arial,sans-serif] font-bold uppercase tracking-[0.01em]">{step.title}</h3>
                <p className="mt-3 text-[15px] md:text-[16px] leading-[1.6] font-[helvetica,Arial,sans-serif] max-w-[38ch]" style={{ color: t.muted }}>
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ══════════ NUMBERS ══════════ */}
      {project.numbers.length > 0 && (
        <section className="relative w-full px-6 sm:px-10 md:pl-[56px] md:pr-[150px] py-24 md:py-36">
          <SectionLabel color={t.muted}>BY THE NUMBERS</SectionLabel>
          <div className={`mt-10 grid grid-cols-1 sm:grid-cols-2 ${project.numbers.length > 3 ? "lg:grid-cols-3" : "lg:grid-cols-3"} border-t`} style={{ borderColor: `${t.ink}26` }}>
            {project.numbers.map((n, i) => (
              <div key={i} className="cs-reveal py-8 md:py-10 pr-6 border-b" style={{ borderColor: `${t.ink}1a` }}>
                <span className="cs-count block text-[clamp(5rem,10vw,9rem)] leading-[0.8]" style={{ ...SIX_CAPS, color: t.accent }} data-value={n.value}>
                  {n.value}
                </span>
                <span className="mt-4 block text-[14px] md:text-[15px] font-[helvetica,Arial,sans-serif] font-semibold uppercase tracking-[0.02em]">{n.label}</span>
                {n.note && <span className="mt-1 block font-mono text-[10px] tracking-[0.15em] uppercase" style={{ color: t.muted }}>{n.note}</span>}
              </div>
            ))}
          </div>
          <p className="mt-6 font-mono text-[10px] tracking-[0.15em] uppercase" style={{ color: t.muted }}>
            ・ Figures as stated in the project repository.
          </p>
        </section>
      )}

      {/* ══════════ FEATURES ══════════ */}
      <section className="relative w-full px-6 sm:px-10 md:pl-[56px] md:pr-[150px] pb-24 md:pb-36 pt-8">
        <div className="flex items-end justify-between gap-6 border-b pb-6" style={{ borderColor: `${t.ink}26` }}>
          <h2 className="text-[clamp(3.5rem,8vw,8rem)] leading-[0.85] uppercase" style={SIX_CAPS}>WHAT IT DOES</h2>
          <span className="font-mono text-[11px] tracking-[0.25em] pb-2" style={{ color: t.muted }}>{String(project.features.length).padStart(2, "0")} FEATURES</span>
        </div>
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {project.features.map((f, i) => (
            <article
              key={i}
              className="cs-reveal group relative rounded-[14px] p-6 md:p-7 min-h-[200px] flex flex-col justify-between overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-1.5"
              style={{ backgroundColor: t.surface, boxShadow: `inset 0 0 0 1px ${t.ink}14` }}
            >
              <span
                className="absolute -right-2 -bottom-6 text-[150px] leading-none opacity-[0.07] transition-opacity duration-500 group-hover:opacity-[0.16]"
                style={{ ...SIX_CAPS, color: t.accent }}
                aria-hidden="true"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="relative font-mono text-[10px] tracking-[0.25em]" style={{ color: t.accent }}>● {String(i + 1).padStart(2, "0")}</span>
              <div className="relative mt-10">
                <h3 className="text-[20px] md:text-[22px] font-[helvetica,Arial,sans-serif] font-bold uppercase leading-tight">{f.title}</h3>
                <p className="mt-2 text-[14px] md:text-[15px] leading-[1.55] font-[helvetica,Arial,sans-serif]" style={{ color: t.muted }}>{f.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ══════════ UNDER THE HOOD ══════════ */}
      <section data-logo-ink={t.bg} className="relative w-full px-6 sm:px-10 md:pl-[56px] md:pr-[150px] py-24 md:py-36" style={{ backgroundColor: t.ink, color: t.bg }}>
        <SectionLabel color={`${t.bg}99`}>UNDER THE HOOD</SectionLabel>
        <div className="mt-10">
          {project.highlights.map((h, i) => (
            <div key={i} className="cs-reveal grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-4 md:gap-12 py-8 md:py-10 border-t" style={{ borderColor: `${t.bg}26` }}>
              <h3 className="text-[clamp(2.6rem,4.6vw,4.4rem)] leading-[0.9] uppercase" style={SIX_CAPS}>{h.title}</h3>
              <div>
                <p className="text-[15px] md:text-[17px] leading-[1.6] font-[helvetica,Arial,sans-serif]" style={{ color: `${t.bg}cc` }}>{h.body}</p>
                {h.file && (
                  <a
                    href={repoPath(project.repo, h.file)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[11px] tracking-[0.04em] transition-colors hover:opacity-80"
                    style={{ backgroundColor: `${t.bg}14`, color: t.dark ? t.bg : t.accent }}
                  >
                    {h.file} ↗
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ STACK + STATUS ══════════ */}
      <section className="relative w-full px-6 sm:px-10 md:pl-[56px] md:pr-[150px] py-24 md:py-36 grid lg:grid-cols-[1fr_0.9fr] gap-16">
        <div>
          <SectionLabel color={t.muted}>BUILT WITH</SectionLabel>
          <div className="mt-8 grid sm:grid-cols-2 gap-8">
            {project.stack.map((g) => (
              <div key={g.group} className="cs-reveal">
                <span className="font-mono text-[10px] tracking-[0.25em] uppercase" style={{ color: t.accent }}>{g.group}</span>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {g.items.map((it) => (
                    <li key={it} className="rounded-full px-3 py-1.5 text-[12px] font-[helvetica,Arial,sans-serif] font-semibold uppercase tracking-[0.03em]" style={{ boxShadow: `inset 0 0 0 1px ${t.ink}33` }}>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="cs-reveal rounded-[18px] p-7 md:p-9 flex flex-col justify-between gap-10" style={{ backgroundColor: t.accent, color: t.dark ? t.bg : t.surface }}>
          <div>
            <span className="font-mono text-[10px] tracking-[0.25em] uppercase opacity-80">● STATUS</span>
            <p className="mt-4 text-[clamp(2.4rem,4.4vw,3.8rem)] leading-[0.92] uppercase" style={SIX_CAPS}>{project.status}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 font-mono text-[12px] tracking-[0.12em] uppercase transition-transform duration-300 hover:-translate-y-0.5"
              style={{ backgroundColor: t.dark ? t.bg : t.ink, color: t.dark ? t.ink : t.surface }}
            >
              VIEW ON GITHUB ↗
            </a>
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full px-5 py-3 font-mono text-[12px] tracking-[0.12em] uppercase transition-transform duration-300 hover:-translate-y-0.5"
                style={{ boxShadow: `inset 0 0 0 1.5px currentColor` }}
              >
                LIVE DEMO ↗
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ══════════ NEXT PROJECT ══════════ */}
      <Link
        href={projectHref(next.slug)}
        data-logo-ink={next.theme.ink}
        className="group relative block w-full overflow-hidden px-6 sm:px-10 md:pl-[56px] md:pr-[150px] pt-16 pb-12 md:pt-24 md:pb-16"
        style={{ backgroundColor: next.theme.bg, color: next.theme.ink }}
      >
        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] md:text-[11px] tracking-[0.25em] uppercase" style={{ color: next.theme.muted }}>
          <span>・ NEXT CASE FILE {next.index}</span>
          <span className="transition-transform duration-500 group-hover:translate-x-2">→</span>
        </div>
        <div className="relative z-10 mt-6 flex items-end justify-between gap-6">
          <span
            className="block text-[clamp(6rem,22vw,22rem)] leading-[0.78] uppercase transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-x-3"
            style={SIX_CAPS}
          >
            {next.name}
          </span>
          <span className="hidden md:block w-[clamp(140px,18vw,260px)] aspect-square shrink-0 transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-110 group-hover:-rotate-3">
            <ProjectMotif kind={next.motif} theme={next.theme} />
          </span>
        </div>
        <p className="relative z-10 mt-6 max-w-[40ch] text-[15px] md:text-[17px] font-[helvetica,Arial,sans-serif]" style={{ color: next.theme.muted }}>
          {next.tagline}
        </p>
      </Link>

      <footer data-logo-ink={next.theme.ink} className="w-full px-6 sm:px-10 md:pl-[56px] md:pr-[150px] py-8 flex flex-col sm:flex-row gap-3 justify-between font-mono text-[10px] tracking-[0.2em] uppercase" style={{ backgroundColor: next.theme.bg, color: next.theme.muted }}>
        <span>VISHWAS K ・ PORTFOLIO 2026</span>
        <Link href="/" className="hover:opacity-60 transition-opacity">RETURN TO HOME ↑</Link>
      </footer>
    </main>
  );
}

function SectionLabel({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <div className="flex items-start gap-1.5 font-[helvetica,Arial,sans-serif]" style={{ color }}>
      <span className="text-[28px] leading-[0.79]">・</span>
      <span className="text-[11px] md:text-[12px] font-bold tracking-[0.12em] uppercase pt-[3px]">{children}</span>
    </div>
  );
}
