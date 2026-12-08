"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { FACTS, meet, type Fact } from "./facts";

/**
 * The cube that tells /about. Scrolling tumbles it forward a quarter turn per
 * fact (it hops as it goes and lands with a puff of small cubes); the face that
 * comes up carries the next fact. Only four faces turn toward the camera, so
 * each one is repainted with the right fact just before it comes into view —
 * any number of facts fit. The cursor tilts it.
 */

const SIZE = 2.5;
const lerp = THREE.MathUtils.lerp;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Box material slots that face the camera as the cube turns about X:
// a quarter turn brings +y to the front, then -z, then -y, then +z again
const SLOTS = [4, 2, 5, 3];

/** Draws one fact onto a square canvas */
function paint(ctx: CanvasRenderingContext2D, f: Fact, i: number, flip: boolean) {
  const S = ctx.canvas.width;
  ctx.save();
  ctx.clearRect(0, 0, S, S);
  if (flip) {
    ctx.translate(S, S);
    ctx.rotate(Math.PI);
  }
  ctx.fillStyle = f.face;
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = f.ink;
  // label
  ctx.font = `600 ${S * 0.034}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textBaseline = "top";
  ctx.fillText(`${String(i + 1).padStart(2, "0")} / ${String(FACTS.length).padStart(2, "0")}`, S * 0.08, S * 0.08);
  ctx.textAlign = "right";
  ctx.fillText(f.label.toUpperCase(), S * 0.92, S * 0.08);
  ctx.textAlign = "left";
  // the value, as big as it fits
  const text = f.value ?? "";
  let size = S * 0.62;
  ctx.font = `${size}px "Six Caps", sans-serif`;
  const max = S * 0.84;
  const w = ctx.measureText(text).width;
  if (w > max) size *= max / w;
  ctx.font = `${size}px "Six Caps", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, S / 2, S * 0.5 + size * 0.36);
  // dot and rule
  ctx.globalAlpha = 0.5;
  ctx.fillRect(S * 0.08, S * 0.86, S * 0.84, S * 0.004);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(S * 0.1, S * 0.91, S * 0.014, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `600 ${S * 0.03}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText("VISHWAS K", S * 0.92, S * 0.91);
  ctx.restore();
}

/** Tells three.js a canvas texture was redrawn */
function refresh(tex: THREE.Texture) {
  tex.needsUpdate = true;
}

function Cube() {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const puff = useRef<THREE.InstancedMesh>(null);
  const { size } = useThree();

  // Four repaintable faces + the two sides
  // which fact each repaintable face currently shows
  const painted = useRef([-1, -1, -1, -1]);
  const faces = useMemo(
    () =>
      SLOTS.map(() => {
        const c = document.createElement("canvas");
        c.width = c.height = 1024;
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        return { c, ctx: c.getContext("2d")!, tex };
      }),
    []
  );
  const materials = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: "#302c1a", roughness: 0.5 });
    const m: THREE.Material[] = Array.from({ length: 6 }, () => side);
    SLOTS.forEach((slot, k) => {
      m[slot] = new THREE.MeshStandardMaterial({ map: faces[k].tex, roughness: 0.45, metalness: 0.05 });
    });
    return m;
  }, [faces]);
  const sideMat = materials[0] as THREE.MeshStandardMaterial;

  // Repaint once the display font is ready (canvas can't wait for it itself)
  useEffect(() => {
    let live = true;
    document.fonts?.load('200px "Six Caps"').then(() => {
      if (!live) return;
      painted.current.fill(-1);
    });
    return () => {
      live = false;
    };
  }, [faces]);

  const PUFF = 18;
  const puffDirs = useMemo(
    () =>
      Array.from({ length: PUFF }, (_, i) => {
        const a = (i / PUFF) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(0.8 + (i % 3) * 0.35);
      }),
    []
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const shadow = useRef<THREE.Mesh>(null);
  const shadowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,0.85)");
    g.addColorStop(0.45, "rgba(0,0,0,0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  const sideColor = useMemo(() => new THREE.Color(), []);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    meet.clock += dt;
    const s = meet.s;
    const n = FACTS.length;
    const base = Math.floor(s);
    const frac = s - base;
    // hold on a face, then tumble to the next in the middle of each step
    const k = smooth(0.3, 0.72, frac);
    const turn = base + k;
    const cur = Math.min(n - 1, Math.round(turn));

    // repaint: the face showing, and the ones either side of it
    for (let d = -1; d <= 2; d++) {
      const fi = Math.min(n - 1, Math.max(0, cur + d));
      const step = cur + d;
      const slotK = ((step % 4) + 4) % 4;
      const face = faces[slotK];
      if (painted.current[slotK] !== fi) {
        painted.current[slotK] = fi;
        paint(face.ctx, FACTS[fi], fi, SLOTS[slotK] === 5);
        refresh(face.tex);
      }
    }

    // tumble about X, hop while turning, squash on landing
    const hop = Math.sin(Math.PI * k) * 0.55;
    if (body.current) {
      body.current.rotation.x = turn * (Math.PI / 2);
      body.current.position.y = hop;
    }
    if (shadow.current) shadow.current.scale.setScalar(1 - hop * 0.35);
    if (k > 0.98 && meet.landed !== base + 1) {
      meet.landed = base + 1;
      meet.landAt = meet.clock;
    } else if (k < 0.02 && meet.landed !== base) {
      meet.landed = base;
      meet.landAt = meet.clock;
    }
    const since = meet.clock - meet.landAt;
    const squash = since < 0.5 ? Math.sin((since / 0.5) * Math.PI) * 0.06 * (1 - since / 0.5) : 0;
    g.scale.set(1 + squash, 1 - squash, 1 + squash);

    // cursor tilt + a slow sway; smaller and higher on phones
    meet.mx = lerp(meet.mx, meet.tx, 0.06);
    meet.my = lerp(meet.my, meet.ty, 0.06);
    g.rotation.y = meet.mx * 0.55 + Math.sin(meet.clock * 0.6) * 0.06;
    g.rotation.z = -meet.mx * 0.08;
    g.rotation.x = meet.my * 0.18;
    const narrow = size.width < 700;
    const fit = narrow ? Math.min(1, size.width / 420) * 0.78 : 1;
    // (drops in from above when the page lands)
    g.position.set(narrow ? 0 : size.width > 1100 ? 1.2 : 0.8, (narrow ? 0.35 : 0) + (1 - meet.drop) * 7, 0);
    g.scale.multiplyScalar(fit);

    // sides take the current face's colour
    sideColor.set(FACTS[cur].face).multiplyScalar(0.72);
    sideMat.color.lerp(sideColor, 0.12);

    // landing puff
    if (puff.current) {
      const life = Math.min(1, since / 0.9);
      for (let i = 0; i < PUFF; i++) {
        const d = puffDirs[i];
        const r = life * 2.2;
        dummy.position.set(d.x * r, -SIZE / 2 + 0.1 + Math.sin(life * Math.PI) * 0.6 * (0.6 + (i % 2) * 0.5), d.z * r);
        const sc = since < 0.9 ? (1 - life) * 0.16 : 0.0001;
        dummy.scale.setScalar(sc);
        dummy.rotation.set(life * 6 + i, life * 4, 0);
        dummy.updateMatrix();
        puff.current.setMatrixAt(i, dummy.matrix);
      }
      puff.current.instanceMatrix.needsUpdate = true;
      (puff.current.material as THREE.MeshStandardMaterial).color.set(FACTS[cur].face);
    }
  });

  return (
    <group ref={group}>
      <mesh ref={body} material={materials}>
        <boxGeometry args={[SIZE, SIZE, SIZE]} />
      </mesh>
      <instancedMesh ref={puff} args={[undefined, undefined, PUFF]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.5} />
      </instancedMesh>
      {/* soft shadow: shrinks while the cube is in the air */}
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} position={[0, -SIZE / 2 - 0.01, 0]}>
        <planeGeometry args={[SIZE * 2.2, SIZE * 2.2]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.55} />
      </mesh>
    </group>
  );
}

export default function MeetCube({ active }: { active: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 1.6, 9.2] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 7, 6]} intensity={1.4} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 4]} scale={[10, 4, 1]} rotation={[Math.PI / 2.4, 0, 0]} />
        <Lightformer form="rect" intensity={1.2} color="#FFE7C2" position={[-6, 2, 2]} scale={[4, 6, 1]} rotation={[0, Math.PI / 2, 0]} />
      </Environment>
      <Cube />
    </Canvas>
  );
}
