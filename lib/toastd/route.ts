// The bench's Route: a room's ideal way up, drawn over the room. A number where he stands or hangs, his line to the next one,
// what he does there or on the way, and a wedge as wide as a sling from there may be off. The lines are the real ones:
// scripts/toastd/route.mjs plays every room with everything in it moving, and writes down where he went.
import { W } from "./level";

type Spot = [x: number, y: number];
export type Leg = { how: string; from: Spot; to: Spot; /** how far off it may be, and its middle, in degrees */ deg?: number; a?: number; pts?: Spot[]; marks?: [what: string, x: number, y: number][]; shots?: Spot[] };
const FONT = '"Chakra Petch", system-ui, sans-serif';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export class Route {
  readonly el = document.createElement("canvas");
  private c = this.el.getContext("2d")!;
  private was = "";
  on = false;
  constructor(private rooms: Leg[][], private floors: number[]) { this.el.className = "td-route"; this.el.setAttribute("aria-hidden", "true"); }

  /** Over the room he is in, while that's asked for. `cam` is the height at the frame's foot, `unit` how many pixels one of the room's is. */
  draw(room: number, cam: number, unit: number, w: number, h: number, sharp: number) {
    const key = this.on ? [room, cam.toFixed(1), unit, w, h, sharp].join() : "";
    if (key === this.was) return;
    this.was = key;
    this.el.width = Math.round(w * sharp); this.el.height = Math.round(h * sharp);
    if (!this.on || !this.rooms[room]) return;
    const css = getComputedStyle(this.el), INK = css.getPropertyValue("--td-ink"), PAPER = css.getPropertyValue("--td-paper");
    const c = this.c, base = this.floors[room], at = ([x, y]: Spot): Spot => [x * unit, h - (y + base - cam) * unit];
    c.scale(sharp, sharp); c.lineCap = c.lineJoin = "round";
    const legs = this.rooms[room], stops: { p: Spot; does: string[] }[] = [];
    const stop = (p: Spot) => { let s = stops.findLast((q) => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < 26); if (!s) stops.push(s = { p, does: [] }); return s; };
    const line = (pts: Spot[], dash: number[] = []) => {
      const trace = () => { c.beginPath(); pts.forEach((p, i) => { const [x, y] = at(p); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); };
      c.setLineDash([]); trace(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
      c.setLineDash(dash); trace(); c.strokeStyle = PAPER; c.lineWidth = 3; c.stroke(); c.setLineDash([]);
    };
    const words: [text: string, p: Spot, off: number][] = [];
    let last: Spot | null = null;
    for (const l of legs) {
      // on a chain he lets go somewhere else than he took hold: that much of the way he swings
      const go = /^(sling|up)/.test(l.how) && l.pts ? l.pts[0] : l.from;
      if (last && Math.hypot(last[0] - go[0], last[1] - go[1]) > 3) line([last, go], [1, 8]);
      last = l.to;
      const s = stop(go), did = l.how.split(" ")[0];
      if (l.deg && l.a !== undefined && (did === "sling" || did === "up")) {
        // as wide as he may be off
        const [x, y] = at(go), a = (-l.a * Math.PI) / 180, k = (l.deg * Math.PI) / 360;
        c.beginPath(); c.moveTo(x, y); c.arc(x, y, 84, a - k, a + k); c.closePath(); c.fillStyle = PAPER; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      }
      if (did !== "sling") s.does.push(did === "up" ? "roll up" : did);
      for (const q of l.shots ?? []) {
        line([l.from, q], [1, 8]);
        const [x, y] = at(q); c.strokeStyle = INK; c.lineWidth = 7;
        for (const pass of [0, 1]) { if (pass) { c.strokeStyle = PAPER; c.lineWidth = 3; } c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x + 6, y - 6); c.lineTo(x - 6, y + 6); c.stroke(); }
      }
      if (l.pts && l.pts.length > 1) line(l.pts);
      for (const [what, x, y] of l.marks ?? []) { const [px, py] = at([x, y]); c.beginPath(); c.arc(px, py, 5.5, 0, 7); c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fill(); words.push([what, [x, y], 12]); }
      if (l === legs[legs.length - 1]) { const [x, y] = at(l.to); c.beginPath(); c.arc(x, y, 7, 0, 7); c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fill(); }
    }
    c.textBaseline = "middle";
    stops.forEach((s, i) => {
      const [x, y] = at(s.p);
      c.beginPath(); c.arc(x, y, 13, 0, 7); c.fillStyle = PAPER; c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fill();
      c.font = `700 15px ${FONT}`; c.textAlign = "center"; c.fillStyle = INK; c.fillText(String(i + 1), x, y + 1);
      if (s.does.length) words.push([s.does.join(", "), s.p, 19]);
    });
    // beside its place, on the side towards the middle, or wherever else there is room for it
    c.font = `600 13px ${FONT}`; c.textAlign = "left";
    const full = stops.map((s) => { const [x, y] = at(s.p); return [x - 15, y - 15, 30, 30]; });
    for (const [text, p, off] of words) {
      const t = cap(text), [x, y] = at(p), wide = c.measureText(t).width + 16, right = [x + off, y - 11], left = [x - off - wide, y - 11], mid = Math.max(8, Math.min(w - 8 - wide, x - wide / 2));
      const free = ([a, b]: number[]) => a >= 8 && a + wide <= w - 8 && !full.some(([u, v, m, n]) => a < u + m && a + wide > u && b < v + n && b + 22 > v);
      const [x0, y0] = [...(p[0] < W / 2 ? [right, left] : [left, right]), [mid, y + off], [mid, y - off - 22]].find(free) ?? right;
      full.push([x0, y0, wide, 22]);
      c.beginPath(); c.roundRect(x0, y0, wide, 22, 11); c.fillStyle = INK; c.fill();
      c.fillStyle = PAPER; c.fillText(t, x0 + 8, y0 + 12);
    }
  }
}
