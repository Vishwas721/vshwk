"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { geist, geistMono, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* Sisu — an email client. The pipeline's output (audited leads, drafted
   pitches) is the interface. Light SaaS, emerald, Geist. */

const S = {
  bg: "#EEF2F0",
  panel: "#FFFFFF",
  side: "#F7F9F8",
  ink: "#0F172A",
  muted: "#64748B",
  line: "#E2E8F0",
  em: "#10B981",
  emDark: "#047857",
  amber: "#F59E0B",
  red: "#EF4444",
  hl: "#FEF08A",
};
const SANS = { fontFamily: "var(--f-geist), Arial, sans-serif" };
const MONO = { fontFamily: "var(--f-geist-mono), ui-monospace, monospace" };

// Sisu's audit checks and weights, as stated in its README / extractor.py
const CHECKS = [
  ["Page shows PHP / WordPress error messages", 45, "redesign"],
  ["No mobile viewport", 35, "redesign"],
  ["Plain http:// (no SSL)", 30, "redesign"],
  ["Copyright footer 3+ years old", 25, "redesign"],
  ["No way to book online", 20, "booking"],
  ["Contact form but no booking", 15, "booking"],
  ["Slow load (> 5 s)", 10, ""],
  ["Missing meta description / thin text", 5, ""],
  ["No OpenGraph tags", 2, ""],
] as const;

// Illustrative inbox rows (made-up businesses showing the kind of lead Sisu surfaces)
const INBOX = [
  ["Bright Smile Dental", "Chrome shows “Not secure” on brightsmile…", 65, "2m"],
  ["Northside Plumbing", "Footer still says © 2017 — no online booking", 45, "6m"],
  ["Luxe Hair Studio", "No mobile viewport · contact form, no booking", 50, "11m"],
  ["Oak & Iron Barbers", "Slow load (7.2 s) · missing meta description", 15, "—"],
] as const;

