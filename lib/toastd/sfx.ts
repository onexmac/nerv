// Its sounds, made on the spot: a rubber snap, a thump, a shotgun, a toaster.
export class Sfx {
  private c: AudioContext | null = null;
  private out: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  on = true;
  /** The first touch wakes it: a browser won't let it speak before. */
  wake() {
    try {
      if (!this.c) {
        const c = (this.c = new AudioContext()), n = c.sampleRate;
        this.out = c.createGain(); this.out.gain.value = 0.5;
        const cut = c.createDynamicsCompressor(); this.out.connect(cut); cut.connect(c.destination);
        this.noise = c.createBuffer(1, n, n);
        const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.c.state === "suspended") void this.c.resume();
    } catch { this.on = false; }
  }
  /** Where the interface plays its own (./pips.ts), as long as there is sound. */
  get desk() { return this.on && this.c && this.out && this.noise ? { c: this.c, out: this.out, noise: this.noise } : null; }
  sleep() { void this.c?.suspend(); }
  private track: AudioBuffer | null = null; private runs: { s: AudioBufferSourceNode; g: GainNode } | null = null; private file: ArrayBuffer | null = null;
  /** A film's own sound, read once there is something to read it with. */
  keep(file: ArrayBuffer | null) { this.file = file; }
  /** It plays along from `at` seconds into it, until it's hushed. */
  async reel(at: () => number) {
    const c = this.c;
    if (!c || (!this.track && !this.file)) return;
    try { if (this.file) { const f = this.file; this.file = null; this.track = await c.decodeAudioData(f); } } catch { return; }
    const from = at();
    if (!this.on || !this.track || from < 0) return;
    this.hush(); const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.track; s.connect(g); g.connect(this.out!); s.start(0, from); this.runs = { s, g };
  }
  hush() { const r = this.runs; if (!r || !this.c) return; this.runs = null; const t = this.c.currentTime; r.g.gain.setValueAtTime(r.g.gain.value, t); r.g.gain.linearRampToValueAtTime(0, t + 0.25); r.s.stop(t + 0.3); }
  private tone(f0: number, f1: number, d: number, g: number, type: OscillatorType = "sine", at = 0) {
    if (!this.on || !this.c || !this.out) return;
    const c = this.c, t = c.currentTime + at, o = c.createOscillator(), a = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + 0.004); a.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(a); a.connect(this.out); o.start(t); o.stop(t + d + 0.02);
  }
  private hiss(f0: number, f1: number, d: number, g: number, q = 0.8, type: BiquadFilterType = "bandpass", at = 0) {
    if (!this.on || !this.c || !this.out || !this.noise) return;
    const c = this.c, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain();
    s.buffer = this.noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d);
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.connect(f); f.connect(a); a.connect(this.out); s.start(t, Math.random() * 0.5, d + 0.02);
  }
  play(what: string, k = 1) {
    if (what === "sling") { this.tone(170 + 90 * k, 520 + 260 * k, 0.1, 0.22, "triangle"); this.hiss(500, 2600, 0.2, 0.25 * (0.4 + 0.6 * k)); }
    // the second one: shorter, higher, off nothing
    else if (what === "leap") { this.tone(330 + 90 * k, 760 + 260 * k, 0.09, 0.2, "triangle"); this.tone(180, 90, 0.05, 0.16); this.hiss(900, 3400, 0.13, 0.22 * (0.5 + 0.5 * k)); }
    else if (what === "land") { this.tone(150, 48, 0.13, 0.3 + 0.35 * k); this.hiss(900, 200, 0.12, 0.12 + 0.2 * k, 0.6, "lowpass"); }
    else if (what === "roll") { this.hiss(420, 1500, 0.24, 0.26, 0.7); this.tone(130, 70, 0.08, 0.2); this.tone(105, 58, 0.09, 0.16, "sine", 0.13); }
    // the same tumble, going up; and the current that only tickled him
    else if (what === "soar") { this.hiss(480, 2400, 0.3, 0.28, 0.7); this.tone(150, 330, 0.16, 0.2, "triangle"); this.tone(105, 58, 0.09, 0.14, "sine", 0.02); }
    else if (what === "through") { [0, 0.04, 0.08].forEach((at, i) => this.hiss(3000 + i * 1400, 5200, 0.05, 0.2, 2.5, "bandpass", at)); this.tone(620, 1240, 0.12, 0.13, "triangle", 0.02); }
    else if (what === "catch") { this.hiss(1500, 500, 0.06, 0.4, 0.9); this.tone(210, 90, 0.08, 0.26); }
    else if (what === "up") { this.hiss(700, 1700, 0.1, 0.16, 0.8); this.tone(120, 66, 0.07, 0.18); }
    // his arms: a slide whistle that can't make up its mind
    else if (what === "teeter") [[330, 560], [560, 300], [320, 520], [500, 340]].forEach(([a, b], i) => this.tone(a, b, 0.2, 0.09, "triangle", 0.05 + i * 0.24));
    // ice: his claws let go with a squeak and scratch all the way down; off its end, a slide whistle and a few bits of it
    else if (what === "slip") { this.tone(1900, 1250, 0.11, 0.09, "triangle"); this.hiss(5200, 3000, 0.1, 0.24, 3); }
    else if (what === "scratch") { this.hiss(4300 + 900 * k, 3300, 0.045, 0.12 + 0.12 * k, 5); this.tone(2300 + 500 * k, 2000, 0.03, 0.03, "triangle"); }
    else if (what === "off") { this.tone(880, 210, 0.42, 0.13, "triangle", 0.1); [2700, 3500, 2300].forEach((f, i) => this.tone(f, f * 0.92, 0.07, 0.08, "triangle", i * 0.03)); }
    // lava: the ground growls before it comes; it mutters, louder the nearer it is; and it spits him out with a yelp
    else if (what === "rumble") { this.hiss(160, 60, 1.5, 0.9, 0.5, "lowpass"); this.tone(46, 31, 1.4, 0.7); this.tone(69, 40, 1.1, 0.24, "sawtooth", 0.05); this.hiss(700, 240, 0.5, 0.24, 0.8, "bandpass", 0.25); }
    else if (what === "simmer") { const f = 90 + Math.random() * 70; this.tone(f, f * 2.4, 0.09, 0.05 + 0.2 * k, "sine"); this.hiss(260, 130, 0.5, 0.05 + 0.28 * k, 0.6, "lowpass"); }
    else if (what === "burn") { this.hiss(3800, 900, 0.5, 0.6, 0.7); this.tone(120, 44, 0.3, 0.6); this.tone(520, 1500, 0.2, 0.22, "sawtooth", 0.04); this.tone(1500, 900, 0.3, 0.18, "sawtooth", 0.24); }
    else if (what === "bump") { this.tone(320, 120, 0.09, 0.22, "square"); this.hiss(2400, 900, 0.06, 0.2, 3); }
    // a taut band, and each cushion of a run a step higher than the last
    else if (what === "spring") { const f = 196 * [1, 1.25, 1.5, 2][Math.min(3, k)]; this.tone(f * 1.9, f, 0.09, 0.4, "triangle"); [0.09, 0.17, 0.25].forEach((at, i) => this.tone(f * 1.25, f, 0.08, 0.2 / (i + 1), "triangle", at)); this.hiss(1200, 400, 0.05, 0.3, 1); }
    // a chain taken in both paws; a lid that rings; a kettle about to go, and its spikes; three ovens laughing
    else if (what === "grab") { [2100, 2900, 1700].forEach((f, i) => this.tone(f, f * 0.96, 0.07, 0.09, "triangle", i * 0.035)); this.hiss(3200, 1500, 0.09, 0.22, 3); }
    else if (what === "clang") { this.tone(1480, 1430, 0.4, 0.2, "triangle"); this.tone(2230, 2190, 0.28, 0.12); this.hiss(4200, 2400, 0.05, 0.3, 2); }
    else if (what === "hiss") { this.tone(900, 1900, 0.85, 0.05); this.hiss(3800, 6200, 0.9, 0.12, 1.4); }
    else if (what === "spines") { this.hiss(2600, 5200, 0.09, 0.4, 2); this.tone(1800, 900, 0.12, 0.14, "square"); }
    else if (what === "zap") { [0, 0.05, 0.11, 0.16].forEach((at, i) => this.hiss(2600 + i * 500, 900, 0.05, 0.22, 2.5, "bandpass", at)); this.tone(118, 112, 0.3, 0.1, "sawtooth"); }
    else if (what === "swap") { this.tone(k ? 660 : 494, k ? 659 : 493, 0.09, 0.13, "triangle"); this.hiss(1500, 900, 0.03, 0.14, 4); }
    else if (what === "guard") { this.hiss(1500, 400, 0.14, 0.5, 1); this.tone([392, 494, 587][k] ?? 392, [388, 490, 583][k] ?? 388, 0.3, 0.2, "triangle", 0.02); }
    else if (what === "laugh") [0, 0.13, 0.26, 0.39, 0.52].forEach((at, i) => this.tone(i % 2 ? 250 : 300, 190, 0.09, 0.14, "square", at));
    else if (what === "shot") { this.hiss(5200, 260, 0.34, 1, 0.5, "lowpass"); this.tone(170, 34, 0.3, 0.9); this.hiss(1400, 400, 0.6, 0.12, 0.7, "bandpass", 0.05); }
    // the musket spits; the sniper takes the air out of the room and gives it back; its glass slides open
    else if (what === "musket") { this.tone(2400, 260, 0.1, 0.36, "square"); this.hiss(7200, 1400, 0.09, 0.7, 0.8); this.tone(620, 90, 0.16, 0.34); this.hiss(900, 3200, 0.26, 0.1, 2, "bandpass", 0.05); }
    else if (what === "ray") { this.hiss(300, 7000, 0.11, 0.8, 1.6); this.tone(60, 1300, 0.11, 0.4, "sawtooth"); this.tone(210, 22, 0.9, 1, "sine", 0.1); this.hiss(1900, 60, 0.9, 1, 0.4, "lowpass", 0.1); this.tone(88, 41, 0.8, 0.3, "square", 0.12); }
    else if (what === "scope") { this.hiss(1500, 3600, 0.07, 0.3, 3); this.tone(740, 1480, 0.1, 0.14, "triangle", 0.03); this.hiss(2600, 1900, 0.03, 0.3, 6, "bandpass", 0.12); }
    // the wheel springs out, three plucks going up; a tick on each; and the next gun comes out of his coat with its own click
    else if (what === "wheel") { [520, 690, 920].forEach((f, i) => { this.tone(f * 0.7, f, 0.12, 0.2, "triangle", i * 0.05); this.hiss(1200 + i * 700, 3000, 0.06, 0.16, 2, "bandpass", i * 0.05); }); }
    else if (what === "tick") { this.tone(1500, 1300, 0.035, 0.16, "triangle"); }
    else if (what === "arm") { this.hiss(800, 2600, 0.14, 0.22, 1.2); const at = 0.22; if (k === 1) { this.tone(260, 170, 0.05, 0.3, "square", at); this.tone(190, 120, 0.07, 0.32, "square", at + 0.09); } else if (k === 2) { this.tone(1900, 2600, 0.12, 0.14, "triangle", at); this.hiss(4200, 5200, 0.05, 0.3, 4, "bandpass", at); } else { this.tone(120, 62, 0.16, 0.5, "sine", at); this.hiss(1700, 700, 0.09, 0.4, 2, "bandpass", at); this.tone(480, 960, 0.16, 0.12, "sawtooth", at + 0.08); } }
    // a fanfare for each new gun, a little prouder every time
    else if (what === "take") { this.hiss(900, 2600, 0.12, 0.2, 1); [392, 523, 659, 784].slice(0, 2 + k).forEach((f, i, a) => this.tone(f, f, i === a.length - 1 ? 0.6 : 0.16, 0.22, "triangle", 0.3 + i * 0.1)); this.tone(98, 98, 0.5, 0.2, "sine", 0.3); }
    // glass, and what was in it dying down; and it comes back
    else if (what === "cell") { [2900, 3700, 2300, 4300].forEach((f, i) => this.tone(f, f * 0.9, 0.09, 0.12, "triangle", i * 0.022)); this.hiss(5200, 2200, 0.12, 0.45, 1.4); this.tone(330, 40, 0.5, 0.28, "sawtooth", 0.03); }
    else if (what === "lit") { this.tone(90, 330, 0.3, 0.16, "sawtooth"); this.tone(990, 990, 0.1, 0.12, "triangle", 0.26); }
    // the port: it draws him in and spits him out; its wheel ratchets round, slower and slower, and bites
    else if (what === "suck") { this.hiss(260, 5200, 0.3, 0.5, 1.1); this.tone(140, 760, 0.26, 0.2, "triangle"); this.tone(900, 300, 0.09, 0.3, "sine", 0.32); this.hiss(3400, 700, 0.16, 0.3, 0.8, "bandpass", 0.32); }
    else if (what === "spins") { for (let i = 0, at = 0; i < 11; at += 0.022 + i * 0.0045, i++) this.hiss(2500 - i * 90, 1500, 0.022, 0.26, 5, "bandpass", at); this.tone(210, 90, 0.42, 0.1, "sawtooth"); }
    else if (what === "lock") { this.tone(150, 44, 0.2, 0.7, "sine"); this.tone(980, 940, 0.3, 0.13, "triangle"); this.tone(1470, 1430, 0.22, 0.08); this.hiss(1900, 420, 0.07, 0.5, 1); }
    // shut for a cell or an ambush, and open again: hydraulics, and a slam or a sigh
    else if (what === "shut") { this.hiss(700, 240, 0.12, 0.4, 0.8); this.tone(120, 38, 0.2, 0.6, "sine", 0.05); this.tone(300, 180, 0.09, 0.14, "square", 0.05); }
    else if (what === "open") { this.hiss(2600, 700, 0.42, 0.3, 0.9); this.tone(70, 150, 0.35, 0.22, "sawtooth"); [523, 784].forEach((f, i) => this.tone(f, f, 0.18, 0.14, "triangle", 0.12 + i * 0.09)); }
    else if (what === "alarm") [0, 0.3, 0.6, 0.9].forEach((at) => { this.tone(560, 920, 0.17, 0.2, "square", at); this.tone(920, 560, 0.12, 0.16, "square", at + 0.17); });
    // out of his coat with a ring and a hum; three cuts, each higher; what it goes through; and away
    else if (what === "slash") { this.hiss(2600, 7200, 0.1, 0.34, 2.4); this.tone(1900, 2900, 0.2, 0.1, "triangle"); this.tone(96, 132, 0.42, 0.13, "sawtooth"); }
    else if (what === "cut") { this.hiss(900 + 260 * k, 4200 + 700 * k, 0.09, 0.62, 1.1); this.tone(190 + 70 * k, 620 + 160 * k, 0.07, 0.17, "sawtooth"); if (k > 2) this.hiss(500, 2600, 0.2, 0.3, 0.8); }
    // the shotgun round his paw, up in the air, back in it, and into its straps
    else if (what === "spin") this.hiss(700, 1900, 0.055, 0.2, 1.4);
    else if (what === "toss") { this.hiss(900, 2600, 0.12, 0.16, 1); this.tone(420, 760, 0.14, 0.05, "triangle"); }
    else if (what === "caught") { this.hiss(1900, 700, 0.045, 0.4, 1.2); this.tone(230, 120, 0.06, 0.2); }
    else if (what === "home") { this.hiss(2300, 1500, 0.03, 0.34, 5); this.tone(150, 92, 0.06, 0.16); this.hiss(3000, 2100, 0.025, 0.26, 6, "bandpass", 0.07); }
    else if (what === "strike") { this.tone(2300, 520, 0.09, 0.26, "square"); this.hiss(6200, 1500, 0.09, 0.5, 1); }
    else if (what === "dry") this.hiss(3200, 2400, 0.03, 0.35, 6);
    else if (what === "reload") { this.hiss(2600, 1900, 0.03, 0.3, 5); this.hiss(1700, 2500, 0.04, 0.36, 5, "bandpass", 0.1); }
    else if (what === "crate") { this.hiss(1900, 300, 0.22, 0.6, 0.9); this.tone(220, 70, 0.12, 0.3, "square"); }
    else if (what === "boom") { this.hiss(2600, 90, 0.7, 1, 0.4, "lowpass"); this.tone(95, 26, 0.6, 1); }
    else if (what === "hurt") { this.tone(720, 240, 0.2, 0.3, "sawtooth"); this.tone(940, 380, 0.16, 0.16, "square", 0.02); }
    // it gurgles full, the lid pops, and it rings
    else if (what === "hatch") { [150, 190, 240, 310].forEach((f, i) => this.tone(f, f * 1.9, 0.06, 0.2, "sine", i * 0.05)); this.tone(70, 118, 0.7, 0.1, "sawtooth", 0.02); this.hiss(1800, 5200, 0.3, 0.32, 1, "bandpass", 0.21); this.tone(520, 1500, 0.07, 0.3, "triangle", 0.21); [392, 523, 659, 784].forEach((f, i) => this.tone(f, f, 0.36, 0.16, "triangle", 0.24 + i * 0.07)); }
    else if (what === "won") [392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, f, 0.5, 0.18, "triangle", i * 0.09));
    else if (what === "bone") [659, 988].forEach((f, i) => this.tone(f, f * 1.01, 0.16, 0.2, "triangle", i * 0.06));
    else if (what === "toast") { this.tone(1250, 1240, 0.35, 0.16); this.hiss(900, 2200, 0.08, 0.3, 2); }
    else if (what === "charge") this.tone(210, 620, 0.5, 0.12, "sawtooth");
    else if (what === "bolt") this.tone(900, 180, 0.22, 0.2, "square");
  }
}
