/**
 * LiquidRenderer — draws palette blobs as one messy, living liquid.
 *
 * Every blob is a circle whose edge is churned by flowing noise (not tidy
 * waves), so the outline ripples, bulges and drifts the way a liquid does.
 * Blobs melt into each other with a wide smooth union: bridges stretch
 * between them before they touch. The edge is dragged toward the cursor,
 * and fast scrolling squashes, stretches and agitates everything.
 *
 * Small "droplets" (cursor trail) use the same field, so they merge into the
 * big shapes when they come close.
 *
 * Plain WebGL 1 with one full-screen triangle: no scene graph, no textures.
 */

export const MAX_BLOBS = 8;

export type Blob = {
  x: number;
  y: number;
  r: number;
  color: [number, number, number];
  /** How much noisy churn the edge gets (0 = calm droplet, 1 = full) */
  mess?: number;
};

export type LiquidFrame = {
  blobs: Blob[];
  time: number;
  /** Cursor in canvas pixels */
  mouse: [number, number];
  /** How far the edge reaches toward the cursor, in canvas pixels */
  pull: number;
  /** Scroll velocity, -1..1 */
  velocity: number;
};

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uDpr;
uniform vec2 uMouse;
uniform float uPull;
uniform float uVel;
uniform int uCount;
uniform vec4 uBlob[${MAX_BLOBS}];
uniform vec3 uCol[${MAX_BLOBS}];

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
// Two octaves, roughly -1..1: big soft lobes, no fine grain
float fbm(vec2 p) {
  float v = noise(p) * 0.66 + noise(p * 2.03 + 17.1) * 0.34;
  return (v - 0.5) * 2.4;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float aa = 1.0 * uDpr;
  float speed = abs(uVel);
  float t = uTime;

  // Cursor drag: a wide gaussian reach plus a tighter tip
  vec2 m = p - uMouse;
  float mm = dot(m, m);
  float s1 = 230.0 * uDpr;
  float s2 = 90.0 * uDpr;
  float pull = uPull * (0.65 * exp(-mm / (s1 * s1)) + 0.35 * exp(-mm / (s2 * s2)));

  float dU = 1e5;
  float best = 1e5;
  vec3 nearest = vec3(0.0);
  float ds[${MAX_BLOBS}];
  float k = 130.0 * uDpr;

  for (int i = 0; i < ${MAX_BLOBS}; i++) {
    ds[i] = 1e5;
    if (i >= uCount) break;
    vec4 b = uBlob[i];
    vec2 q = p - b.xy;
    // Scroll squash & stretch: taller and thinner the faster it moves
    q.y /= 1.0 + speed * 0.22;
    q.x *= 1.0 + speed * 0.08;
    float len = length(q);
    float d = len - b.z;

    float amp = min(b.z * 0.14, 75.0 * uDpr) * (1.0 + speed * 1.8) * b.w;
    // Noise only near the edge (big speed-up for everything far from it)
    if (amp > 0.0 && abs(d) < amp * 2.5 + k + uPull) {
      vec2 dir = q / max(len, 1.0);
      float seed = float(i) * 7.31;
      // Sample along the outline so the edge churns, never sprouts islands
      vec2 np = dir * (b.z / (300.0 * uDpr)) + vec2(t * 0.38 + seed, -t * 0.29);
      // big slow lobes + a lively ripple riding on them
      float n = fbm(np) + 0.18 * fbm(np * 2.6 - vec2(t * 1.1, seed));
      // slow breathing of the whole shape
      n += 0.25 * sin(t * 0.7 + seed);
      d += amp * n;
    } else if (b.w <= 0.0) {
      d += 0.08 * b.z * sin(atan(q.y, q.x) * 3.0 + t * 3.0 + float(i));
    }
    d -= pull;
    ds[i] = d;
    // Merge width follows the blob's size: droplets melt in without swelling
    dU = (i == 0) ? d : smin(dU, d, min(k, b.z * 1.6 + 8.0 * uDpr));
    if (d < best) { best = d; nearest = uCol[i]; }
  }

  // Necks take the nearest blob's colour; inside, later blobs sit on top
  vec3 col = nearest;
  for (int i = 0; i < ${MAX_BLOBS}; i++) {
    if (i >= uCount) break;
    col = mix(col, uCol[i], smoothstep(aa, -aa, ds[i]));
  }
  float alpha = smoothstep(aa, -aa, dU);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) throw new Error("shader");
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error("liquid shader: " + log);
  }
  return s;
}

export class LiquidRenderer {
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram | null = null;
  private buf: WebGLBuffer | null = null;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private blobBuf = new Float32Array(MAX_BLOBS * 4);
  private colBuf = new Float32Array(MAX_BLOBS * 3);
  readonly dpr: number;

  /** Returns null when WebGL is unavailable (the DOM shapes stay visible then) */
  static create(canvas: HTMLCanvasElement, dpr: number) {
    try {
      const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl) return null;
      return new LiquidRenderer(gl, dpr);
    } catch (err) {
      console.warn("[liquid] falling back to DOM shapes:", err);
      return null;
    }
  }

  private constructor(gl: WebGLRenderingContext, dpr: number) {
    this.gl = gl;
    this.dpr = dpr;
    const prog = gl.createProgram();
    if (!prog) throw new Error("program");
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("liquid link");
    gl.useProgram(prog);
    this.prog = prog;

    const buf = gl.createBuffer();
    this.buf = buf;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    // One triangle covering the whole viewport
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const n of ["uRes", "uTime", "uDpr", "uMouse", "uPull", "uVel", "uCount", "uBlob", "uCol"]) {
      this.u[n] = gl.getUniformLocation(prog, n);
    }
    gl.clearColor(0, 0, 0, 0);
  }

  resize(w: number, h: number) {
    const c = this.gl.canvas as HTMLCanvasElement;
    const W = Math.max(1, Math.round(w * this.dpr));
    const H = Math.max(1, Math.round(h * this.dpr));
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
  }

  render(f: LiquidFrame) {
    const gl = this.gl;
    const c = gl.canvas as HTMLCanvasElement;
    const d = this.dpr;
    const n = Math.min(f.blobs.length, MAX_BLOBS);
    for (let i = 0; i < n; i++) {
      const b = f.blobs[i];
      this.blobBuf.set([b.x * d, b.y * d, b.r * d, b.mess ?? 1], i * 4);
      this.colBuf.set(b.color, i * 3);
    }
    gl.viewport(0, 0, c.width, c.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(this.u.uRes, c.width, c.height);
    gl.uniform1f(this.u.uTime, f.time);
    gl.uniform1f(this.u.uDpr, d);
    gl.uniform2f(this.u.uMouse, f.mouse[0] * d, f.mouse[1] * d);
    gl.uniform1f(this.u.uPull, f.pull * d);
    gl.uniform1f(this.u.uVel, f.velocity);
    gl.uniform1i(this.u.uCount, n);
    gl.uniform4fv(this.u.uBlob, this.blobBuf);
    gl.uniform3fv(this.u.uCol, this.colBuf);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Clears the canvas (nothing to draw) */
  clear() {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }

  // Free GPU objects but keep the context: React may mount again on the same
  // canvas (dev Strict Mode), and a lost context can't be reused
  dispose() {
    this.gl.deleteProgram(this.prog);
    this.gl.deleteBuffer(this.buf);
  }
}
