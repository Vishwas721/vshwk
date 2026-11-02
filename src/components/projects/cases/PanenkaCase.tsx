"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeaderLogo from "@/components/dom/HeaderLogo";
import { projectHref } from "@/data/projects";
import { bigShoulders, instrumentSerif, hanken, fontVars } from "./fonts";
import { useCaseScrollTop, refreshAfterPins, repoPath, pad2, type CaseProps } from "./shared";

/* Panenka — matchday under floodlights, in Panenka's own "Floodlight"
   identity: violet-black night, chalk, ember / tide / gold / orchid. */

const F = {
  night: "#0B0A10",
  card: "#16131F",
  chalk: "#F1EDE4",
  muted: "#A39CB0",
  ember: "#FF6038",
  tide: "#2CDDC2",
  gold: "#FCC740",
  orchid: "#B285FA",
  win: "#2FD072",
};
const DISPLAY = { fontFamily: "var(--f-big-shoulders), Impact, sans-serif" };
const SERIF = { fontFamily: "var(--f-instrument), Georgia, serif", fontStyle: "italic" as const };
const BODY = { fontFamily: "var(--f-hanken), Arial, sans-serif" };

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`;

// player positions on the pitch (percent)
const FORMATION = [
  [50, 82], [22, 58], [78, 58], [36, 30], [64, 30],
];

export default function PanenkaCase({ project, next, total }: CaseProps) {
  useCaseScrollTop(project.slug);
  const root = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState(0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".pk-score > *"), { y: -20, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.06, delay: 0.2 });
      gsap.from(q(".pk-title"), { yPercent: 60, opacity: 0, duration: 1.1, ease: "expo.out", delay: 0.25 });
      gsap.from(q(".pk-card"), { y: 80, rotate: 10, opacity: 0, duration: 1.3, ease: "expo.out", delay: 0.45 });
      gsap.from(q(".pk-player"), { scale: 0, duration: 0.6, ease: "back.out(2)", stagger: 0.08, scrollTrigger: { trigger: q(".pk-pitch")[0], start: "top 75%", once: true } });
      q(".pk-event").forEach((el) => {
        gsap.from(el, { x: -40, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
      return refreshAfterPins();
    },
    { scope: root }
  );

  // holographic tilt
  const onMove = (e: React.PointerEvent) => {
    const el = cardRef.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 16}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
    el.style.setProperty("--fx", `${x * 100}%`);
    el.style.setProperty("--fy", `${y * 100}%`);
  };
  const onLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  // card attributes = the real repo figures (keywords, families, columns, MCP tools)
  const ATTR_CODES = ["KWD", "FAM", "COL", "MCP"];
  const attrs = project.numbers.slice(0, 4).map((n, i) => [ATTR_CODES[i] ?? n.label.slice(0, 3).toUpperCase(), n.value] as const);
  const minutes = [3, 17, 34, 58, 76, 89];

  return (
    <main ref={root} className={`${fontVars(bigShoulders, instrumentSerif, hanken)} relative min-h-screen w-full overflow-x-clip`} style={{ backgroundColor: F.night, color: F.chalk, ...BODY }}>
      <HeaderLogo ink={F.chalk} />
      {/* grain + floodlights */}
      <div className="pointer-events-none fixed inset-0 z-[1] opacity-[0.06]" style={{ backgroundImage: GRAIN }} aria-hidden="true" />
      <div className="pointer-events-none absolute -left-[20vw] -top-[20vw] h-[60vw] w-[60vw] rounded-full blur-[120px] opacity-30" style={{ backgroundColor: F.ember }} aria-hidden="true" />
      <div className="pointer-events-none absolute -right-[20vw] top-[10vw] h-[55vw] w-[55vw] rounded-full blur-[120px] opacity-25" style={{ backgroundColor: "#7c3aed" }} aria-hidden="true" />

      {/* ── Scoreboard + hero ── */}
      <section className="relative z-[2] min-h-screen px-5 sm:px-8 md:pl-[56px] md:pr-[150px] pt-[100px] pb-16">
        <div className="pk-score flex flex-wrap items-center gap-3 text-[12px] font-bold uppercase tracking-[0.18em]">
          <span className="rounded-[4px] px-2.5 py-1" style={{ backgroundColor: F.ember, color: F.night }}>FT</span>
          <span>Matchday {project.index}/{pad2(total)}</span>
          <span style={{ color: F.muted }}>· {project.timeline}</span>
          <span className="ml-auto hidden sm:inline" style={{ color: F.win }}>● {project.status.split(" — ")[0]}</span>
        </div>

        <div className="mt-10 grid items-center gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="min-w-0">
            <p className="text-[clamp(1.4rem,2.5vw,2.2rem)]" style={{ ...SERIF, color: F.gold }}>the chip nobody saw coming —</p>
            <h1 className="pk-title mt-2 text-[clamp(5rem,19vw,17rem)] lg:text-[clamp(6rem,13vw,15rem)] font-black uppercase leading-[0.8] tracking-[-0.01em]" style={DISPLAY}>
              Panenka
            </h1>
            <div className="mt-6 flex items-center gap-4">
              <span className="text-[clamp(3rem,6vw,5rem)] font-black leading-none" style={{ ...DISPLAY, color: F.ember }}>5</span>
              <span className="text-[clamp(2rem,4vw,3rem)] font-black leading-none" style={{ ...DISPLAY, color: F.muted }}>–</span>
              <span className="text-[clamp(3rem,6vw,5rem)] font-black leading-none" style={{ ...DISPLAY, color: F.muted }}>0</span>
              <span className="max-w-[18ch] text-[14px] leading-tight" style={{ color: F.muted }}>
                four numbers in, <span style={{ color: F.chalk }}>everything else derived.</span>
              </span>
            </div>
            <p className="mt-6 max-w-[42ch] text-[17px] leading-[1.6]" style={{ color: F.muted }}>{project.tagline} {project.problem}</p>
          </div>

          {/* holographic player card */}
          <div className="flex justify-center" style={{ perspective: "1200px" }} onPointerMove={onMove} onPointerLeave={onLeave}>
            <div
              ref={cardRef}
              className="pk-card relative aspect-[5/7] w-[min(340px,80vw)] rounded-[22px] p-6 transition-transform duration-200 ease-out"
              style={{
                transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))",
                background: `linear-gradient(160deg, #2a1f3d 0%, ${F.card} 45%, #3a1a14 100%)`,
                boxShadow: `0 40px 80px -30px ${F.ember}88, inset 0 0 0 1.5px ${F.gold}88`,
              }}
            >
              <div className="pointer-events-none absolute inset-0 rounded-[22px] mix-blend-color-dodge opacity-60" style={{ background: "radial-gradient(circle at var(--fx,30%) var(--fy,20%), rgba(255,255,255,0.55), transparent 40%), linear-gradient(115deg, transparent 20%, rgba(44,221,194,0.35) 40%, rgba(178,133,250,0.35) 55%, rgba(252,199,64,0.35) 70%, transparent 85%)" }} />
              <div className="relative flex h-full flex-col">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="block text-[64px] font-black leading-[0.8]" style={{ ...DISPLAY, color: F.gold }}>V1</span>
                    <span className="text-[13px] font-bold tracking-[0.2em]" style={{ color: F.gold }}>LIVE</span>
                  </div>
                  <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
                    <path d="M8 44 V16 H56 V44" fill="none" stroke={F.chalk} strokeWidth="3" />
                    <path d="M32 58 C 32 36, 34 22, 32 20" fill="none" stroke={F.chalk} strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="2 3" />
                    <circle cx="32" cy="22" r="4" fill={F.ember} />
                  </svg>
                </div>
                <span className="mt-auto text-[54px] font-black uppercase leading-[0.85]" style={DISPLAY}>Panenka</span>
                <span className="text-[12px] tracking-[0.2em]" style={{ color: F.muted }}>FOOTBALL ANALYTICS · MCP</span>
                <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 border-t pt-3" style={{ borderColor: `${F.gold}55` }}>
                  {attrs.map(([k, v]) => (
                    <span key={k} className="flex items-baseline justify-between text-[14px] font-bold">
                      <span style={{ color: F.muted }}>{k}</span>
                      <span className="text-[20px]" style={DISPLAY}>{v}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Commentary ── */}
      <section className="relative z-[2] px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-24 border-t" style={{ borderColor: `${F.chalk}1a` }}>
        <h2 className="text-[clamp(3rem,7vw,6rem)] font-black uppercase leading-none" style={DISPLAY}>Live commentary</h2>
        <p className="mt-2 text-[18px]" style={{ ...SERIF, color: F.muted }}>how a match becomes a season of stats</p>
        <ol className="mt-12 space-y-4">
          {project.steps.map((s, i) => (
            <li key={i} className="pk-event grid grid-cols-[64px_1fr] md:grid-cols-[90px_1fr] gap-4 rounded-[12px] p-5" style={{ backgroundColor: F.card }}>
              <span className="text-[36px] md:text-[44px] font-black leading-none" style={{ ...DISPLAY, color: [F.ember, F.tide, F.gold, F.orchid, F.win][i % 5] }}>{minutes[i]}′</span>
              <div>
                <h3 className="text-[20px] font-bold uppercase tracking-[0.03em]">{s.title}</h3>
                <p className="mt-1 text-[15px] leading-[1.6]" style={{ color: F.muted }}>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Team sheet on the pitch ── */}
      <section className="relative z-[2] px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-24">
        <h2 className="text-[clamp(3rem,7vw,6rem)] font-black uppercase leading-none" style={DISPLAY}>Starting five</h2>
        <p className="mt-2 text-[18px]" style={{ ...SERIF, color: F.muted }}>tap a player for the scouting report</p>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px] items-start">
          <div className="pk-pitch relative aspect-[4/3] w-full overflow-hidden rounded-[16px]" style={{ background: "repeating-linear-gradient(0deg, #12321f 0 40px, #153a24 40px 80px)" }}>
            <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <g fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="2">
                <rect x="10" y="10" width="380" height="280" />
                <line x1="10" y1="150" x2="390" y2="150" />
                <circle cx="200" cy="150" r="38" />
                <rect x="130" y="10" width="140" height="50" />
                <rect x="130" y="240" width="140" height="50" />
              </g>
            </svg>
            {project.features.slice(0, 5).map((f, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPicked(i)}
                className="pk-player absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1"
                style={{ left: `${FORMATION[i][0]}%`, top: `${FORMATION[i][1]}%` }}
                aria-pressed={picked === i}
              >
                <span className="grid h-12 w-12 md:h-14 md:w-14 place-items-center rounded-full text-[22px] font-black transition-transform" style={{ ...DISPLAY, backgroundColor: picked === i ? F.ember : F.chalk, color: F.night, transform: picked === i ? "scale(1.15)" : "none", boxShadow: picked === i ? `0 0 24px ${F.ember}` : "none" }}>
                  {i + 1}
                </span>
                <span className="max-w-[110px] rounded px-1.5 text-center text-[10px] md:text-[11px] font-bold uppercase leading-tight" style={{ backgroundColor: "rgba(0,0,0,0.55)" }}>{f.title}</span>
              </button>
            ))}
          </div>
          <div className="rounded-[16px] p-6" style={{ backgroundColor: F.card, boxShadow: `inset 0 0 0 1px ${F.ember}55` }}>
            <span className="text-[12px] font-bold tracking-[0.2em]" style={{ color: F.ember }}>SCOUTING REPORT · #{picked + 1}</span>
            <h3 className="mt-3 text-[40px] font-black uppercase leading-[0.9]" style={DISPLAY}>{project.features[picked].title}</h3>
            <p className="mt-3 text-[16px] leading-[1.6]" style={{ color: F.muted }}>{project.features[picked].body}</p>
          </div>
        </div>
      </section>

      {/* ── Tactics board ── */}
      <section className="relative z-[2] px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-24 border-t" style={{ borderColor: `${F.chalk}1a` }}>
        <h2 className="text-[clamp(3rem,7vw,6rem)] font-black uppercase leading-none" style={DISPLAY}>Tactics board</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {project.highlights.map((h, i) => (
            <div key={i} className="rounded-[10px] p-6" style={{ backgroundColor: "#1d2a22", boxShadow: "inset 0 0 0 6px #3a2a1a" }}>
              <p className="text-[26px] leading-[1.1]" style={SERIF}>{h.title}</p>
              <p className="mt-3 text-[15px] leading-[1.6] text-white/75">{h.body}</p>
              {h.file && (
                <a href={repoPath(project.repo, h.file)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-[12px] font-bold underline underline-offset-4" style={{ color: F.tide }}>
                  {h.file} ↗
                </a>
              )}
            </div>
          ))}
        </div>

        <div className="mt-16">
          <h3 className="text-[28px] font-black uppercase" style={DISPLAY}>The squad</h3>
          <table className="mt-4 w-full text-left text-[14px]">
            <tbody>
              {project.stack.flatMap((g) => g.items.map((it) => [g.group, it] as const)).map(([g, it], i) => (
                <tr key={`${g}${it}`} className="border-t" style={{ borderColor: `${F.chalk}14` }}>
                  <td className="w-12 py-2 font-black" style={{ ...DISPLAY, color: F.gold, fontSize: 20 }}>{i + 1}</td>
                  <td className="py-2 font-bold uppercase">{it}</td>
                  <td className="py-2 text-right uppercase tracking-[0.1em] text-[12px]" style={{ color: F.muted }}>{g}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <a href={project.repo} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block rounded-full px-6 py-3 text-[14px] font-bold uppercase tracking-[0.1em]" style={{ backgroundColor: F.ember, color: F.night }}>
            Watch the full match on GitHub ↗
          </a>
        </div>
      </section>

      {/* ── Next fixture ── */}
      <Link href={projectHref(next.slug)} className="group relative z-[2] block px-5 sm:px-8 md:pl-[56px] md:pr-[150px] py-20">
        <div className="rounded-[18px] p-6 md:p-10 transition-transform duration-500 group-hover:-translate-y-1" style={{ background: `linear-gradient(120deg, ${F.card}, #241a33)`, boxShadow: `inset 0 0 0 1px ${F.gold}66` }}>
          <span className="text-[12px] font-bold tracking-[0.2em]" style={{ color: F.gold }}>NEXT FIXTURE · MATCHDAY {next.index}</span>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="text-[clamp(2.5rem,6vw,5rem)] font-black uppercase leading-none" style={{ ...DISPLAY, color: F.muted }}>Panenka</span>
            <span className="text-[28px]" style={SERIF}>vs</span>
            <span className="text-[clamp(2.5rem,6vw,5rem)] font-black uppercase leading-none transition-colors group-hover:text-[#FF6038]" style={DISPLAY}>{next.name} →</span>
          </div>
          <p className="mt-3 text-[15px]" style={{ color: F.muted }}>{next.tagline}</p>
        </div>
      </Link>
    </main>
  );
}
