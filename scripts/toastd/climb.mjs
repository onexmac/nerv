// Can TOASTD's shaft be climbed? The game's own physics, tried from everywhere he can hold on: every angle, seven
// strengths, spikes and mines counted as walls of pain, boxes and mines gone only from a place whose shot reaches them. Saws,
// coils and guards move, so they are left to the bot (bot.mjs).
//   node scripts/toastd/climb.mjs <atlas.json> [arc|dart]
import fs from "node:fs";
import path from "node:path";
import * as esbuild from "esbuild";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const b = await esbuild.build({ stdin: { contents: 'export * from "./lib/toastd/sim"; export * from "./lib/toastd/level";', resolveDir: ROOT }, bundle: true, write: false, format: "esm", platform: "node" });
export const T = await import("data:text/javascript;base64," + Buffer.from(b.outputFiles[0].text).toString("base64"));

export function climb(atlas, flight = "arc") {
  const L = T.buildLevel(atlas);
  // the pool rooms have their own player (pool.mjs)
  for (const k of ["hatches", "mines", "crates"]) L[k] = L[k].filter((o) => o.y < L.top + 200);
  L.carpets = L.carpets.filter((c) => c.y < L.top + 200);
  const sim = new T.Sim(L), d = sim.dog;
  sim.flight = flight;
  const seen = new Map(), key = (s) => `${s.on}:${Math.round(s.x / 11)}:${Math.round(s.y / 11)}`;
  const first = { x: d.x, y: d.y, on: "floor", from: null };
  let edge = [first];
  seen.set(key(first), first);
  const at = (s) => { Object.assign(d, { x: s.x, y: s.y, on: s.on }); };
  for (;;) {
    while (edge.length) {
      const next = [];
      for (const s of edge) for (let a = 0; a < 48; a++) for (const p of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1]) {
        at(s);
        const an = (a / 48) * Math.PI * 2, dx = Math.cos(an), dy = Math.sin(an), go = sim.leave(dx, dy);
        if (!go) continue;
        const f = sim.start(go[0], go[1], p);
        for (let k = 0; k < 360; k++) {
          const hit = sim.fly(f, 1 / 120);
          if (sim.still(f.x, f.y)) break;
          if (!hit || !hit.soft) continue;
          const n = { x: f.x, y: f.y, on: hit.on, from: s, dx, dy, p }, id = key(n);
          if (!seen.has(id)) { seen.set(id, n); next.push(n); }
          break;
        }
      }
      edge = next;
    }
    // what the shotgun opens from where he has been
    let opened = 0;
    L.crates.forEach((c, i) => {
      if (!sim.crates[i]) return;
      for (const s of seen.values()) {
        const ex = c.x - s.x, ey = c.y - s.y, l = Math.hypot(ex, ey);
        if (l > 235 || sim.ray(s.x, s.y, ex / l, ey / l, l, i) < l - 30) continue;
        sim.crates[i] = false; opened++; c.by = s; break;
      }
    });
    // and the mines it clears; one takes the boxes around it along
    L.mines.forEach((m, i) => {
      if (!sim.mines[i]) return;
      for (const s of seen.values()) {
        const ex = m.x - s.x, ey = m.y - s.y, l = Math.hypot(ex, ey);
        if (l < 74 || l > 235 || sim.ray(s.x, s.y, ex / l, ey / l, l) < l - 25) continue;
        sim.mines[i] = false; opened++;
        L.crates.forEach((c, k) => { if (Math.hypot(c.x - m.x, c.y - m.y) < 92) sim.crates[k] = false; });
        break;
      }
    });
    if (!opened) break;
    edge = [...seen.values()];
  }
  return { L, sim, seen };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const { L, sim, seen } = climb(JSON.parse(fs.readFileSync(process.argv[2], "utf8")), process.argv[3] ?? "arc");
  const all = [...seen.values()];
  let bad = 0;
  L.hatches.forEach((h, i) => { const ok = all.some((s) => Math.hypot(h.x - s.x, h.y - s.y) <= 62); if (!ok) bad++; console.log(ok ? "ok " : "NO ", "hatch", i, Math.round(h.y)); });
  L.crates.forEach((c, i) => { if (sim.crates[i]) { bad++; console.log("NO  box never opened", i, c.x, Math.round(c.y)); } });
  L.carpets.forEach((c) => {
    if (c.on === "floor" && c.crate >= 0) return;
    const ok = all.some((s) => s.on === c.on && (c.on === "floor" || c.on === "ceil" ? s.x > c.x - 16 && s.x < c.x + c.len + 16 && Math.abs(s.y - c.y) < 18 : s.y > c.y - 10 && s.y < c.y + c.len + 10 && Math.abs(s.x - c.x) < 18));
    if (!ok) { bad++; console.log("NO  carpet never landed on:", c.world, c.on, Math.round(c.x), Math.round(c.y), Math.round(c.len)); }
  });
  console.log("highest", Math.round(Math.max(...all.map((s) => s.y))), "of", L.top, "·", seen.size, "places");
  process.exitCode = bad ? 1 : 0;
}
