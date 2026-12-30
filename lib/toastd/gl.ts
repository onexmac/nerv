// The pictures on the screen: quads from the atlases, batched while they share a texture, by premultiplied colour.
// A drawing can fade into its world's air (mix), burn (add), and catch the world's light on the edge that faces it
// (rim): that light is worked out from the drawing's own outline, so one dog is lit orange, blue or red.
import type { Atlas, AtlasFrame } from "./level";
import type { RGB } from "./palette";
import type { Sheet } from "./pix";

const VS = `#version 300 es
in vec2 p; in vec2 uv; in vec4 col; in vec4 mx; in vec4 fx;
uniform vec4 view; uniform vec3 lamp; out vec2 vUv; out vec4 vCol; out vec4 vMx; out vec4 vFx; out vec2 vL;
void main(){ vUv=uv; vCol=col; vMx=mx; vFx=fx; vL=(p-lamp.xy)*lamp.z; gl_Position=vec4(p*view.xy+view.zw,0.,1.); }`;
const FS = `#version 300 es
precision mediump float;
uniform sampler2D tex; uniform vec3 rim; uniform vec4 lit; in vec2 vUv; in vec4 vCol; in vec4 vMx; in vec4 vFx; in vec2 vL; out vec4 o;
void main(){
  vec4 c=texture(tex,vUv);
  if(vFx.z>0.){ float e=c.a*(1.-texture(tex,vUv+vFx.xy).a); c.rgb=mix(c.rgb,rim*c.a,clamp(e*vFx.z,0.,1.)); }
  c.rgb=mix(c.rgb,vMx.rgb*c.a,vMx.a);
  float q=max(0.,1.-dot(vL,vL)); q*=q;
  // what's lit gets its own colours back, and then more of them the darker it was: iron and moss come up, a bright sky doesn't burn out
  // and what isn't goes down into the world's own colour, or a dimmed orange would come out olive
  if(lit.a<1.||q>0.){ float s=max(lit.r,lit.g); vec3 low=1.-(1.-lit.a)*(1.6-0.6*rim), own=c.rgb*mix(low,vec3(1.),min(1.,q*s*1.6)); c.rgb=own+(c.a-own)*lit.rgb*q*(0.05+min(vec3(0.75),c.rgb*2.4))*0.8; }
  o=vec4(c.rgb*vCol.rgb*vCol.a, c.a*vCol.a*(1.-vFx.w));
}`;
const STRIDE = 16, MAX = 2048;

export type Look = {
  rot?: number; sx?: number; sy?: number; flip?: boolean; a?: number; tint?: RGB; mix?: RGB; k?: number; rim?: number; add?: number;
  /** held by its middle instead of its own point */ mid?: boolean;
  /** only a part of it, in shares of its box, and how much it fades across */ part?: [number, number, number, number]; fade?: [number, number]; /** and from its head to its foot */ down?: [number, number];
};

export class Paint {
  readonly gl: WebGL2RenderingContext;
  private tex: WebGLTexture[] = [];
  private size: [number, number][] = [];
  private v = new Float32Array(MAX * 4 * STRIDE);
  private n = 0;
  private now = -1;
  /** The view as `begin` set it: how tall, and its foot. */
  private at: [h: number, y: number, sx: number, sy: number] = [740, 0, 0, 0];
  private view: WebGLUniformLocation; private rim: WebGLUniformLocation; private spot: WebGLUniformLocation; private lit: WebGLUniformLocation;
  private art: number;
  /** The interface's pixel, in the tower's units. */
  px = 2;
  /** The height of the frame's foot: the interface has one grid, the screen's, whatever it's drawn over. */
  foot = 0;
  gx(x: number) { return Math.round(x / this.px) * this.px; }
  gy(y: number) { return this.foot + Math.round((y - this.foot) / this.px) * this.px; }
  private buf: WebGLBuffer;
  readonly white: number; readonly dot: number; readonly disc: number; readonly glow: number; private cut: number; private core: number; private haze: number;
  calls = 0;
  /** The light of where we are. */
  light: RGB = [1, 1, 1];

