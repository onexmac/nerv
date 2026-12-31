// The bench's Route: a room's ideal way up, drawn over the room. A number where he stands or hangs, his line to the next one,
// what he does there or on the way, and a wedge as wide as a sling from there may be off. The lines are the real ones:
// scripts/toastd/route.mjs plays every room with everything in it moving, and writes down where he went.
import { W } from "./level";
import { UI } from "./palette";

type Spot = [x: number, y: number];
export type Leg = { how: string; from: Spot; to: Spot; /** how far off it may be, and its middle, in degrees */ deg?: number; a?: number; pts?: Spot[]; marks?: [what: string, x: number, y: number][]; shots?: Spot[] };
const cap = (s: string) => (s === "again" ? "Second jump" : s[0].toUpperCase() + s.slice(1));

export class Route {
  readonly el = document.createElement("canvas");
  private c = this.el.getContext("2d")!;
  private was = "";
  on = false;
  constructor(private rooms: Leg[][], private floors: number[]) { this.el.className = "td-route"; this.el.setAttribute("aria-hidden", "true"); }

  /** Over the room he is in, while that's asked for. `cam` is the height at the frame's foot, `unit` how many of the page's pixels one
   *  of the room's is, `head` how many of the page's the bar takes, and `sharp` how many of the screen's go to one of those. */
  draw(room: number, cam: number, unit: number, w: number, h: number, head: number, sharp: number) {
    const key = this.on ? [room, cam.toFixed(1), unit, w, h, sharp].join() : "";
    if (key === this.was) return;
    this.was = key;
    const c = this.c, base = this.floors[room];
    this.el.width = Math.round(w * sharp); this.el.height = Math.round(h * sharp);
    if (!this.on || !this.rooms[room]) return;
    c.setTransform(sharp, 0, 0, sharp, 0, 0); c.lineJoin = "round"; c.textBaseline = "middle"; c.textAlign = "center";
    const at = ([x, y]: Spot): Spot => [x * unit, h - (y + base - cam) * unit];
    const disc = (x: number, y: number, r: number, q: string) => { c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    /** His way, a light line with a dark edge; in short strokes where he swings, or where he shoots. */
    const line = (pts: Spot[], strokes = false) => {
      c.beginPath(); pts.map(at).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.setLineDash(strokes ? [5, 5] : []); c.strokeStyle = UI.ink; c.globalAlpha = 0.5; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1; c.strokeStyle = UI.paper; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]);
    };
    const type = (size: number, weight: number) => { c.font = `${weight} ${size}px ${getComputedStyle(this.el).fontFamily}`; };
    const legs = this.rooms[room], stops: { p: Spot; does: string[] }[] = [];
    const stop = (p: Spot) => { let s = stops.findLast((q) => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < 26); if (!s) stops.push(s = { p, does: [] }); return s; };
    const said: [text: string, p: Spot, off: number][] = [];
    let last: Spot | null = null;
    for (const l of legs) {
      // on a chain he lets go somewhere else than he took hold: that much of the way he swings
      const go = /^(sling|up)/.test(l.how) && l.pts ? l.pts[0] : l.from;
      if (last && Math.hypot(last[0] - go[0], last[1] - go[1]) > 3) line([last, go], true);
      last = l.to;
      const s = stop(go), did = l.how.split(" ")[0];
      if (l.deg && l.a !== undefined && (did === "sling" || did === "up")) {
        // as wide as he may be off
        const [x, y] = at(go), a = (-l.a * Math.PI) / 180, k = (l.deg * Math.PI) / 360, R = 78 * unit;
        c.beginPath(); c.moveTo(x, y); c.arc(x, y, R, a - k, a + k); c.closePath(); c.fillStyle = UI.paper; c.globalAlpha = 0.24; c.fill(); c.globalAlpha = 0.8; c.strokeStyle = UI.paper; c.lineWidth = 0.8; c.stroke(); c.globalAlpha = 1;
      }
      if (did !== "sling") s.does.push(did === "up" ? "roll up" : did);
      for (const q of l.shots ?? []) { line([l.from, q], true); const [x, y] = at(q); for (const [t, o] of [[UI.ink, 4.5], [UI.paper, 1.8]] as const) { c.strokeStyle = t; c.lineWidth = o; c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x + 6, y - 6); c.lineTo(x - 6, y + 6); c.stroke(); } }
      if (l.pts && l.pts.length > 1) line(l.pts);
      for (const [what, x, y] of l.marks ?? []) { disc(...at([x, y]), 5, UI.ink); disc(...at([x, y]), 3.4, UI.paper); said.push([what, [x, y], 10]); }
      if (l === legs[legs.length - 1]) { disc(...at(l.to), 7, UI.ink); disc(...at(l.to), 5, UI.paper); }
    }
    stops.forEach((s, i) => {
      const [x, y] = at(s.p);
      disc(x, y, 12.5, UI.ink); disc(x, y, 11, UI.paper); type(13, 700); c.fillStyle = UI.ink; c.fillText(String(i + 1), x, y + 0.5);
      if (s.does.length) said.push([s.does.join(", "), s.p, 17]);
    });
    // beside its place, on the side towards the middle, or wherever else there is room for it
    const HIGH = 24, full = stops.map((s) => { const [x, y] = at(s.p); return [x - 14, y - 14, 28, 28]; });
    type(12.5, 600);
    for (const [t, p, off] of said) {
      const text = cap(t), [x, y] = at(p), wide = c.measureText(text).width + 20, right = [x + off, y - HIGH / 2], left = [x - off - wide, y - HIGH / 2], mid = Math.max(8, Math.min(w - 8 - wide, x - wide / 2));
      // never under the bar
      const free = ([a, b]: number[]) => a >= 8 && a + wide <= w - 8 && b >= head + 4 && b + HIGH <= h - 6 && !full.some(([i, j, m, n]) => a < i + m && a + wide > i && b < j + n && b + HIGH > j);
      const [x0, y0] = [...(p[0] < W / 2 ? [right, left] : [left, right]), [mid, y + off], [mid, y - off - HIGH]].find(free) ?? right;
      full.push([x0, y0, wide, HIGH]);
      c.fillStyle = UI.key; c.beginPath(); c.roundRect(x0, y0, wide, HIGH, HIGH / 2); c.fill(); c.fillStyle = UI.paper; c.fillText(text, x0 + wide / 2, y0 + HIGH / 2 + 0.5);
    }
  }
}
