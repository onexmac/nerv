// A damped spring on one number, and a bank of them for a pose. Everything on her runs through these, so a move that is
// interrupted carries on from where it is, and weight shows as what arrives late.
export function spring(x = 0, k = 200, z = 1) {
  return { x, v: 0, t: x, k, z,
    step(dt) { const c = 2 * this.z * Math.sqrt(this.k); this.v += (this.k * (this.t - this.x) - c * this.v) * dt; this.x += this.v * dt; return this.x; },
    set(x) { this.x = this.t = x; this.v = 0; } };
}
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
