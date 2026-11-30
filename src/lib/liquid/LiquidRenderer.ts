/**
 * LiquidRenderer — draws up to MAX_BLOBS palette blobs as one liquid.
 *
 * Each blob is a circle (centre + radius, in canvas pixels) whose edge
 * undulates slowly. Blobs merge with a smooth union, so where two meet a
 * soft neck forms instead of a hard overlap. The edge also bulges toward the
 * cursor and wobbles harder (and stretches) with scroll speed.
 *
 * Plain WebGL 1 with one full-screen triangle: no scene graph, no textures.
 */

export const MAX_BLOBS = 4;

export type Blob = { x: number; y: number; r: number; color: [number, number, number] };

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
uniform vec3 uBlob[${MAX_BLOBS}];
uniform vec3 uCol[${MAX_BLOBS}];

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// Slow, seamless edge undulation from a few angular waves
float wobble(vec2 q, float ph) {
  float a = atan(q.y, q.x);
  return sin(3.0 * a + uTime * 0.9 + ph) * 0.5
       + sin(5.0 * a - uTime * 1.3 + ph * 2.0) * 0.3
       + sin(2.0 * a + uTime * 0.6 + ph * 3.0) * 0.2;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float aa = 1.0 * uDpr;
  float speed = abs(uVel);
  float sigma = 170.0 * uDpr;
  vec2 m = p - uMouse;
  float pull = uPull * exp(-dot(m, m) / (sigma * sigma));

  float dU = 1e5;
  float best = 1e5;
  vec3 nearest = vec3(0.0);
  float ds[${MAX_BLOBS}];

  for (int i = 0; i < ${MAX_BLOBS}; i++) {
    ds[i] = 1e5;
    if (i >= uCount) break;
    vec3 b = uBlob[i];
    vec2 q = p - b.xy;
    // Fast scrolling stretches the liquid along the scroll direction
    q.y /= 1.0 + speed * 0.07;
    float amp = min(b.z * 0.025, 24.0 * uDpr) * (1.0 + speed * 2.2);
    float d = length(q) - b.z + amp * wobble(q, float(i) * 1.7);
    d -= pull;
    ds[i] = d;
    dU = (i == 0) ? d : smin(dU, d, 70.0 * uDpr);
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
  private blobBuf = new Float32Array(MAX_BLOBS * 3);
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
      this.blobBuf.set([b.x * d, b.y * d, b.r * d], i * 3);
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
    gl.uniform3fv(this.u.uBlob, this.blobBuf);
    gl.uniform3fv(this.u.uCol, this.colBuf);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Free GPU objects but keep the context: React may mount again on the same
  // canvas (dev Strict Mode), and a lost context can't be reused
  dispose() {
    this.gl.deleteProgram(this.prog);
    this.gl.deleteBuffer(this.buf);
  }
}
