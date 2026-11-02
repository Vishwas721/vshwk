"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { fraktur, playfair, caslon, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* FreelanceHub — "The Freelance Gazette". Newsprint, blackletter masthead,
   columns, classifieds and a bid ticker. */

const N = {
  paper: "#F1ECDF",
  ink: "#1A1714",
  grey: "#5E574C",
  rule: "#1A1714",
  red: "#A4161A",
  mustard: "#E8A317",
};
const MAST = { fontFamily: "var(--f-fraktur), serif" };
const HEAD = { fontFamily: "var(--f-playfair), Georgia, serif" };
const BODY = { fontFamily: "var(--f-caslon), Georgia, serif" };

// Illustrative bid ticker
const TICKER = ["LOGO DESIGN ₹4,500 ▲", "REACT DASHBOARD ₹22,000 ▲", "LANDING PAGE ₹9,000 ▼", "API INTEGRATION ₹16,000 ▲", "MOBILE APP ₹48,000 ▲", "COPYWRITING ₹3,200 ▼", "DATA SCRAPER ₹7,500 ▲"];

export default function FreelancehubCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".fh-mast"), { scaleY: 0, transformOrigin: "top", duration: 0.9, ease: "power4.out", delay: 0.15 });
      gsap.from(q(".fh-in"), { opacity: 0, y: 16, duration: 0.8, ease: "power3.out", stagger: 0.06, delay: 0.4 });
      q(".fh-col").forEach((el) => {
        gsap.from(el, { opacity: 0, y: 30, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
      return refreshAfterPins();
    },
    { scope: root }
  );

  return (
    <main
      ref={root}
      className={`${fontVars(fraktur, playfair, caslon)} relative min-h-screen w-full overflow-x-clip`}
      style={{ backgroundColor: N.paper, color: N.ink, ...BODY, backgroundImage: "radial-gradient(rgba(26,23,20,0.06) 0.6px, transparent 0.8px)", backgroundSize: "4px 4px" }}
    >
      <HeaderLogo ink={N.ink} />

      <div className="mx-auto max-w-[1240px] px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pt-[96px]">
        {/* ── Masthead ── */}
        <header>
          <div className="fh-in flex flex-wrap justify-between gap-2 border-b py-2 text-[11px] uppercase tracking-[0.18em]" style={{ borderColor: N.rule }}>
            <span>Vol. IX · No. {project.index}</span>
            <span>{project.timeline} Edition</span>
            <span>Price: one winning bid</span>
          </div>
          <h1 className="fh-mast py-3 text-center text-[clamp(3rem,11vw,8.5rem)] leading-[0.95]" style={MAST}>The Freelance Gazette</h1>
          <div className="fh-in border-y-[3px] border-double py-2 text-center text-[12px] uppercase tracking-[0.3em]" style={{ borderColor: N.rule }}>
            “All the bids that are fit to accept” · Page {project.index} of {pad2(total)}
          </div>
        </header>

        {/* ── Ticker ── */}
        <div className="mt-3 overflow-hidden border-b py-2" style={{ borderColor: N.rule }} aria-hidden="true">
          <div className="fh-ticker flex w-max whitespace-nowrap text-[13px] font-bold tracking-[0.08em]">
            {[0, 1].map((d) => (
              <div key={d} className="flex shrink-0">
                {TICKER.map((t, i) => (
                  <span key={i} className="px-6" style={{ color: t.endsWith("▲") ? "#14532d" : N.red }}>{t}</span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ── Front page ── */}
        <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
          <article>
            <p className="fh-in text-[12px] font-bold uppercase tracking-[0.2em]" style={{ color: N.red }}>Exclusive · Marketplace</p>
            <h2 className="fh-in mt-2 text-[clamp(2.4rem,5.6vw,4.8rem)] font-black leading-[0.98]" style={HEAD}>
              {project.name}: clients post, freelancers bid — and nothing drifts apart
            </h2>
            <p className="fh-in mt-4 text-[clamp(1.1rem,1.8vw,1.4rem)] italic leading-[1.4]" style={{ ...HEAD, color: N.grey }}>{project.tagline}</p>
            <div className="fh-in mt-6 border-t pt-4 text-[12px] uppercase tracking-[0.15em]" style={{ borderColor: N.rule }}>By Vishwas K · {project.team}</div>
            <div className="fh-in mt-6 text-[16.5px] leading-[1.65] [column-gap:2rem] sm:columns-2">
              <p className="first-letter:float-left first-letter:mr-2 first-letter:text-[64px] first-letter:font-black first-letter:leading-[0.8]" style={{ textAlign: "justify", hyphens: "auto" }}>
                {project.summary}
              </p>
              <p className="mt-4" style={{ textAlign: "justify", hyphens: "auto" }}>
                Under the hood, every acceptance is a single database transaction: the winning bid is accepted, the rest are rejected, the project is assigned and everyone is notified — or none of it happens. Deliverables move through upload, review and approval the same way.
              </p>
            </div>
          </article>

          {/* engraving-style illustration */}
          <figure className="fh-in border p-3" style={{ borderColor: N.rule }}>
            <svg viewBox="0 0 240 240" className="w-full" aria-hidden="true">
              <defs>
                <pattern id="fh-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="4" stroke={N.ink} strokeWidth="1.2" />
                </pattern>
              </defs>
              <rect width="240" height="240" fill={N.paper} />
              <rect x="40" y="170" width="160" height="26" fill="url(#fh-hatch)" stroke={N.ink} strokeWidth="2" />
              <g transform="rotate(-32 120 110)">
                <rect x="70" y="80" width="100" height="44" rx="6" fill="url(#fh-hatch)" stroke={N.ink} strokeWidth="2.5" />
                <rect x="112" y="124" width="16" height="80" fill={N.ink} />
              </g>
              <path d="M150 160 l14 -14 M162 172 l18 -6 M140 150 l4 -18" stroke={N.ink} strokeWidth="2" />
            </svg>
            <figcaption className="mt-2 text-[12px] italic leading-snug" style={{ color: N.grey }}>
              Going, going, gone: one transaction accepts the winner and rejects every other bid.
            </figcaption>
          </figure>
        </section>

        {/* ── Process + opinion ── */}
        <section className="mt-14 grid gap-10 border-t-[3px] border-double pt-8 lg:grid-cols-[1.2fr_0.8fr]" style={{ borderColor: N.rule }}>
          <div className="fh-col">
            <h3 className="text-[28px] font-black leading-tight" style={HEAD}>The process, explained</h3>
            <ol className="mt-4 space-y-5">
              {project.steps.map((s, i) => (
                <li key={i} className="grid grid-cols-[48px_1fr] gap-3 border-b pb-4" style={{ borderColor: `${N.rule}33` }}>
                  <span className="text-[40px] font-black leading-none" style={{ ...HEAD, color: N.red }}>{i + 1}.</span>
                  <div>
                    <h4 className="text-[19px] font-bold" style={HEAD}>{s.title}</h4>
                    <p className="mt-1 text-[15.5px] leading-[1.6]">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <aside className="fh-col border-l-0 lg:border-l lg:pl-10" style={{ borderColor: N.rule }}>
            <p className="text-[12px] font-bold uppercase tracking-[0.2em]" style={{ color: N.red }}>Opinion</p>
            <blockquote className="mt-3 text-[clamp(1.6rem,2.6vw,2.2rem)] italic leading-[1.25]" style={HEAD}>
              “{project.problem}”
            </blockquote>
            <p className="mt-4 text-[13px] uppercase tracking-[0.15em]" style={{ color: N.grey }}>— The editors</p>
            <div className="mt-8 border p-4 text-center" style={{ borderColor: N.rule, backgroundColor: N.mustard }}>
              <span className="block text-[13px] font-bold uppercase tracking-[0.2em]">Status report</span>
              <span className="mt-1 block text-[18px] font-bold" style={HEAD}>{project.status}</span>
            </div>
          </aside>
        </section>

        {/* ── Classifieds ── */}
        <section className="mt-14 border-t-[3px] border-double pt-8" style={{ borderColor: N.rule }}>
          <h3 className="text-center text-[clamp(2.2rem,5vw,3.6rem)] leading-none" style={MAST}>Classifieds</h3>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {project.features.map((f, i) => (
              <div key={i} className="fh-col border-2 p-4" style={{ borderColor: N.ink, backgroundColor: i === 1 ? N.ink : "transparent", color: i === 1 ? N.paper : N.ink }}>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em]">{["Wanted", "For hire", "Notice", "Available"][i % 4]}</span>
                <h4 className="mt-2 text-[22px] font-black uppercase leading-tight" style={HEAD}>{f.title}</h4>
                <p className="mt-2 text-[14px] leading-[1.5]">{f.body}</p>
                <p className="mt-3 text-[11px] uppercase tracking-[0.15em] opacity-70">Box {pad2(i + 11)} · apply within</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Technical desk + market ── */}
        <section className="mt-14 grid gap-10 border-t-[3px] border-double pt-8 lg:grid-cols-2" style={{ borderColor: N.rule }}>
          <div className="fh-col">
            <p className="text-[12px] font-bold uppercase tracking-[0.2em]" style={{ color: N.red }}>From the technical desk</p>
            {project.highlights.map((h, i) => (
              <article key={i} className="mt-5 border-b pb-5" style={{ borderColor: `${N.rule}33` }}>
                <h4 className="text-[24px] font-black leading-tight" style={HEAD}>{h.title}</h4>
                <p className="mt-2 text-[15.5px] leading-[1.6]">{h.body}</p>
                {h.file && <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[13px] italic underline underline-offset-4">Source: {h.file} ↗</a>}
              </article>
            ))}
          </div>
          <div className="fh-col">
            <p className="text-[12px] font-bold uppercase tracking-[0.2em]" style={{ color: N.red }}>Market listings · the stack</p>
            <table className="mt-4 w-full text-[14px]">
              <thead>
                <tr className="border-b-2 text-left text-[11px] uppercase tracking-[0.15em]" style={{ borderColor: N.ink }}>
                  <th className="py-2">Listing</th><th className="py-2">Sector</th><th className="py-2 text-right">Chg.</th>
                </tr>
              </thead>
              <tbody>
                {project.stack.flatMap((g) => g.items.map((it) => [g.group, it] as const)).map(([g, it], i) => (
                  <tr key={`${g}${it}`} className="border-b" style={{ borderColor: `${N.rule}26` }}>
                    <td className="py-1.5 font-bold uppercase">{it}</td>
                    <td className="py-1.5" style={{ color: N.grey }}>{g}</td>
                    <td className="py-1.5 text-right" style={{ color: i % 3 === 2 ? N.red : "#14532d" }}>{i % 3 === 2 ? "▼" : "▲"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <a href={project.repo} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block border-2 px-5 py-2.5 text-[14px] font-bold uppercase tracking-[0.15em] transition-colors hover:bg-[#1A1714] hover:text-[#F1ECDF]" style={{ borderColor: N.ink }}>
              Read the full story on GitHub ↗
            </a>
          </div>
        </section>
      </div>

      {/* ── Continued on next page ── */}
      <Link href={projectHref(next.slug)} className="group mx-auto mt-16 block max-w-[1240px] px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pb-24">
        <div className="border-y-[3px] border-double py-8 text-center" style={{ borderColor: N.rule }}>
          <span className="text-[12px] uppercase tracking-[0.3em]" style={{ color: N.grey }}>Continued on page {next.index}</span>
          <span className="mt-3 block text-[clamp(3rem,9vw,7rem)] font-black italic leading-[0.95] transition-colors group-hover:text-[#A4161A]" style={HEAD}>{next.name} →</span>
          <span className="mt-2 block text-[16px] italic" style={{ color: N.grey }}>{next.tagline}</span>
        </div>
      </Link>

      <style>{`
        .fh-ticker { animation: fh-ticker 40s linear infinite; }
        @keyframes fh-ticker { to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .fh-ticker { animation: none; } }
      `}</style>
    </main>
  );
}
