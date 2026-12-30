// "Go there". In the first rooms, before a tap means the sword, the moss he has to get to next glows a little for as long as a finger
// is down, and a tap makes it glare for two seconds. Marcos (30 Dec): "The first moss patches, once the player holds the finger,
// have them glow a little bit so it's clearer where we want the player to go; tapping the screen makes it glare for 2 seconds to
// hint it". Which one is next comes from the room's own way up (./sections.ts): the lowest hold on it that is still over him.
import type { Paint } from "./gl";
import type { Carpet } from "./level";
import type { Sim } from "./sim";
import { LIGHT, MOSS } from "./palette";

const GLARE = 2.2, HELD = 0.42;
const soft = (v: number) => { const q = Math.min(1, Math.max(0, v)); return q * q * (3 - 2 * q); };
const side = (c: Carpet) => c.on === "left" || c.on === "right";

export class Beckon {
  /** The one that's lit, and how much a held finger lights it. */
  private c: Carpet | null = null;
  private k = 0;
  /** How long ago the tap was, while it lasts: two seconds of light, and a blink to go. */
  private ago = GLARE;
  private t = 0;
  tap() { this.ago = 0; }
  step(real: number, sim: Sim, held: boolean) {
    this.t += real; this.ago = Math.min(GLARE, this.ago + real);
    const d = sim.dog, next = sim.L.rooms[sim.room]?.stops.find((q) => (side(q) ? q.y + q.len / 2 : q.y) > d.y + 24) ?? null, same = next === this.c;
    // in the air he may pass it: it changes only once he has hold of something
    const on = same || !d.on ? held : false;
    this.k += ((on ? HELD : 0) - this.k) * (1 - Math.exp(-(on ? 12 : 9) * real));
    if (same || !d.on) return;
    if (this.k < 0.03 || !this.c) { this.c = next; this.k = 0; } else this.ago = GLARE;
  }
  /** Over the moss, which `rug` lays once more in the light's own colour. */
  draw(p: Paint, over: (c: Carpet) => number, rug: (c: Carpet, L: Parameters<Paint["put"]>[3]) => void) {
    // where the beam already stands, it has said enough
    const c = this.c, u = this.ago, rest = c ? 1 - 0.75 * over(c) : 1, glare = u < GLARE ? soft(u / 0.14) * soft((GLARE - u) / 0.45) * (0.66 + 0.12 * Math.cos(u * 10)) : 0, k = rest * Math.max(this.k * (0.86 + 0.14 * Math.sin(this.t * 4)), glare);
    if (!c || k < 0.02) return;
    const up = side(c), n = c.on === "left" || c.on === "floor" ? 1 : -1, half = c.len / 2, x = up ? c.x + n * 5 : c.x + half, y = up ? c.y + half : c.y + n * 5;
    /** Light along it from its middle to a little past its ends, `w` across. */
    const along = (w: number, past: number, a: number, tint: typeof LIGHT) => { for (const q of [-1, 1]) p.thread(x, y, up ? x : x + q * (half + past), up ? y + q * (half + past) : y, w, { mix: tint, tint, add: 1, a: a * k, fade: [1, 0] }, true); };
    along(120, 40, 0.4, MOSS); along(46, 22, 0.75, MOSS);
    rug(c, { mix: LIGHT, k: 0.35 + 0.4 * k, a: Math.min(1, k * 1.5) });
    along(20, 8, 0.7, LIGHT);
    // a tap sends a gleam along it, from one end to the other
    if (glare > 0) { const g = soft(u / 1.1), o = (g * 2 - 1) * (half + 6), a = Math.sin(g * Math.PI); p.round(up ? x : x + o, up ? y + o : y, 32, { mix: LIGHT, tint: LIGHT, add: 1, a: 0.6 * a }, true); p.gem(up ? x : x + o, up ? y + o : y, 6 * a, { mix: LIGHT, a }); }
  }
}
