"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { CHAPTERS, INTRO, OUTRO, TURNS, chapterT, floodIndex, smooth, type StoryState } from "./story";

/**
 * The turntable: three small machines, one per project, 120° apart on a
 * disc. Scrolling turns the disc (and the camera rides in, out and around);
 * each machine plays its own problem → machine → proof story from the
 * chapter's scroll position, so the whole thing is scrubbed, never timed.
 */

const TAU = Math.PI * 2;
const R = 3.0; // machines sit this far from the disc's centre
const lerp = THREE.MathUtils.lerp;

// deterministic randomness: the same city and paper pile every visit
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const bounce = (x: number) => {
  const n = 7.5625;
  const d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
  return n * (x -= 2.625 / d) * x + 0.984375;
};
const backOut = (x: number) => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

type Props = { story: StoryState };

/* ──────────────────────────── SummAID ──────────────────────────── */
// A pile of report sheets → a vortex around a local AI core inside an
// encryption ring → one summary card whose lines carry citations

const SHEETS = 15;

function SummaidMachine({ story }: Props) {
  const sheets = useRef<(THREE.Mesh | null)[]>([]);
  const core = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const card = useRef<THREE.Group>(null);
  const cites = useRef<(THREE.Mesh | null)[]>([]);
  const seeds = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: SHEETS }, () => ({ rx: (r() - 0.5) * 0.16, ry: (r() - 0.5) * 0.9, ox: (r() - 0.5) * 0.18, oz: (r() - 0.5) * 0.18, h: r() }));
  }, []);

  useFrame(({ clock }) => {
    const t = chapterT(story.p, 0);
    const time = clock.elapsedTime;
    const m2 = smooth(0.7, 1.35, t);
    const m3 = smooth(1.75, 2.35, t);
    sheets.current.forEach((m, i) => {
      if (!m) return;
      const s = seeds[i];
      // beat 1: sheets keep landing on the pile as you scroll
      const land = smooth((i / SHEETS) * 0.85 - 0.25, (i / SHEETS) * 0.85, t);
      const pileY = 0.04 + i * 0.045 + (1 - bounce(land)) * 2.6;
      const wob = Math.sin(time * 1.4 + i) * 0.012 * (1 - m2);
      // beat 2: the pile lifts into a slow vortex
      const a = (i / SHEETS) * TAU + time * 0.55;
      const vy = 0.32 + (i % 5) * 0.2 + Math.sin(time * 0.9 + i) * 0.05;
      let x = lerp(s.ox + wob, Math.sin(a) * 0.95, m2);
      let y = lerp(pileY, vy, m2);
      let z = lerp(s.oz, Math.cos(a) * 0.95, m2);
      // beat 3: everything is read into the core
      x = lerp(x, 0, m3);
      y = lerp(y, 0.95, m3);
      z = lerp(z, 0, m3);
      m.position.set(x, y, z);
      m.rotation.set(lerp(s.rx, Math.PI / 2 - 0.25, m2), lerp(s.ry, a, m2), 0, "YXZ");
      const sc = (1 - m3) * (1 - m2 * 0.48) * (land > 0.001 ? 1 : 0);
      m.scale.setScalar(Math.max(sc, 0.0001));
    });
    const coreS = m2 * (1 - m3 * 0.75);
    core.current?.scale.setScalar(Math.max(coreS * 0.3, 0.0001));
    core.current?.rotation.set(time * 0.7, time * 0.9, 0);
    [ringA.current, ringB.current].forEach((ring, j) => {
      if (!ring) return;
      ring.scale.setScalar(Math.max(m2 * (1 - m3) * (j ? 0.62 : 0.82), 0.0001));
      ring.rotation.set(Math.PI / 2 + Math.sin(time * 0.8 + j) * 0.5, time * (j ? -1.2 : 0.9), 0);
    });
    if (card.current) {
      const c = backOut(smooth(1.95, 2.55, t));
      card.current.scale.setScalar(Math.max(c, 0.0001));
      card.current.position.y = 0.95 + Math.sin(time * 1.1) * 0.04;
      card.current.rotation.y = Math.sin(time * 0.6) * 0.25;
    }
    cites.current.forEach((m, i) => {
      if (!m) return;
      const on = smooth(2.3 + i * 0.12, 2.5 + i * 0.12, t);
      m.scale.setScalar(Math.max(on * (1 + Math.sin(time * 3 + i) * 0.15), 0.0001));
    });
  });

  return (
    <group>
      {seeds.map((s, i) => (
        <mesh key={i} ref={(m) => { sheets.current[i] = m; }} castShadow>
          <boxGeometry args={[0.95, 0.014, 1.22]} />
          <meshStandardMaterial color={s.h > 0.75 ? "#FFF6DE" : "#FFFFFF"} roughness={0.55} />
        </mesh>
      ))}
      <mesh ref={core} position={[0, 0.95, 0]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#F2B134" emissive="#F2B134" emissiveIntensity={1.4} roughness={0.25} flatShading />
      </mesh>
      <mesh ref={ringA} position={[0, 0.95, 0]}>
        <torusGeometry args={[1, 0.035, 12, 80]} />
        <meshStandardMaterial color="#FFFFFF" metalness={0.6} roughness={0.2} />
      </mesh>
      <mesh ref={ringB} position={[0, 0.95, 0]}>
        <torusGeometry args={[1, 0.03, 12, 80]} />
        <meshStandardMaterial color="#F2B134" metalness={0.4} roughness={0.25} />
      </mesh>
      <group ref={card} position={[0, 0.95, 0]}>
        <RoundedBox args={[1.08, 1.36, 0.06]} radius={0.04} smoothness={3}>
          <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
        </RoundedBox>
        <mesh position={[-0.2, 0.5, 0.035]}>
          <boxGeometry args={[0.5, 0.07, 0.01]} />
          <meshStandardMaterial color="#1338E6" />
        </mesh>
        {[0.3, 0.17, 0.04, -0.13, -0.26, -0.39].map((y, i) => (
          <group key={y}>
            <mesh position={[-0.06 - (i % 3) * 0.04, y, 0.035]}>
              <boxGeometry args={[0.78 - (i % 3) * 0.08, 0.035, 0.01]} />
              <meshStandardMaterial color="#0F1E36" roughness={0.6} />
            </mesh>
            {i % 2 === 0 && (
              <mesh ref={(m) => { cites.current[i / 2] = m; }} position={[0.42, y, 0.05]}>
                <sphereGeometry args={[0.045, 16, 16]} />
                <meshStandardMaterial color="#F2B134" emissive="#F2B134" emissiveIntensity={0.8} />
              </mesh>
            )}
          </group>
        ))}
      </group>
    </group>
  );
}

