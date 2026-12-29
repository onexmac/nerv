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
  sleep() { void this.c?.suspend(); }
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
    else if (what === "land") { this.tone(150, 48, 0.13, 0.3 + 0.35 * k); this.hiss(900, 200, 0.12, 0.12 + 0.2 * k, 0.6, "lowpass"); }
    else if (what === "roll") { this.hiss(420, 1500, 0.24, 0.26, 0.7); this.tone(130, 70, 0.08, 0.2); this.tone(105, 58, 0.09, 0.16, "sine", 0.13); }
    else if (what === "catch") { this.hiss(1500, 500, 0.06, 0.4, 0.9); this.tone(210, 90, 0.08, 0.26); }
    else if (what === "up") { this.hiss(700, 1700, 0.1, 0.16, 0.8); this.tone(120, 66, 0.07, 0.18); }
    // his arms: a slide whistle that can't make up its mind
    else if (what === "teeter") [[330, 560], [560, 300], [320, 520], [500, 340]].forEach(([a, b], i) => this.tone(a, b, 0.2, 0.09, "triangle", 0.05 + i * 0.24));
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
