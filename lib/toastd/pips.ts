// The interface's own sounds. Marcos (31 Dec): "Let's add sounds like death stranding". Small notes of glass and dry ticks in a big cold
// room, thrown to one side and the other, and a scan that goes out and is answered from farther and farther off when he starts. Made
// on the spot, like the game's (./sfx.ts), and nothing of that game's in it. All in D, so any two of them may overlap.
export type Desk = { c: BaseAudioContext; out: AudioNode; noise: AudioBuffer };
type Opt = { at?: number; long?: number; loud?: number; pan?: number };
const NOTE = { D5: 587.33, A5: 880, D6: 1174.66, E6: 1318.51, A6: 1760, D7: 2349.32, E7: 2637.02, A7: 3520 };
/** A scale without a wrong note in it, for sliding along the rooms. */
const STEPS = [1174.66, 1318.51, 1479.98, 1760, 1975.53, 2349.32];

export class Pips {
  private hall: { c: BaseAudioContext; dry: GainNode } | null = null;
  /** The context to play in, or nothing while the sound is off. */
  constructor(private desk: () => Desk | null) {}
  private room(d: Desk) {
    if (this.hall?.c === d.c) return this.hall.dry;
    const { c } = d, dry = c.createGain(), send = c.createGain(), high = c.createBiquadFilter(), far = c.createConvolver(), n = Math.round(c.sampleRate * 1.9), tail = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const a = tail.getChannelData(ch); let v = 0; for (let i = 0; i < n; i++) { const k = i / n; v += (Math.random() * 2 - 1 - v) * (0.72 - 0.6 * Math.sqrt(k)); a[i] = i < 700 ? 0 : v * (1 - k) ** 3; } }
    dry.gain.value = 1.5; send.gain.value = 0.5; high.type = "highpass"; high.frequency.value = 450; far.buffer = tail;
    dry.connect(d.out); dry.connect(high); high.connect(send); send.connect(far); far.connect(d.out);
    this.hall = { c, dry }; return dry;
  }
  private side(d: Desk, pan: number) { const to = this.room(d); if (!pan || !d.c.createStereoPanner) return to; const p = d.c.createStereoPanner(); p.pan.value = pan; p.connect(to); return p; }
  /** One tone that is struck and dies away; `to`: where it slides. */
  private ring(d: Desk, to: AudioNode, f: number, t: number, long: number, loud: number, slide = f, rise = 0.003) {
    const o = d.c.createOscillator(), g = d.c.createGain(), end = t + rise + long;
    o.frequency.setValueAtTime(f, t); if (slide !== f) o.frequency.exponentialRampToValueAtTime(slide, end);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(g); g.connect(to); o.start(t); o.stop(end + 0.02);
  }
  /** Glass has its note, and two above it that aren't in tune and are gone first. */
  private glass(f: number, { at = 0, long = 0.24, loud = 0.05, pan = 0 }: Opt = {}) {
    const d = this.desk(); if (!d) return;
    const t = d.c.currentTime + at, to = this.side(d, pan);
    for (const [k, l, s] of [[1, 1, 1], [2.76, 0.3, 0.4], [5.4, 0.1, 0.16]]) if (f * k < 15000) this.ring(d, to, f * k, t, long * s, loud * l);
  }
  private slide(f: number, to: number, { at = 0, long = 0.4, loud = 0.08 }: Opt = {}, rise = 0.004) { const d = this.desk(); if (d) this.ring(d, this.room(d), f, d.c.currentTime + at, long, loud, to, rise); }
  private air(f: number, to: number, { at = 0, long = 0.3, loud = 0.08, pan = 0 }: Opt = {}, q = 1.6, peak = 0.4) {
    const d = this.desk(); if (!d) return;
    const t = d.c.currentTime + at, s = d.c.createBufferSource(), b = d.c.createBiquadFilter(), g = d.c.createGain();
    s.buffer = d.noise; s.loop = true; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + long);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + long * peak); g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    s.connect(b); b.connect(g); g.connect(this.side(d, pan)); s.start(t, Math.random() * 0.5); s.stop(t + long + 0.02);
  }
  private tick(loud = 0.16) { this.air(5400, 4200, { long: 0.014, loud }, 2.2, 0.15); }
  /** A line of data as something comes up: grains of it, each on another note, fainter and fainter. */
  private data(n: number, loud = 0.05) { for (let i = 0, at = 0.03; i < n; i++, at += 0.024 + 0.02 * ((i * 0.381) % 1)) this.air(3000 + 3400 * ((i * 0.618) % 1), 3000, { at, long: 0.02, loud: loud * (1 - (0.7 * i) / n), pan: i % 2 ? 0.4 : -0.4 }, 6, 0.2); }

  /** A key; one of two that is on, or off. */
  key(on = true) { this.tick(); this.glass(on ? NOTE.D7 : NOTE.A6, { long: 0.18 }); this.glass(on ? NOTE.A7 : NOTE.D6, { at: 0.05, loud: 0.028, long: 0.16, pan: 0.35 }); }
  open() { this.tick(0.14); this.glass(NOTE.D6, { pan: -0.45 }); this.glass(NOTE.A6, { at: 0.055, long: 0.28 }); this.glass(NOTE.E7, { at: 0.11, loud: 0.04, long: 0.46, pan: 0.45 }); this.data(9); }
  shut() { this.tick(0.14); this.glass(NOTE.E7, { loud: 0.04, long: 0.15, pan: 0.45 }); this.glass(NOTE.A6, { at: 0.055, long: 0.2 }); this.glass(NOTE.D6, { at: 0.11, long: 0.38, pan: -0.45 }); }
  /** Along the rooms, a step each. */
  step(i: number, of: number) { this.tick(0.08); this.glass(STEPS[i % STEPS.length], { long: 0.09, loud: 0.026, pan: of > 1 ? (i / (of - 1)) * 1.2 - 0.6 : 0 }); }
  /** The page comes down: the room breathes. */
  arrive() { for (const [i, f] of [NOTE.D5, NOTE.A5, NOTE.E6].entries()) for (const off of [-1.5, 1.5]) this.slide(f + off, f + off, { long: 1.1, loud: 0.018 }, 0.4 + i * 0.07); this.data(12, 0.04); }
  /** He goes: a blow low down, and the scan running out from it. */
  go() {
    this.tick(0.2); this.slide(96, 40, { long: 0.5, loud: 0.42 }); this.slide(146.83, 1760, { at: 0.02, long: 0.55, loud: 0.05 }, 0.05); this.air(320, 3300, { at: 0.03, long: 0.8, loud: 0.12 }, 1.6, 0.55);
    for (const [at, loud, pan] of [[0.5, 0.06, 0], [0.7, 0.03, -0.7], [0.9, 0.015, 0.7]]) { this.glass(NOTE.D7, { at, loud, long: 0.5, pan }); this.glass(NOTE.A7, { at: at + 0.02, loud: loud / 2, long: 0.34, pan }); }
  }
}
