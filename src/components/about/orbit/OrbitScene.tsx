"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { PROJECTS } from "@/data/projects";
import { BEATS, orbit as state } from "./beats";

/**
 * "One seed": the /about story in 3D, timed from the moment the page lands.
 *
 *   seed      2023, a single small core appears
 *   ignite    summer '24, the core grows, glows and throws off sparks
 *   moons     six hackathons spawn on an inner ring
 *   projects  twelve blocks, one per project in its own colour, fly in from
 *             far away and settle on an outer ring
 *   now       the Krama block steps out of orbit and hangs above the core
 *
 * Afterwards it keeps orbiting; pointing at a block names it, clicking opens it.
 */

const lerp = THREE.MathUtils.lerp;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const backOut = (x: number) => {
  const t = clamp01(x);
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const at = (id: (typeof BEATS)[number]["id"]) => BEATS.find((b) => b.id === id)!.at;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const KRAMA = PROJECTS.findIndex((p) => p.slug === "krama");
const SPARKS = 90;

function Orbit({ colors }: { colors: { primary: string; secondary: string } }) {
  const root = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const coreMat = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.Mesh>(null);
  const sparks = useRef<THREE.Points>(null);
  const moons = useRef<(THREE.Mesh | null)[]>([]);
  const blocks = useRef<(THREE.Group | null)[]>([]);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const { size, viewport, camera, gl } = useThree();
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);

  // Where each project block flies in from, and each spark's direction
  const seeds = useMemo(() => {
    const r = rng(7);
    const from = PROJECTS.map(() => {
      const v = new THREE.Vector3(r() - 0.5, r() - 0.3, r() - 0.5).normalize();
      return v.multiplyScalar(9 + r() * 4);
    });
    const dirs = Array.from({ length: SPARKS }, () =>
      new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(0.6 + r() * 1.8)
    );
    const spin = PROJECTS.map(() => [r() * 2 - 1, r() * 2 - 1]);
    return { from, dirs, spin };
  }, []);
  const sparkGeom = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3));
    return geo;
  }, []);

  const tmp = useMemo(() => new THREE.Vector3(), []);
  const glow = useMemo(() => new THREE.Color(colors.secondary), [colors.secondary]);
  const kramaPink = useMemo(() => new THREE.Color(PROJECTS[KRAMA]?.theme.accent ?? "#FF4FD8"), []);

  useFrame((_, dt) => {
    const t = state.t;
    const now = state.clock;
    const g = root.current;
    if (!g) return;

    // whole system: slow spin, a tilt toward the cursor, smaller on phones
    g.rotation.y += dt * 0.12;
    g.rotation.x = lerp(g.rotation.x, 0.32 + state.my * 0.18, 0.05);
    g.rotation.z = lerp(g.rotation.z, -state.mx * 0.12, 0.05);
    // Desktop: a big system behind the headline, right of centre; phones: centred
    const wide = size.width >= 700;
    g.scale.setScalar(wide ? 0.86 : 1.02);
    g.position.x = lerp(g.position.x, wide ? viewport.width * 0.1 : 0, 0.2);
    g.position.y = wide ? -0.15 : -0.1;

    // ─── seed → ignite ───
    const seed = backOut((t - at("seed")) / 0.9);
    const ign = ease((t - at("ignite")) / 1.0);
    const pulse = 1 + Math.sin(now * 2.4) * 0.04 * ign;
    if (core.current) {
      core.current.scale.setScalar((0.35 * seed + 0.45 * ign) * pulse);
      core.current.rotation.y += dt * (0.3 + ign * 0.9);
      core.current.rotation.x += dt * 0.2;
    }
    if (coreMat.current) {
      coreMat.current.emissive.copy(glow);
      coreMat.current.emissiveIntensity = 0.04 + ign * (0.22 + Math.sin(now * 3) * 0.06);
    }
    if (halo.current) {
      const h = ease((t - at("ignite") - 0.2) / 0.8);
      halo.current.scale.setScalar(0.2 + h * 0.85);
      (halo.current.material as THREE.MeshBasicMaterial).opacity = h * 0.35;
      halo.current.rotation.z += dt * 0.6;
    }
    // sparks burst out on ignition, then drift as dust
    if (sparks.current) {
      const attr = sparks.current.geometry.getAttribute("position") as THREE.BufferAttribute;
      const pos = attr.array as Float32Array;
      const burst = ease((t - at("ignite")) / 1.4);
      const settle = 0.55 + 0.45 * (1 - ease((t - at("ignite") - 1.4) / 2));
      for (let i = 0; i < SPARKS; i++) {
        const d = seeds.dirs[i];
        const k = burst * settle * (1 + Math.sin(now * 0.8 + i) * 0.08);
        pos[i * 3] = d.x * k * 1.6;
        pos[i * 3 + 1] = d.y * k * 1.6;
        pos[i * 3 + 2] = d.z * k * 1.6;
      }
      attr.needsUpdate = true;
      (sparks.current.material as THREE.PointsMaterial).opacity = burst * 0.8;
    }

    // ─── six hackathon moons on the inner ring ───
    const ringIn = ease((t - at("moons")) / 0.8);
    if (ringA.current) {
      ringA.current.scale.setScalar(Math.max(0.001, ringIn));
      (ringA.current.material as THREE.MeshBasicMaterial).opacity = ringIn * 0.35;
    }
    moons.current.forEach((m, i) => {
      if (!m) return;
      const s = backOut((t - at("moons") - 0.15 - i * 0.14) / 0.6);
      const a = (i / 6) * Math.PI * 2 + now * 0.45;
      m.position.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55);
      m.scale.setScalar(Math.max(0.001, s));
    });

    // ─── twelve project blocks fly in to the outer ring ───
    const ringOut = ease((t - at("projects")) / 1.2);
    if (ringB.current) {
      ringB.current.scale.setScalar(Math.max(0.001, ringOut));
      (ringB.current.material as THREE.MeshBasicMaterial).opacity = ringOut * 0.25;
    }
    const step = ease((t - at("now")) / 1.1);
    blocks.current.forEach((b, i) => {
      if (!b) return;
      const k = ease((t - at("projects") - i * 0.09) / 1.1);
      const a = (i / PROJECTS.length) * Math.PI * 2 + now * 0.16;
      tmp.set(Math.cos(a) * 2.55, Math.sin(a * 2) * 0.12, Math.sin(a) * 2.55);
      const from = seeds.from[i];
      b.position.set(lerp(from.x, tmp.x, k), lerp(from.y, tmp.y, k), lerp(from.z, tmp.z, k));
      let s = k;
      if (i === KRAMA) {
        // the one being built now steps out, above the core
        b.position.set(lerp(b.position.x, 0, step), lerp(b.position.y, 1.45, step), lerp(b.position.z, 0, step));
        s = k * (1 + step * 0.55 + Math.sin(now * 3.2) * 0.06 * step);
      }
      if (state.hover === i) s *= 1.45;
      const cur = b.scale.x;
      b.scale.setScalar(Math.max(0.001, lerp(cur, s, 0.2)));
      b.rotation.x += dt * (0.4 + seeds.spin[i][0] * 0.4) + (i === KRAMA ? dt * step * 1.4 : 0);
      b.rotation.y += dt * (0.4 + seeds.spin[i][1] * 0.4);
    });

    // ─── Picking: the canvas sits under the text, so read the cursor directly ───
    let hit = -1;
    if (t > at("projects") + 1.2 && state.cx > -1e3) {
      const rect = gl.domElement.getBoundingClientRect();
      if (state.cx >= rect.left && state.cx <= rect.right && state.cy >= rect.top && state.cy <= rect.bottom) {
        ndc.set(((state.cx - rect.left) / rect.width) * 2 - 1, -((state.cy - rect.top) / rect.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const live = blocks.current.filter((b): b is THREE.Group => !!b);
        const first = ray.intersectObjects(live, true)[0];
        let o: THREE.Object3D | null = first?.object ?? null;
        while (o && o.userData.block === undefined) o = o.parent;
        if (o) hit = o.userData.block as number;
      }
    }
    if (hit !== state.hover) {
      state.hover = hit;
      state.onHover?.(hit);
    }
  });

  return (
    <group ref={root} position={[0, -0.1, 0]}>
      {/* core */}
      <mesh ref={core} scale={0.001}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial ref={coreMat} color={colors.primary} roughness={0.35} metalness={0.15} flatShading />
      </mesh>
      <mesh ref={halo} rotation={[Math.PI / 2, 0, 0]} scale={0.001}>
        <torusGeometry args={[0.85, 0.012, 8, 96]} />
        <meshBasicMaterial color={colors.secondary} transparent opacity={0} />
      </mesh>
      <points ref={sparks} geometry={sparkGeom}>
        <pointsMaterial color={colors.secondary} size={0.045} transparent opacity={0} depthWrite={false} />
      </points>

      {/* hackathon ring */}
      <mesh ref={ringA} rotation={[Math.PI / 2, 0, 0]} scale={0.001}>
        <torusGeometry args={[1.55, 0.006, 6, 128]} />
        <meshBasicMaterial color="#302c1a" transparent opacity={0} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            moons.current[i] = m;
          }}
          scale={0.001}
        >
          <sphereGeometry args={[0.11, 24, 24]} />
          <meshStandardMaterial color="#F37021" roughness={0.4} emissive="#F37021" emissiveIntensity={0.15} />
        </mesh>
      ))}

      {/* project ring */}
      <mesh ref={ringB} rotation={[Math.PI / 2, 0, 0]} scale={0.001}>
        <torusGeometry args={[2.55, 0.005, 6, 160]} />
        <meshBasicMaterial color="#302c1a" transparent opacity={0} />
      </mesh>
      {PROJECTS.map((p, i) => (
        <group
          key={p.slug}
          ref={(gr) => {
            blocks.current[i] = gr;
          }}
          userData={{ block: i }}
          scale={0.001}
        >
          <RoundedBox args={[0.3, 0.3, 0.3]} radius={0.06} smoothness={3}>
            <meshStandardMaterial
              color={p.theme.accent}
              roughness={0.3}
              metalness={0.1}
              emissive={i === KRAMA ? kramaPink : p.theme.accent}
              emissiveIntensity={i === KRAMA ? 0.35 : 0.08}
            />
          </RoundedBox>
        </group>
      ))}
    </group>
  );
}

export default function OrbitScene({ active }: { active: boolean }) {
  // This visit's palette (set on <html> by the head script)
  const colors = useMemo(() => {
    const cs = getComputedStyle(document.documentElement);
    return {
      primary: cs.getPropertyValue("--pal-primary").trim() || "#55b1ff",
      secondary: cs.getPropertyValue("--pal-secondary").trim() || "#ffd955",
    };
  }, []);
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ fov: 35, near: 0.1, far: 60, position: [0, 1.8, 9.4] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 5]} intensity={1.5} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 3]} scale={[10, 4, 1]} rotation={[Math.PI / 2.4, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#FFE7C2" position={[-6, 2, 2]} scale={[4, 6, 1]} rotation={[0, Math.PI / 2, 0]} />
      </Environment>
      <Orbit colors={colors} />
    </Canvas>
  );
}

