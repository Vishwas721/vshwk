"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { fraunces, caveat, tiroDeva, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* ArtisanAI — a craft magazine. Handmade paper, block-print colours,
   a one-line vase, English and Hindi side by side, a wax seal. */

const A = {
  paper: "#F4E7D4",
  card: "#FBF3E7",
  ink: "#3A2314",
  muted: "#80614A",
  terra: "#B5532E",
  indigo: "#2F3E6B",
  turmeric: "#D99A2B",
  seal: "#8E2A1E",
};
const SERIF = { fontFamily: "var(--f-fraunces), Georgia, serif" };
const HAND = { fontFamily: "var(--f-caveat), cursive" };
const DEVA = { fontFamily: "var(--f-tiro-deva), serif" };

const VASE = "M150 40 h100 M162 40 c -6 26 -2 38 16 50 c -62 26 -90 88 -78 156 c 12 70 52 106 100 112 c 48 -6 88 -42 100 -112 c 12 -68 -16 -130 -78 -156 c 18 -12 22 -24 16 -50";

export default function ArtisanaiCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.fromTo(q(".aa-vase"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.6, ease: "power2.inOut", delay: 0.3 });
      gsap.fromTo(q(".aa-band"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.out", stagger: 0.2, delay: 2.2 });
      gsap.from(q(".aa-in"), { y: 30, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.4 });
      gsap.from(q(".aa-note"), { opacity: 0, scale: 0.9, rotate: -6, duration: 0.8, ease: "back.out(2)", stagger: 0.2, delay: 2.6 });
      gsap.from(q(".aa-tag"), { rotate: () => gsap.utils.random(-30, 30), y: -30, opacity: 0, transformOrigin: "50% 0%", duration: 1.4, ease: "elastic.out(1, 0.4)", stagger: 0.08, scrollTrigger: { trigger: q(".aa-tags")[0], start: "top 75%", once: true } });
      gsap.from(q(".aa-seal"), { scale: 0, rotate: -90, duration: 0.9, ease: "back.out(1.8)", scrollTrigger: { trigger: q(".aa-seal")[0], start: "top 85%", once: true } });
      q(".aa-rise").forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } }));
      return refreshAfterPins();
    },
    { scope: root }
  );

  const paperTex = {
    backgroundColor: A.paper,
    backgroundImage: "radial-gradient(rgba(58,35,20,0.05) 1px, transparent 1.4px), radial-gradient(rgba(181,83,46,0.04) 1px, transparent 1.6px)",
    backgroundSize: "9px 9px, 13px 13px",
    backgroundPosition: "0 0, 4px 6px",
  };

  return (
    <main ref={root} className={`${fontVars(fraunces, caveat, tiroDeva)} relative min-h-screen w-full overflow-x-clip`} style={{ ...paperTex, color: A.ink, ...SERIF }}>
      <HeaderLogo ink={A.ink} />

      {/* ── Cover ── */}
      <section className="relative px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pt-[110px] pb-16 grid md:grid-cols-[1.1fr_0.9fr] gap-8 items-center min-h-screen">
        <div>
          <p className="aa-in text-[13px] uppercase tracking-[0.3em]" style={{ color: A.terra }}>Issue {project.index} of {pad2(total)} · The craft issue</p>
          <span className="aa-in mt-4 block text-[clamp(3.5rem,11vw,8rem)] leading-[1.1]" style={{ ...DEVA, color: A.terra }} lang="hi">कारीगर</span>
          <h1 className="aa-in -mt-2 text-[clamp(4rem,12vw,10rem)] italic leading-[0.85] tracking-[-0.03em]" style={{ fontVariationSettings: "'SOFT' 100, 'WONK' 1" }}>
            ArtisanAI
          </h1>
          <p className="aa-in mt-6 max-w-[30ch] text-[clamp(1.3rem,2.2vw,1.8rem)] leading-[1.3]">{project.tagline}</p>
          <p className="aa-in mt-5 max-w-[52ch] text-[16px] leading-[1.7]" style={{ color: A.muted }}>{project.summary}</p>
        </div>
        <div className="relative mx-auto w-full max-w-[460px]">
          <svg viewBox="0 0 400 420" className="w-full" aria-hidden="true">
            <path className="aa-vase" d={VASE} pathLength={1} strokeDasharray="1" fill="none" stroke={A.terra} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path className="aa-band" d="M118 210 c 50 -22 114 -22 164 0" pathLength={1} strokeDasharray="1" fill="none" stroke={A.indigo} strokeWidth="4" strokeLinecap="round" />
            <path className="aa-band" d="M112 250 c 56 18 120 18 176 0" pathLength={1} strokeDasharray="1" fill="none" stroke={A.turmeric} strokeWidth="4" strokeLinecap="round" />
            <path className="aa-band" d="M150 280 l 12 -12 l 12 12 l 12 -12 l 12 12 l 12 -12 l 12 12 l 12 -12 l 12 12" pathLength={1} strokeDasharray="1" fill="none" stroke={A.indigo} strokeWidth="3" />
          </svg>
          <span className="aa-note absolute -left-2 top-6 rotate-[-8deg] text-[28px] md:text-[32px]" style={{ ...HAND, color: A.indigo }}>shaped by hand ↘</span>
          <span className="aa-note absolute -right-2 bottom-10 rotate-[6deg] text-[28px] md:text-[32px]" style={{ ...HAND, color: A.terra }}>↖ story by AI</span>
        </div>
      </section>

      {/* ── Bilingual spread ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20">
        <div className="aa-rise rounded-[4px] p-6 md:p-12 shadow-[0_30px_60px_-40px_rgba(58,35,20,0.6)]" style={{ backgroundColor: A.card }}>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-[clamp(2rem,4vw,3.2rem)] italic">One photo, two languages</h2>
            <span className="text-[24px]" style={{ ...HAND, color: A.terra }}>a sample of what it writes</span>
          </div>
          <div className="mt-8 grid gap-10 md:grid-cols-2 md:divide-x" style={{ borderColor: `${A.ink}22` }}>
            <div>
              <span className="text-[12px] uppercase tracking-[0.25em]" style={{ color: A.muted }}>English</span>
              <h3 className="mt-2 text-[28px] italic">The river-clay vase</h3>
              <p className="mt-3 text-[17px] leading-[1.75]">
                Thrown on a kick-wheel from river clay and fired in a wood kiln, every curve of this vase carries the rhythm of the hands that made it — no two are ever quite the same.
              </p>
              <p className="mt-4 text-[15px]" style={{ color: A.indigo }}>#handmade #terracotta #indiancraft #slowliving</p>
            </div>
            <div className="md:pl-10">
              <span className="text-[12px] uppercase tracking-[0.25em]" style={{ color: A.muted }}>हिन्दी</span>
              <h3 className="mt-2 text-[28px]" style={DEVA} lang="hi">नदी की मिट्टी का फूलदान</h3>
              <p className="mt-3 text-[18px] leading-[1.85]" style={DEVA} lang="hi">
                नदी की मिट्टी से चाक पर गढ़ा और लकड़ी की भट्ठी में पकाया गया यह फूलदान, बनाने वाले हाथों की लय अपने हर घुमाव में संजोए है — कोई भी दो बिल्कुल एक जैसे नहीं होते।
              </p>
              <p className="mt-4 text-[15px]" style={{ color: A.indigo }}>#हस्तनिर्मित #टेराकोटा #भारतीयशिल्प</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Process as block-print panels ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-16">
        <h2 className="aa-rise text-[clamp(2.6rem,6vw,5rem)] italic leading-none">From the workbench</h2>
        <p className="aa-rise mt-3 max-w-[54ch] text-[16px] leading-[1.6]" style={{ color: A.muted }}>{project.problem}</p>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {project.steps.map((s, i) => (
            <div key={i} className="aa-rise relative rounded-[2px] p-6" style={{ backgroundColor: [A.terra, A.indigo, A.turmeric, A.ink][i % 4], color: A.card, outline: `2px dashed ${A.card}66`, outlineOffset: "-10px" }}>
              <span className="block text-[64px] italic leading-none opacity-90">{i + 1}</span>
              <h3 className="mt-3 text-[24px] italic">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.6] opacity-90">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Hang tags ── */}
      <section className="aa-tags px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20">
        <div className="relative h-[3px] w-full rounded-full" style={{ backgroundColor: A.muted }} aria-hidden="true" />
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {project.features.map((f, i) => (
            <div key={i} className="aa-tag flex flex-col items-center">
              <span className="h-10 w-px" style={{ backgroundColor: A.muted }} />
              <div className="relative w-full rounded-[10px] px-5 pb-6 pt-8 text-center shadow-[0_16px_30px_-18px_rgba(58,35,20,0.7)]" style={{ backgroundColor: i % 2 ? A.card : "#EAD3B4" }}>
                <span className="absolute left-1/2 top-3 h-3 w-3 -translate-x-1/2 rounded-full" style={{ backgroundColor: A.paper, boxShadow: `inset 0 0 0 2px ${A.muted}` }} />
                <h3 className="text-[21px] italic leading-tight">{f.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.5]" style={{ color: A.muted }}>{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Maker's notes + certificate ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-16 grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h2 className="aa-rise text-[clamp(2.6rem,6vw,5rem)] italic leading-none">Maker’s notes</h2>
          {project.highlights.map((h, i) => (
            <div key={i} className="aa-rise mt-8 border-l-4 pl-6" style={{ borderColor: [A.terra, A.indigo][i % 2] }}>
              <h3 className="text-[34px] leading-none" style={{ ...HAND, color: [A.terra, A.indigo][i % 2] }}>{h.title}</h3>
              <p className="mt-2 text-[16px] leading-[1.7]">{h.body}</p>
              {h.file && <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[14px] italic underline underline-offset-4" style={{ color: A.muted }}>{h.file} ↗</a>}
            </div>
          ))}
          <div className="aa-rise mt-12 rounded-[4px] border-2 border-dashed p-6" style={{ borderColor: A.muted }}>
            <span className="text-[12px] uppercase tracking-[0.3em]" style={{ color: A.terra }}>Product label</span>
            <p className="mt-3 text-[15px] leading-[1.8]"><b>Materials:</b> {project.stack.flatMap((g) => g.items).join(", ")}.</p>
            <p className="mt-2 text-[15px] leading-[1.8]"><b>Care:</b> {project.status} Handle with curiosity.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={project.repo} target="_blank" rel="noopener noreferrer" className="rounded-full px-5 py-2.5 text-[14px] italic text-[#FBF3E7]" style={{ backgroundColor: A.ink }}>See the workshop on GitHub ↗</a>
              {project.live && <a href={project.live} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 px-5 py-2.5 text-[14px] italic" style={{ borderColor: A.ink }}>Visit the shop ↗</a>}
            </div>
          </div>
        </div>

        <div className="self-start rounded-[4px] p-8 text-center shadow-[0_30px_60px_-40px_rgba(58,35,20,0.7)]" style={{ backgroundColor: A.card, outline: `1px solid ${A.muted}55`, outlineOffset: "-12px" }}>
          <span className="text-[12px] uppercase tracking-[0.3em]" style={{ color: A.muted }}>Certificate of provenance</span>
          <p className="mt-4 text-[26px] italic leading-tight">This piece was made by hand.</p>
          <p className="mt-3 text-[15px] leading-[1.6]" style={{ color: A.muted }}>
            Each product gets a certificate id; locally, a small Motoko canister on the Internet Computer issues it.
          </p>
          <div className="aa-seal mx-auto mt-8 grid h-28 w-28 place-items-center rounded-full shadow-[0_10px_20px_-6px_rgba(0,0,0,0.5)]" style={{ backgroundColor: A.seal, boxShadow: `inset 0 0 0 6px ${A.seal}, inset 0 0 0 8px #f3d3c655` }}>
            <span className="text-[44px] italic text-[#F3D3C6]">A</span>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 border-t pt-6" style={{ borderColor: `${A.ink}22` }}>
            {project.numbers.map((n, i) => (
              <div key={i}>
                <span className="block text-[36px] italic leading-none" style={{ color: A.terra }}>{n.value}</span>
                <span className="mt-1 block text-[13px]" style={{ color: A.muted }}>{n.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Next story ── */}
      <Link href={projectHref(next.slug)} className="group block px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pt-10 pb-24">
        <span className="text-[30px]" style={{ ...HAND, color: A.terra }}>turn the page for the next story ↓</span>
        <span className="mt-2 block text-[clamp(3.5rem,10vw,8rem)] italic leading-[0.9] transition-transform duration-500 group-hover:translate-x-3">{next.name} →</span>
        <span className="mt-2 block text-[16px]" style={{ color: A.muted }}>{next.tagline}</span>
      </Link>
    </main>
  );
}