  constructor(readonly canvas: HTMLCanvasElement, readonly atlas: Atlas, images: TexImageSource[], private sheet: Sheet) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, stencil: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? ""); return x; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    ["p", "uv", "col", "mx", "fx"].forEach((n, i) => gl.bindAttribLocation(pr, i, n));
    gl.linkProgram(pr); gl.useProgram(pr);
    this.view = gl.getUniformLocation(pr, "view")!; this.rim = gl.getUniformLocation(pr, "rim")!; this.spot = gl.getUniformLocation(pr, "lamp")!; this.lit = gl.getUniformLocation(pr, "lit")!;
    this.buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.v.byteLength, gl.DYNAMIC_DRAW);
    let at = 0;
    [2, 2, 4, 4, 4].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE * 4, at * 4); at += n; });
    const ix = new Uint16Array(MAX * 6);
    for (let i = 0; i < MAX; i++) ix.set([0, 1, 2, 2, 1, 3].map((k) => i * 4 + k), i * 6);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    images.forEach((im, i) => this.add(im, atlas.textures[i].size));
    this.art = this.tex.length; this.add(sheet.canvas, [sheet.canvas.width, sheet.canvas.height], true);
    // three plain marks: a filled square, a round dot, a soft light
    const mark = (n: number, f: (r: number, x: number, y: number) => number) => {
      const c = document.createElement("canvas"); c.width = c.height = n;
      const x = c.getContext("2d")!, d = x.createImageData(n, n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; const u = (i + 0.5) / (n / 2) - 1, v = (j + 0.5) / (n / 2) - 1; d.data[k + 3] = 255 * f(Math.hypot(u, v), Math.abs(u), Math.abs(v)); }
      x.putImageData(d, 0, 0);
      return this.add(c, [n, n]);
    };
    this.white = mark(4, () => 1);
    this.dot = mark(64, (r) => Math.min(1, Math.max(0, (0.94 - r) * 20)));
    // the same, for what's drawn large: an edge of a pixel or two
    this.disc = mark(512, (r) => Math.min(1, Math.max(0, (0.921 - r) * 80)));
    this.glow = mark(128, (r) => (r < 1 ? (1 - r) ** 2.4 : 0));
    // light drawn thin: a cut diamond, and what a thread of it looks like across, its core and its haze
    this.cut = mark(128, (_, x, y) => Math.min(1, Math.max(0, (0.92 - x - y) * 14)));
    this.core = mark(32, (_, _x, y) => Math.min(1, Math.max(0, (0.94 - y) * 3.2)));
    this.haze = mark(64, (_, _x, y) => (1 - y) ** 2.6);
  }
  private add(im: TexImageSource, size: [number, number], hard = false) {
    const gl = this.gl, t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, hard ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, hard ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.now = -1;
    return this.tex.push(t) - 1 + (this.size.push(size), 0);
  }

  /** The screen: 360 units wide, h tall, its foot at y, moved by a shake. */
  begin(h: number, y: number, sx: number, sy: number) {
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform4f(this.view, 2 / 360, 2 / h, -1 + (sx * 2) / 360, -1 - ((y - sy) * 2) / h);
    this.at = [h, y, sx, sy]; this.foot = y;
    this.lamp();
    this.calls = 0;
  }
  /** A round glass at x, y: what's drawn until `clear` is seen only in there, that much bigger, with cx, cy in its middle. */
  glass(x: number, y: number, r: number, cx: number, cy: number, zoom: number) {
    this.flush();
    const gl = this.gl, [h, foot] = this.at, n = 28;
    gl.enable(gl.STENCIL_TEST); gl.clear(gl.STENCIL_BUFFER_BIT);
    gl.colorMask(false, false, false, false); gl.stencilFunc(gl.ALWAYS, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
    for (let i = 0; i < n; i++) { const a = Math.PI * (1 - i / n), b = Math.PI * (1 - (i + 1) / n), xa = x + Math.cos(a) * r, xb = x + Math.cos(b) * r, ya = Math.sin(a) * r, yb = Math.sin(b) * r; this.slab([xa, y + ya, xb, y + yb, xa, y - ya, xb, y - yb], {}); }
    this.flush();
    gl.colorMask(true, true, true, true); gl.stencilFunc(gl.EQUAL, 1, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
    gl.uniform4f(this.view, (2 * zoom) / 360, (2 * zoom) / h, -1 + ((x - cx * zoom) * 2) / 360, -1 + ((y - foot - cy * zoom) * 2) / h);
  }
  clear() {
    this.flush();
    const gl = this.gl, [h, y, sx, sy] = this.at;
    gl.disable(gl.STENCIL_TEST);
    gl.uniform4f(this.view, 2 / 360, 2 / h, -1 + (sx * 2) / 360, -1 - ((y - sy) * 2) / h);
  }
  /** A plain ring, or a part of one, from one angle to another. */
  ring(x: number, y: number, r0: number, r1: number, L: Look, a = 0, b = Math.PI * 2) {
    const n = Math.max(3, Math.ceil(((b - a) / Math.PI) * 28));
    for (let i = 0; i < n; i++) { const p = a + ((b - a) * i) / n, q = a + ((b - a) * (i + 1)) / n, c = Math.cos(p), s = Math.sin(p), d = Math.cos(q), t = Math.sin(q); this.slab([x + c * r1, y + s * r1, x + d * r1, y + t * r1, x + c * r0, y + s * r0, x + d * r0, y + t * r0], L); }
  }
  end() { this.flush(); }
  /** A light held over the tower at x, y: what's in it is lit, whatever it's made of, and the rest goes down to `rest`. No light, no change. */
  lamp(x = 0, y = 0, r = 1, c: RGB = [0, 0, 0], rest = 1) { this.flush(); this.gl.uniform3f(this.spot, x, y, 1 / r); this.gl.uniform4f(this.lit, c[0], c[1], c[2], rest); }
  /** One of the interface's drawings, its middle at x, y (./pix.ts). */
  pix(name: string, x: number, y: number, L: Look = {}) {
    const q = this.sheet.cuts[name], u = this.px, [tw, th] = this.size[this.art], x0 = x - (q.w >> 1) * u, y1 = y + ((q.h >> 1) + 1) * u, x1 = x0 + q.w * u, y0 = y1 - q.h * u;
    this.quad(this.art, [x0, y1, x1, y1, x0, y0, x1, y0], q.x / tw, q.y / th, (q.x + q.w) / tw, (q.y + q.h) / th, L);
  }
  /** A block of the interface's pixels: its foot's left corner, how many across and up. */
  block(x: number, y: number, w: number, h: number, L: Look) { const u = this.px; this.slab([x, y + h * u, x + w * u, y + h * u, x, y, x + w * u, y], L); }
  setLight(c: RGB) { this.flush(); this.light = c; this.gl.uniform3f(this.rim, c[0], c[1], c[2]); }
  private flush() {
    if (!this.n) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex[this.now]);
    // a fresh store each time: the last batch may still be drawing
    gl.bufferData(gl.ARRAY_BUFFER, this.v.byteLength, gl.DYNAMIC_DRAW);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.v, 0, this.n * 4 * STRIDE);
    gl.drawElements(gl.TRIANGLES, this.n * 6, gl.UNSIGNED_SHORT, 0);
    this.n = 0;
    this.calls++;
  }
  private quad(t: number, c: number[], u0: number, v0: number, u1: number, v1: number, L: Look, rx = 0, ry = 0) {
    if (t !== this.now || this.n === MAX) { this.flush(); this.now = t; }
    let o = this.n++ * 4 * STRIDE;
    const T = L.tint, M = L.mix, a = L.a ?? 1, V = this.v;
    for (let i = 0; i < 4; i++) {
      V[o++] = c[i * 2]; V[o++] = c[i * 2 + 1]; V[o++] = i & 1 ? u1 : u0; V[o++] = i & 2 ? v1 : v0;
      V[o++] = T ? T[0] : 1; V[o++] = T ? T[1] : 1; V[o++] = T ? T[2] : 1; V[o++] = a * (L.fade ? L.fade[i & 1] : 1) * (L.down ? L.down[i >> 1] : 1);
      V[o++] = M ? M[0] : 0; V[o++] = M ? M[1] : 0; V[o++] = M ? M[2] : 0; V[o++] = M ? (L.k ?? 1) : 0;
      V[o++] = rx; V[o++] = ry; V[o++] = L.rim ?? 0; V[o++] = L.add ?? 0;
    }
  }

  /** A drawing held at x, y by its own point; turned counterclockwise. */
  put(key: string, x: number, y: number, L: Look = {}) {
    const f: AtlasFrame | undefined = this.atlas.frames[key];
    if (!f) throw new Error("no drawing " + key);
    const [tw, th] = this.size[f.t], p = L.part ?? [0, 0, 1, 1], k = 1 / f.s, ax = L.mid ? f.w / 2 : f.ax, ay = L.mid ? f.h / 2 : f.ay;
    const sx = (L.sx ?? 1) * (L.flip ? -1 : 1) * k, sy = (L.sy ?? 1) * k, r = L.rot ?? 0, cs = Math.cos(r), sn = Math.sin(r);
    const X0 = (p[0] * f.w - ax) * sx, X1 = (p[2] * f.w - ax) * sx, Y0 = (ay - p[1] * f.h) * sy, Y1 = (ay - p[3] * f.h) * sy;
    const c = [x + X0 * cs - Y0 * sn, y + X0 * sn + Y0 * cs, x + X1 * cs - Y0 * sn, y + X1 * sn + Y0 * cs, x + X0 * cs - Y1 * sn, y + X0 * sn + Y1 * cs, x + X1 * cs - Y1 * sn, y + X1 * sn + Y1 * cs];
    // the light comes from above and behind: where is up, on the drawing itself?
    const e = 4.6;
    this.quad(f.t, c, (f.x + p[0] * f.w) / tw, (f.y + p[1] * f.h) / th, (f.x + p[2] * f.w) / tw, (f.y + p[3] * f.h) / th, L, ((sn * Math.sign(sx)) * e) / tw, (-cs * e) / th);
  }
  /** Part of a drawing pulled to four corners (head left, head right, foot left, foot right): a thing that bends is a row of them. */
  warp(key: string, part: [number, number, number, number], c: number[], L: Look = {}) {
    const f = this.atlas.frames[key], [tw, th] = this.size[f.t];
    this.quad(f.t, c, (f.x + part[0] * f.w) / tw, (f.y + part[1] * f.h) / th, (f.x + part[2] * f.w) / tw, (f.y + part[3] * f.h) / th, L);
  }
  /** A plain bar from one point to another. */
  bar(x0: number, y0: number, x1: number, y1: number, w: number, L: Look) {
    const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (-(y1 - y0) / l) * (w / 2), ny = ((x1 - x0) / l) * (w / 2);
    this.quad(this.white, [x0 + nx, y0 + ny, x1 + nx, y1 + ny, x0 - nx, y0 - ny, x1 - nx, y1 - ny], 0.3, 0.3, 0.7, 0.7, L);
  }
  /** A plain piece between two cuts (head left, head right, foot left, foot right): pieces that share a cut make one smooth band. */
  slab(c: number[], L: Look) { this.quad(this.white, c, 0.3, 0.3, 0.7, 0.7, L); }
  round(x: number, y: number, r: number, L: Look, soft = false) {
    this.quad(soft ? this.glow : r > 12 ? this.disc : this.dot, [x - r, y + r, x + r, y + r, x - r, y - r, x + r, y - r], 0, 0, 1, 1, L);
  }
  /** A small cut diamond of light, `r` from its middle to a point. */
  gem(x: number, y: number, r: number, L: Look) { this.quad(this.cut, [x - r, y + r, x + r, y + r, x - r, y - r, x + r, y - r], 0, 0, 1, 1, L); }
  /** A thread of light, soft at its edges; `fade` in its look runs from its first end to its last. `soft`, only its haze. */
  thread(x0: number, y0: number, x1: number, y1: number, w: number, L: Look, soft = false) {
    const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (-(y1 - y0) / l) * (w / 2), ny = ((x1 - x0) / l) * (w / 2);
    this.quad(soft ? this.haze : this.core, [x0 + nx, y0 + ny, x1 + nx, y1 + ny, x0 - nx, y0 - ny, x1 - nx, y1 - ny], 0.45, 0, 0.55, 1, L);
  }
  /** The same bent round, all the way or from one angle to another. */
  hoop(x: number, y: number, r: number, w: number, L: Look, a = 0, b = Math.PI * 2, soft = false) {
    const n = Math.max(2, Math.ceil(((b - a) / Math.PI) * 32)), r0 = r - w / 2, r1 = r + w / 2;
    for (let i = 0; i < n; i++) { const p = a + ((b - a) * i) / n, q = a + ((b - a) * (i + 1)) / n, c = Math.cos(p), s = Math.sin(p), d = Math.cos(q), t = Math.sin(q); this.quad(soft ? this.haze : this.core, [x + c * r1, y + s * r1, x + d * r1, y + t * r1, x + c * r0, y + s * r0, x + d * r0, y + t * r0], 0.45, 0, 0.55, 1, L); }
  }
  /** Air: a sheet of colour over the whole width, from one strength at its foot to another at its head. */
  air(y0: number, y1: number, c: RGB, a0: number, a1: number, add = 0) {
    // fade runs along u, so the sheet lies on its side
    this.quad(this.white, [-40, y0, -40, y1, 400, y0, 400, y1], 0.3, 0.3, 0.7, 0.7, { mix: c, fade: [a0, a1], add });
  }
  stop() { this.gl.getExtension("WEBGL_lose_context")?.loseContext(); }
}