export default function SisuCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".ss-window"), { y: 50, opacity: 0, duration: 1, ease: "power3.out", delay: 0.15 });
      gsap.from(q(".ss-mail"), { x: -30, opacity: 0, duration: 0.5, ease: "power3.out", stagger: 0.18, delay: 0.7 });
      gsap.from(q(".ss-read > *"), { y: 14, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.07, delay: 1.2 });
      gsap.fromTo(q(".ss-hl"), { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.8, ease: "power2.out", delay: 1.9 });
      q(".ss-msg").forEach((el) => {
        gsap.from(el, { y: 24, opacity: 0, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
      q(".ss-weight").forEach((el) => {
        gsap.from(el, { scaleX: 0, transformOrigin: "left", duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
      gsap.fromTo(q(".ss-ring"), { strokeDashoffset: 1 }, { strokeDashoffset: 0.35, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: q(".ss-ring")[0], start: "top 80%", once: true } });
      return refreshAfterPins();
    },
    { scope: root }
  );

  return (
    <main ref={root} className={`${fontVars(geist, geistMono)} relative min-h-screen w-full overflow-x-clip`} style={{ backgroundColor: S.bg, color: S.ink, ...SANS }}>
      <HeaderLogo ink={S.ink} />

      {/* ── Title ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pt-[110px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[12px] font-medium" style={{ ...MONO, color: S.emDark }}>sisu · project {project.index}/{pad2(total)}</p>
            <h1 className="mt-2 text-[clamp(4rem,12vw,10rem)] font-semibold leading-[0.85] tracking-[-0.05em]">Sisu<span style={{ color: S.em }}>.</span></h1>
          </div>
          <p className="max-w-[34ch] text-[18px] leading-[1.45]" style={{ color: S.muted }}>{project.tagline}</p>
        </div>
      </section>

      {/* ── The app window ── */}
      <section className="px-3 sm:px-8 md:pl-[56px] md:pr-[150px] pt-10 pb-20">
        <div className="ss-window overflow-hidden rounded-[18px] border shadow-[0_40px_80px_-40px_rgba(15,23,42,0.35)]" style={{ backgroundColor: S.panel, borderColor: S.line }}>
          {/* title bar */}
          <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: S.line, backgroundColor: S.side }}>
            <span className="h-3 w-3 rounded-full bg-[#FF5F57]" /><span className="h-3 w-3 rounded-full bg-[#FEBC2E]" /><span className="h-3 w-3 rounded-full bg-[#28C840]" />
            <span className="mx-auto rounded-md px-3 py-1 text-[12px]" style={{ ...MONO, backgroundColor: S.panel, color: S.muted }}>localhost:3000 · leads</span>
          </div>
          <div className="grid md:grid-cols-[190px_minmax(0,1fr)_minmax(0,1.15fr)] min-h-[520px]">
            {/* folders */}
            <nav className="hidden md:block border-r p-4 text-[14px]" style={{ borderColor: S.line, backgroundColor: S.side }}>
              <button className="mb-4 w-full rounded-[10px] px-3 py-2.5 text-left text-[13px] font-semibold text-white" style={{ backgroundColor: S.em }}>▶ Run · any city</button>
              {[["Inbox", 4], ["Leads", ""], ["Audits", ""], ["Drafts", 3], ["Disqualified", ""], ["Sent", ""]].map(([f, n], i) => (
                <div key={f} className="flex justify-between rounded-[8px] px-3 py-2" style={{ backgroundColor: i === 0 ? "#E7F7F0" : "transparent", color: i === 0 ? S.emDark : S.ink }}>
                  <span>{f}</span>
                  <span className="text-[12px]" style={MONO}>{n}</span>
                </div>
              ))}
              <div className="mt-6 rounded-[10px] border p-3 text-[12px]" style={{ borderColor: S.line, color: S.muted }}>
                Daily cap <span style={{ color: S.ink }}>30</span> · polite pacing on
              </div>
            </nav>
            {/* inbox list */}
            <div className="border-r" style={{ borderColor: S.line }}>
              <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: S.line }}>
                <span className="font-semibold">Inbox</span>
                <span className="text-[12px]" style={{ ...MONO, color: S.muted }}>sorted by score</span>
              </div>
              {INBOX.map(([biz, sub, score, t], i) => (
                <div key={biz} className="ss-mail border-b px-4 py-3.5" style={{ borderColor: S.line, backgroundColor: i === 0 ? "#F2FBF7" : S.panel }}>
                  <div className="flex items-center justify-between gap-3">
                    <span className={`truncate text-[14px] ${i === 0 ? "font-semibold" : ""}`}>{biz}</span>
                    <span className="shrink-0 text-[11px]" style={{ ...MONO, color: S.muted }}>{t}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <span className="truncate text-[13px]" style={{ color: S.muted }}>{sub}</span>
                    <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ ...MONO, backgroundColor: score >= 20 ? "#D1FAE5" : "#F1F5F9", color: score >= 20 ? S.emDark : S.muted }}>
                      {score >= 20 ? score : "disq."}
                    </span>
                  </div>
                </div>
              ))}
              <p className="px-4 py-3 text-[11px]" style={{ color: S.muted }}>Illustrative leads — the shape of what Sisu finds.</p>
            </div>
            {/* reading pane */}
            <div className="ss-read p-5 md:p-7">
              <div className="flex flex-wrap items-center gap-2 text-[12px]" style={MONO}>
                <span className="rounded-full px-2 py-0.5" style={{ backgroundColor: "#D1FAE5", color: S.emDark }}>score 65</span>
                <span className="rounded-full px-2 py-0.5" style={{ backgroundColor: "#FEF3C7", color: "#92400E" }}>pitch: redesign</span>
                <span className="rounded-full px-2 py-0.5" style={{ backgroundColor: "#F1F5F9", color: S.muted }}>MX ✓</span>
              </div>
              <h2 className="mt-4 text-[20px] font-semibold">Quick fix for brightsmile-dental.com</h2>
              <p className="mt-1 text-[13px]" style={{ color: S.muted }}>Draft · to hello@brightsmile… · from you</p>
              <div className="mt-5 space-y-4 text-[15px] leading-[1.65]">
                <p>Hi Dr. Rao,</p>
                <p>
                  <span className="ss-hl bg-no-repeat" style={{ backgroundImage: `linear-gradient(${S.hl}, ${S.hl})`, backgroundSize: "0% 100%" }}>
                    Chrome shows a “Not secure” warning on brightsmile-dental.com
                  </span>{" "}
                  — patients see it before they see your clinic. It’s a quick fix, and I can also add online booking while I’m in there.
                </p>
                <p>Worth a 10-minute call this week?</p>
                <p className="text-[12px]" style={{ color: S.muted }}>— reply STOP to opt out · [postal address]</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pipeline thread ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-16">
        <div className="mx-auto max-w-[820px]">
          <h2 className="text-[clamp(2.2rem,5vw,3.6rem)] font-semibold tracking-[-0.03em]">How a lead lands in your inbox</h2>
          <p className="mt-2 text-[16px]" style={{ color: S.muted }}>{project.problem}</p>
          <div className="mt-10 space-y-4">
            {project.steps.map((s, i) => (
              <div key={i} className="ss-msg flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[13px] font-semibold text-white" style={{ backgroundColor: S.em }}>S</span>
                <div className="flex-1 rounded-[16px] rounded-tl-[4px] border p-4 md:p-5" style={{ backgroundColor: S.panel, borderColor: S.line }}>
                  <div className="flex justify-between text-[12px]" style={{ color: S.muted }}>
                    <span className="font-semibold" style={{ color: S.ink }}>sisu-bot · {s.title}</span>
                    <span style={MONO}>step {pad2(i + 1)}</span>
                  </div>
                  <p className="mt-2 text-[15px] leading-[1.6]">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Audit rules + score ring ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-16">
        <div className="mx-auto grid max-w-[1100px] gap-8 lg:grid-cols-[1fr_320px]">
          <div className="rounded-[18px] border p-5 md:p-8" style={{ backgroundColor: S.panel, borderColor: S.line }}>
            <div className="flex items-baseline justify-between">
              <h2 className="text-[24px] font-semibold">Audit rules</h2>
              <span className="text-[12px]" style={{ ...MONO, color: S.muted }}>from extractor.py</span>
            </div>
            <ul className="mt-6 space-y-3">
              {CHECKS.map(([label, w, pitch]) => (
                <li key={label} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1">
                  <span className="text-[14px]">{label} {pitch && <span className="ml-1 rounded px-1.5 py-0.5 text-[10px] uppercase" style={{ ...MONO, backgroundColor: pitch === "booking" ? "#E0F2FE" : "#FEF3C7", color: S.muted }}>{pitch}</span>}</span>
                  <span className="text-[13px] font-semibold" style={MONO}>+{w}</span>
                  <span className="col-span-2 h-1.5 rounded-full" style={{ backgroundColor: S.line }}>
                    <span className="ss-weight block h-full rounded-full" style={{ width: `${(w / 45) * 100}%`, backgroundColor: w >= 25 ? S.em : w >= 10 ? S.amber : "#94A3B8" }} />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[13px]" style={{ color: S.muted }}>Below <b style={{ color: S.ink }}>20</b> a site is disqualified and never shown — so is anything dead or unreachable.</p>
          </div>
          <div className="rounded-[18px] p-6 text-white flex flex-col justify-between" style={{ backgroundColor: S.ink }}>
            <svg viewBox="0 0 120 120" className="mx-auto w-[170px]" aria-hidden="true">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#1E293B" strokeWidth="12" />
              <circle className="ss-ring" cx="60" cy="60" r="50" fill="none" stroke={S.em} strokeWidth="12" strokeLinecap="round" pathLength={1} strokeDasharray="1" transform="rotate(-90 60 60)" />
              <text x="60" y="66" textAnchor="middle" fontSize="26" fontWeight="700" fill="#fff">65</text>
            </svg>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              {project.numbers.map((n, i) => (
                <div key={i}>
                  <span className="block text-[26px] font-semibold" style={MONO}>{n.value}</span>
                  <span className="block text-[11px] leading-tight text-white/60">{n.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features + sent items + integrations ── */}
      <section className="px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-16">
        <div className="mx-auto grid max-w-[1100px] gap-8 lg:grid-cols-2">
          <div className="rounded-[18px] border overflow-hidden" style={{ backgroundColor: S.panel, borderColor: S.line }}>
            <div className="border-b px-5 py-4 font-semibold" style={{ borderColor: S.line }}>What’s inside</div>
            {project.features.map((f, i) => (
              <div key={i} className="ss-msg border-b last:border-0 px-5 py-4" style={{ borderColor: S.line }}>
                <span className="font-semibold">{f.title}</span>
                <p className="mt-1 text-[14px]" style={{ color: S.muted }}>{f.body}</p>
              </div>
            ))}
          </div>
          <div className="space-y-8">
            <div className="rounded-[18px] border overflow-hidden" style={{ backgroundColor: S.panel, borderColor: S.line }}>
              <div className="border-b px-5 py-4 font-semibold" style={{ borderColor: S.line }}>Sent · engineering notes</div>
              {project.highlights.map((h, i) => (
                <div key={i} className="border-b last:border-0 px-5 py-4" style={{ borderColor: S.line }}>
                  <div className="flex justify-between gap-3"><span className="font-semibold">{h.title}</span><span className="text-[12px]" style={{ color: S.em }}>✓✓</span></div>
                  <p className="mt-1 text-[14px]" style={{ color: S.muted }}>{h.body}</p>
                  {h.file && <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[12px] underline underline-offset-4" style={{ ...MONO, color: S.emDark }}>📎 {h.file}</a>}
                </div>
              ))}
            </div>
            <div className="rounded-[18px] border p-5" style={{ backgroundColor: S.panel, borderColor: S.line }}>
              <div className="font-semibold">Settings · integrations</div>
              <div className="mt-4 space-y-3">
                {project.stack.map((g) => (
                  <div key={g.group} className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[14px] font-medium">{g.group}</span>
                      <p className="text-[12px]" style={{ color: S.muted }}>{g.items.join(", ")}</p>
                    </div>
                    <span className="mt-1 h-5 w-9 shrink-0 rounded-full p-0.5" style={{ backgroundColor: S.em }}><span className="ml-auto block h-4 w-4 rounded-full bg-white" /></span>
                  </div>
                ))}
              </div>
              <a href={project.repo} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block rounded-[10px] px-4 py-2.5 text-[14px] font-semibold text-white" style={{ backgroundColor: S.ink }}>View source on GitHub ↗</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Forward to next ── */}
      <Link href={projectHref(next.slug)} className="group block px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pb-24">
        <div className="mx-auto max-w-[1100px] rounded-[18px] p-6 md:p-10 text-white transition-transform duration-500 group-hover:-translate-y-1" style={{ backgroundColor: S.em }}>
          <span className="text-[13px] font-medium" style={MONO}>Fwd: next project {next.index}/{pad2(total)}</span>
          <span className="mt-3 block text-[clamp(3rem,9vw,7rem)] font-semibold leading-[0.9] tracking-[-0.04em]">{next.name} →</span>
          <span className="mt-2 block text-[16px] text-white/85">{next.tagline}</span>
        </div>
      </Link>
    </main>
  );
}