/* ──────────────────────────── Krama ──────────────────────────── */
// A browser whose buttons glitch with ghost copies → an agent cursor clicks
// the real ones in turn → ten proof orbs, nine verified, one failed

const BUTTONS: [number, number][] = [
  [0.28, 0.22],
  [0.5, -0.08],
  [0.16, -0.36],
];

function KramaMachine({ story }: Props) {
  const win = useRef<THREE.Group>(null);
  const buttons = useRef<(THREE.Mesh | null)[]>([]);
  const btnMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const ghosts = useRef<(THREE.Mesh | null)[]>([]);
  const ghostMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const ripples = useRef<(THREE.Mesh | null)[]>([]);
  const rippleMats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const cursor = useRef<THREE.Group>(null);
  const orbs = useRef<THREE.Group>(null);
  const orbMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const pink = useMemo(() => new THREE.Color("#FF4FD8"), []);
  const lime = useMemo(() => new THREE.Color("#A3E635"), []);
  const idle = useMemo(() => new THREE.Color("#5B4FA8"), []);

  useFrame(({ clock }) => {
    const t = chapterT(story.p, 1);
    const time = clock.elapsedTime;
    const m2 = smooth(0.8, 1.15, t);
    const m3 = smooth(1.85, 2.3, t);
    const glitch = 1 - m2;
    if (win.current) {
      win.current.rotation.x = -0.08 - m3 * 0.25;
      win.current.rotation.y = Math.sin(time * 0.5) * 0.08;
      win.current.position.y = 0.95 + m3 * 0.08;
    }
    BUTTONS.forEach(([bx, by], i) => {
      const m = buttons.current[i];
      const mat = btnMats.current[i];
      if (!m || !mat) return;
      // beat 1: buttons stutter between positions like a bad generated video
      const tick = Math.floor(time * 9 + i * 3);
      const jump = glitch * (Math.sin(tick * 12.9898 + i) > 0.55 ? 1 : 0);
      const jx = Math.sin(tick * 78.233) * 0.12 * jump;
      const jy = Math.cos(tick * 43.11) * 0.08 * jump;
      // beat 2: each is clicked in turn
      const clickAt = 1 + (i + 0.75) / 3.2;
      const clicked = smooth(clickAt, clickAt + 0.06, t);
      m.position.set(bx + jx, by + jy, 0.075 - clicked * 0.025);
      mat.color.copy(idle).lerp(pink, glitch * 0.65).lerp(lime, clicked);
      mat.emissive.copy(mat.color);
      mat.emissiveIntensity = 0.15 + clicked * 0.5;
      const g = ghosts.current[i];
      const gm = ghostMats.current[i];
      if (g && gm) {
        g.position.set(bx - 0.22 + Math.sin(tick * 3.1) * 0.06, by + 0.13 + Math.cos(tick * 5.7) * 0.04, 0.09);
        gm.opacity = glitch * (Math.sin(tick * 7.7 + i) > 0 ? 0.55 : 0.12);
        g.visible = gm.opacity > 0.01;
      }
      const rp = ripples.current[i];
      const rm = rippleMats.current[i];
      if (rp && rm) {
        const ph = Math.min(1, Math.max(0, (t - clickAt) * 5));
        rp.position.set(bx, by, 0.1);
        rp.scale.setScalar(0.05 + ph * 0.5);
        rm.opacity = ph > 0 && ph < 1 ? (1 - ph) * 0.9 : 0;
      }
    });
    if (cursor.current) {
      // the cursor glides from button to button through beat 2
      const u = Math.min(2.999, Math.max(0, (t - 1) * 3.2 - 0.25));
      const k = Math.floor(u);
      const f = THREE.MathUtils.smootherstep(u - k, 0, 0.75);
      const from = k === 0 ? [-0.7, -0.5] : BUTTONS[k - 1];
      const to = BUTTONS[k];
      const press = Math.max(0, Math.sin(Math.min(1, Math.max(0, (u - k - 0.75) * 4)) * Math.PI));
      cursor.current.position.set(lerp(from[0], to[0], f) + 0.04, lerp(from[1], to[1], f) - 0.05, 0.22 - press * 0.08);
      cursor.current.scale.setScalar(Math.max(m2 * (1 - m3 * 0.4), 0.0001));
    }
    if (orbs.current) {
      orbs.current.rotation.y = time * 0.35;
      orbs.current.rotation.z = Math.sin(time * 0.4) * 0.12;
    }
    orbMeshes.current.forEach((m, i) => {
      if (!m) return;
      const on = backOut(smooth(2.05 + i * 0.075, 2.2 + i * 0.075, t));
      m.scale.setScalar(Math.max(on, 0.0001));
    });
  });

  return (
    <group>
      <group ref={win} position={[0, 0.95, 0]}>
        <RoundedBox args={[1.9, 1.25, 0.08]} radius={0.05} smoothness={3}>
          <meshStandardMaterial color="#17132E" roughness={0.3} metalness={0.2} />
        </RoundedBox>
        <mesh position={[0, 0.555, 0.045]}>
          <boxGeometry args={[1.86, 0.12, 0.01]} />
          <meshStandardMaterial color="#2C2557" />
        </mesh>
        {["#FF4FD8", "#F2B134", "#A3E635"].map((c, i) => (
          <mesh key={c} position={[-0.84 + i * 0.07, 0.555, 0.055]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.6} />
          </mesh>
        ))}
        {[0.3, 0.16, 0.02, -0.12].map((y) => (
          <mesh key={y} position={[-0.68, y, 0.045]}>
            <boxGeometry args={[0.36, 0.05, 0.01]} />
            <meshStandardMaterial color="#3A3270" />
          </mesh>
        ))}
        {BUTTONS.map((_, i) => (
          <group key={i}>
            <RoundedBox ref={(m: THREE.Mesh | null) => { buttons.current[i] = m; }} args={[0.5, 0.15, 0.05]} radius={0.025} smoothness={2}>
              <meshStandardMaterial ref={(m: THREE.MeshStandardMaterial | null) => { btnMats.current[i] = m; }} color="#5B4FA8" roughness={0.35} />
            </RoundedBox>
            <RoundedBox ref={(m: THREE.Mesh | null) => { ghosts.current[i] = m; }} args={[0.5, 0.15, 0.03]} radius={0.025} smoothness={2}>
              <meshStandardMaterial ref={(m: THREE.MeshStandardMaterial | null) => { ghostMats.current[i] = m; }} color="#FF4FD8" emissive="#FF4FD8" emissiveIntensity={0.6} transparent opacity={0} depthWrite={false} />
            </RoundedBox>
            <mesh ref={(m) => { ripples.current[i] = m; }}>
              <ringGeometry args={[0.8, 1, 48]} />
              <meshBasicMaterial ref={(m) => { rippleMats.current[i] = m; }} color="#A3E635" transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        ))}
        <group ref={cursor}>
          {/* arrow head */}
          <mesh rotation={[0, 0, Math.PI * 0.82]} position={[0, 0, 0]}>
            <coneGeometry args={[0.07, 0.17, 3]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI * 0.82]} position={[0.045, -0.09, 0]}>
            <boxGeometry args={[0.035, 0.1, 0.03]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
        </group>
      </group>
      <group ref={orbs} position={[0, 1.0, 0]}>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * TAU;
          const failed = i === 6;
          return (
            <mesh key={i} ref={(m) => { orbMeshes.current[i] = m; }} position={[Math.cos(a) * 1.3, Math.sin(a * 2) * 0.12, Math.sin(a) * 1.3]}>
              <sphereGeometry args={[0.085, 24, 24]} />
              <meshStandardMaterial color={failed ? pink : lime} emissive={failed ? pink : lime} emissiveIntensity={0.7} roughness={0.2} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/* ──────────────────────────── NagarikOne ──────────────────────────── */
// A city where complaint pins rain onto one spot → a 50 m ring merges the
// repeats into one tall pin → routing arcs reach department towers that rise

type Pin = { x: number; z: number; base: number; cluster: boolean };

function NagarikMachine({ story }: Props) {
  const { blocks, pins } = useMemo(() => {
    const r = rng(7);
    const blocks: { x: number; z: number; h: number; c: string }[] = [];
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++) {
        if (i === 2 && j === 2) continue; // the plaza where the reports pile up
        blocks.push({ x: (i - 2) * 0.42, z: (j - 2) * 0.42, h: 0.1 + r() * 0.5, c: r() > 0.7 ? "#FFE2C4" : "#FFF3E4" });
      }
    const pins: Pin[] = [
      { x: 0, z: 0, base: 0.06, cluster: true },
      { x: 0.13, z: 0.07, base: 0.06, cluster: true },
      { x: -0.11, z: 0.1, base: 0.06, cluster: true },
      { x: 0.06, z: -0.13, base: 0.06, cluster: true },
      { x: -0.12, z: -0.08, base: 0.06, cluster: true },
    ];
    // a few honest one-off reports on rooftops elsewhere
    [3, 12, 19].forEach((k) => pins.push({ x: blocks[k].x, z: blocks[k].z, base: blocks[k].h + 0.04, cluster: false }));
    return { blocks, pins };
  }, []);
  const towers = useMemo(
    () => [
      { x: -0.84, z: -0.84, c: "#1D4ED8" },
      { x: 0.84, z: -0.84, c: "#1A0E05" },
      { x: 0.84, z: 0.84, c: "#FFFFFF" },
    ],
    []
  );
  const arcs = useMemo(
    () =>
      towers.map((tw) => {
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, 0.62, 0),
          new THREE.Vector3(tw.x * 0.5, 1.45, tw.z * 0.5),
          new THREE.Vector3(tw.x, 0.98, tw.z)
        );
        return new THREE.TubeGeometry(curve, 48, 0.018, 8, false);
      }),
    [towers]
  );
  const pinRefs = useRef<(THREE.Group | null)[]>([]);
  const ring = useRef<THREE.Mesh>(null);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const towerRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const t = chapterT(story.p, 2);
    const time = clock.elapsedTime;
    const m2 = smooth(1.05, 1.6, t);
    pins.forEach((p, i) => {
      const g = pinRefs.current[i];
      if (!g) return;
      // beat 1: pins drop in one after another and bounce
      const start = p.cluster ? 0.05 + i * 0.13 : 0.25 + (i - 5) * 0.15;
      const land = smooth(start, start + 0.28, t);
      let y = p.base + (1 - bounce(land)) * 2.4;
      let x = p.x;
      let z = p.z;
      let s = land > 0.001 ? 1 : 0;
      if (p.cluster) {
        // beat 2: repeats slide into the first report; it grows with every one
        x = lerp(p.x, 0, m2);
        z = lerp(p.z, 0, m2);
        if (i === 0) {
          s *= 1 + m2 * 1.1;
          y += m2 * 0.06;
        } else s *= 1 - m2;
      }
      g.position.set(x, y + Math.sin(time * 2 + i) * 0.015, z);
      g.scale.setScalar(Math.max(s * 1.45, 0.0001));
    });
    if (ring.current && ringMat.current) {
      const grow = smooth(1.0, 1.55, t);
      ring.current.scale.setScalar(Math.max(grow * 0.5, 0.0001));
      ringMat.current.opacity = grow * (0.85 - smooth(2.2, 2.6, t) * 0.5);
    }
    towers.forEach((_, i) => {
      const m = towerRefs.current[i];
      const rise = backOut(smooth(2.0 + i * 0.12, 2.35 + i * 0.12, t));
      if (m) {
        m.scale.set(1, Math.max(rise, 0.0001), 1);
        m.position.y = 0.05 + (0.9 * rise) / 2;
      }
      const draw = smooth(2.25 + i * 0.14, 2.65 + i * 0.14, t);
      const geo = arcs[i];
      const count = geo.index ? geo.index.count : 0;
      geo.setDrawRange(0, Math.floor((count * draw) / 3) * 3);
    });
  });

  return (
    <group>
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <boxGeometry args={[2.2, 0.05, 2.2]} />
        <meshStandardMaterial color="#F7E6D2" roughness={0.8} />
      </mesh>
      {blocks.map((b, i) => (
        <mesh key={i} position={[b.x, 0.05 + b.h / 2, b.z]} castShadow>
          <boxGeometry args={[0.3, b.h, 0.3]} />
          <meshStandardMaterial color={b.c} roughness={0.55} />
        </mesh>
      ))}
      {pins.map((p, i) => (
        <group key={i} ref={(g) => { pinRefs.current[i] = g; }}>
          <mesh position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.075, 20, 20]} />
            <meshStandardMaterial color={p.cluster ? "#1D4ED8" : "#1A0E05"} roughness={0.25} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0.09, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.05, 0.16, 16]} />
            <meshStandardMaterial color={p.cluster ? "#1D4ED8" : "#1A0E05"} roughness={0.25} />
          </mesh>
        </group>
      ))}
      <mesh ref={ring} position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.92, 1, 64]} />
        <meshBasicMaterial ref={ringMat} color="#1D4ED8" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {towers.map((tw, i) => (
        <mesh key={i} ref={(m) => { towerRefs.current[i] = m; }} position={[tw.x, 0.5, tw.z]} castShadow>
          <boxGeometry args={[0.22, 0.9, 0.22]} />
          <meshStandardMaterial color={tw.c} roughness={0.3} metalness={0.15} />
        </mesh>
      ))}
      {arcs.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial color="#1A0E05" emissive="#1A0E05" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

/* ──────────────────────────── Table + camera ──────────────────────────── */

const PEDESTALS = ["#F2B134", "#A3E635", "#1D4ED8"];
const MACHINES = [SummaidMachine, KramaMachine, NagarikMachine];

// The disc takes on a deeper shade of each chapter's colour
const DISC = ["#F4F1EA", "#0E29B5", "#231C45", "#E0530B", "#E6E3DC"].map((c) => new THREE.Color(c));
const MARKS = ["#2D2A26", ...CHAPTERS.map((c) => c.ink), "#2D2A26"].map((c) => new THREE.Color(c));

function Turntable({ story }: Props) {
  const table = useRef<THREE.Group>(null);
  const discMat = useRef<THREE.MeshStandardMaterial>(null);
  const markMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2D2A26" }), []);
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const ticks = useMemo(() => Array.from({ length: 48 }, (_, i) => (i / 48) * TAU), []);

  useFrame(({ clock }) => {
    const p = story.p;
    const time = clock.elapsedTime;
    const mobile = size.width < 768;
    // Which machine faces the camera: turns at each chapter boundary
    const turn = smooth(TURNS[0] - 0.035, TURNS[0] + 0.035, p) + smooth(TURNS[1] - 0.035, TURNS[1] + 0.035, p);
    // The intro winds the table into place as you scroll; the outro spins it away
    const wind = (1 - smooth(0, INTRO, p)) * -TAU * 0.55;
    const away = smooth(OUTRO - 0.005, 1, p) * TAU * 0.6;
    // and inside a chapter it keeps drifting a little with the scroll
    let drift = 0;
    for (let k = 0; k < 3; k++) {
      const u = chapterT(p, k) / 3;
      if (u > 0 && u < 1) drift += Math.sin(u * TAU) * 0.12;
    }
    if (table.current) table.current.rotation.y = -turn * (TAU / 3) + wind + away + drift + Math.sin(time * 0.35) * 0.02;

    const f = floodIndex(p);
    const i0 = Math.min(3, Math.floor(f));
    discMat.current?.color.copy(DISC[i0]).lerp(DISC[i0 + 1], f - i0);
    markMat.color.copy(MARKS[i0]).lerp(MARKS[i0 + 1], f - i0);

    // Camera: high and wide (table to the right of the words) for the
    // intro/outro, low and close on the front machine in the chapters
    const inC = smooth(INTRO * 0.35, INTRO + 0.02, p) * (1 - smooth(OUTRO, OUTRO + 0.04, p));
    const wideSide = mobile ? 0 : 3.9;
    const side = lerp(wideSide, mobile ? 0 : 0.95, inC);
    const camX = -side + story.mouseX * 0.35;
    const camY = lerp(mobile ? 11 : 8.2, mobile ? 4.2 : 2.35, inC) - story.mouseY * 0.25;
    const camZ = lerp(mobile ? 14 : 12.2, R + (mobile ? 10.5 : 6.1), inC);
    camera.position.set(camX, camY, camZ);
    look.set(-side, lerp(mobile ? 2.2 : 0, mobile ? -1.15 : 0.78, inC), lerp(0, R - 0.6, inC));
    camera.lookAt(look);
  });

  return (
    <group ref={table}>
      {/* the disc */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[4.7, 4.75, 0.3, 120]} />
        <meshStandardMaterial ref={discMat} color="#F4F1EA" roughness={0.5} metalness={0.08} />
      </mesh>
      {ticks.map((a, i) => (
        <mesh key={i} position={[Math.sin(a) * 4.45, 0.005, Math.cos(a) * 4.45]} rotation={[0, a, 0]} material={markMat}>
          <boxGeometry args={[0.03, 0.012, i % 4 === 0 ? 0.32 : 0.16]} />
        </mesh>
      ))}
      {MACHINES.map((Machine, k) => {
        const a = (k * TAU) / 3;
        return (
          <group key={k} position={[Math.sin(a) * R, 0, Math.cos(a) * R]} rotation={[0, a, 0]}>
            <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[1.32, 1.36, 0.16, 72]} />
              <meshStandardMaterial color={PEDESTALS[k]} roughness={0.35} metalness={0.1} />
            </mesh>
            <group position={[0, 0.16, 0]}>
              <Machine story={story} />
            </group>
          </group>
        );
      })}
    </group>
  );
}

export default function TurntableScene({ story, active }: { story: StoryState; active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ fov: 34, near: 0.1, far: 60, position: [0, 6.4, 9.6] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 8, 6]} intensity={1.6} />
      <pointLight position={[-4, 3, 4]} intensity={18} color={CHAPTERS[1].accent} distance={14} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 3]} scale={[10, 4, 1]} rotation={[Math.PI / 2.4, 0, 0]} />
        <Lightformer form="rect" intensity={1.5} color="#FFE7C2" position={[-6, 2, 2]} scale={[4, 6, 1]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={1.2} color="#C9D6FF" position={[6, 2, -2]} scale={[4, 6, 1]} rotation={[0, -Math.PI / 2, 0]} />
      </Environment>
      <Turntable story={story} />
      <ContactShadows position={[0, -0.31, 0]} scale={14} blur={2.6} opacity={0.4} far={3} resolution={512} color="#000000" />
    </Canvas>
  );
}
