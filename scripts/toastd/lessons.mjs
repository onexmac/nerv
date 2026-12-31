// Is every room of TOASTD a lesson? For each one, with the bot of play.mjs:
//   1. it can be done, from several seeds;
//   2. what it teaches is needed: with that skill taken away nobody gets out;
//   3. every piece earns its place. What he stands or hangs on is a stop of the room's own way up (its `route`): the rooms are roomy,
//      and a hold is there to rest on, needed or not. Anything else, taken away, shuts the way or lets somebody through without what
//      the room teaches; a danger is one that somebody who plays as if it weren't there gets hurt by, and thorns are where he'd like to fly;
//   4. and how it plays: moves, seconds, how often a careless player is hurt.
// What it says "no" to is written down in the section's `spare`, with the reason, or changed.
//   node scripts/toastd/lessons.mjs <atlas.json> [rooms, by commas] [quick]
import path from "node:path";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { T, atlasOf, solve, room, load } from "./play.mjs";

const HARM = new Set(["spikes", "spikes3", "beam", "saw", "mine", "coil", "turret", "drone", "toaster", "vac", "cook", "fire", "zap", "wave"]), NOT = new Set(["hatch", "trap", "bone", "hang", "wave"]);
// what he can hold on to, and how far from its middle; from below too, where it has a carpet there
const HOLD = { long: 100, mid: 50, small: 33, crate: 30, swap: 30 };
const stop = (it, route) => route.some(([, x, y]) => (it[0] === "ledge" || it[0] === "short" ? y === it[2] && x < 180 === (it[1] === "L") : it[0] === "grip" || it[0] === "ice" ? y >= it[2] && y <= it[3] && x < 180 === (it[1] === "L") : HOLD[it[0]] && (y === it[2] || (it[2] - y >= 30 && it[2] - y <= 34)) && Math.abs(x - it[1]) < HOLD[it[0]] + 12));
const word = (it) => `${it[0]} ${it.slice(1).join(",")}`;

function look(atlas, i, quick) {
  const own = T.SECTIONS[i], says = [], bad = [];
  // a kick of the shotgun gets him nearly anywhere, and it's a secret: no room asks for it, and none is judged by it
  const plain = ["recoil"], gone = (n) => [...n.split("+"), ...plain];
  const runs = [7, 11, 23, 42].map((seed) => solve(atlas, i, { without: plain, seed, budget: 14000, trace: true })), ok = runs.filter((r) => r.ok);
  if (ok.length < 4) bad.push(`only ${ok.length} of 4 seeds get out${ok.length ? "" : ` (${runs[0].y} of ${runs[0].of})`}`);
  const tries = (o) => (quick ? [5] : [5, 17, 31]).map((seed) => solve(atlas, i, { budget: quick ? 1500 : 4000, ...o, seed })).find((r) => r.ok);
  // blood is no way through: whoever gets out hurt hasn't done without it
  const clean = (o) => tries({ ...o, clean: true });
  // his second jump is a sling as well; and where a room says so (`skip`), one to the inch may get past what it teaches
  for (const n of own.needs) { const r = clean({ without: gone(n === "sling" || (own.skip && n !== "second") ? `${n}+second` : n) }); if (r) bad.push(`needs no ${n}: ${r.way.join(" | ")}`); }
  // and how often it asks for it: the fewest times anybody gets away with
  const least = {};
  for (const n of ["sling", ...own.needs.filter((n) => n !== "sling")]) if (["sling", "roll", "slash", "shotgun", "musket", "sniper", "second", "spring"].includes(n)) {
    let k = Math.min(...ok.map((r) => r.uses[n] ?? 0));
    while (k > 1 && clean({ without: plain, most: { [n]: k - 1 } })) k--;
    least[n] = k; says.push(`${n} ×${k},`);
  }
  // a careless player: the ways that worked, gone through again at any moment, with nobody looking at what moves
  const hurt = new Map(); let plays = 0;
  let seed = 99; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (const r of ok) for (let k = 0; k < 14; k++) {
    plays++;
    const { L, sim } = room(atlas, i, {}), hit = new Set();
    for (const step of r.way.slice(0, -1)) {
      load(sim, step.s);
      const next = r.way[r.way.indexOf(step) + 1], m = [...next.did.matchAll(/sling (-?\d+)\/([\d.]+)/g)].pop();
      if (!m) continue;
      sim.dog.hearts = 3; sim.dog.safe = 0; sim.calm = false;
      const go = (n) => { for (let q = 0; q < n; q++) { sim.step(1 / 120); for (const e of sim.ev) if (e.t === "hurt" || e.t === "dead") hit.add(e.by); sim.ev = []; } };
      go(Math.floor(rnd() * 200));
      if (!sim.dog.on || sim.dog.down) continue;
      const a = (m[1] * Math.PI) / 180;
      sim.setAim(Math.cos(a), Math.sin(a), 12 + 92 * m[2]); sim.release();
      go(150);
    }
    for (const h of hit) hurt.set(h, (hurt.get(h) ?? 0) + 1);
    void L;
  }
  // thorns: of the flights he could think of along the way, how many end in them
  const thorn = new Map();
  if (own.items.some((it) => it[0].startsWith("spikes") || it[0] === "mine")) {
    const { L, sim } = room(atlas, i, {}); let all = 0;
    for (const r of ok) for (const step of r.way.slice(0, -1)) {
      load(sim, step.s);
      if (!sim.dog.on) continue;
      for (let k = 0; k < 120; k++) {
        const a = Math.PI * rnd(), see = sim.path(Math.cos(a), Math.sin(a), 0.3 + 0.7 * rnd());
        if (!see) continue;
        all++;
        if (!see.hurts) continue;
        const [x, y] = see.pts[see.pts.length - 1];
        L.spikes.forEach((s, q) => { if (x > s.x - 14 && x < s.x + s.w + 14 && y > s.y - 14 && y < s.y + s.h + 14) thorn.set(q, (thorn.get(q) ?? 0) + 1); });
      }
    }
    for (const [q, n] of thorn) thorn.set(q, Math.round((n / all) * 100));
  }
  const share = Object.fromEntries([...hurt].map(([k, n]) => [k, Math.round((n / plays) * 100)]));
  const by = { spikes3: "spikes", drone: "drone", wave: "drone", toaster: "toaster", vac: "vac", cook: "spines", turret: "plasma", zap: "zap", fire: "fire", beam: "beam", spikes: "spikes" };
  // taken away: does it shut the way, or let somebody through with less of what the room teaches?
  const easier = (drop) => own.needs.some((n) => clean({ drop, without: gone(n) })) || Object.keys(least).some((n) => least[n] > 1 && clean({ drop, without: plain, most: { [n]: least[n] - 1 }, budget: 12000 }));
  let nth = -1;
  own.items.forEach((it, k) => {
    if (it[0].startsWith("spikes")) nth++;
    if (NOT.has(it[0]) || own.spare?.[k]) return;
    const kind = it[0];
    if (HARM.has(kind)) {
      const thorns = kind.startsWith("spikes"), n = thorns ? thorn.get(nth) ?? 0 : Math.max(share[by[kind]] ?? 0, kind === "cook" ? share.cook ?? 0 : 0, kind === "turret" ? 2 * (share.plasma ?? 0) : 0, kind === "toaster" ? share.toast ?? 0 : 0);
      if (n < (thorns ? 3 : 12) && !easier([k])) bad.push(`${word(it)} hurts nobody (${n} %)`);
      return;
    }
    // a cell or a door gone leaves the way open: it's needed if the skill is
    if (kind === "cell" || kind === "door") return;
    if (stop(it, own.route ?? [])) return;
    // side by side they are one piece
    const drop = [k];
    if (kind === "swap" || kind === "crate") for (let q = 0; q < drop.length; q++) own.items.forEach((o, j) => { if (!drop.includes(j) && o[0] === kind && Math.hypot(o[1] - own.items[drop[q]][1], o[2] - own.items[drop[q]][2]) < 55) drop.push(j); });
    if (Math.min(...drop) < k) return;
    const r = clean({ drop, without: plain });
    if (r && !easier(drop)) bad.push(`${word(it)} isn't needed: ${r.way.join(" | ")}`);
  });
  const mid = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
  says.push(`${mid(ok.map((r) => r.moves)) ?? "-"} moves, ${(mid(ok.map((r) => r.time)) ?? 0).toFixed(1)} s, hurt ${ok.map((r) => r.hurts).join("")}, careless: ${Object.entries(share).map(([k, n]) => `${k} ${n} %`).join(", ") || "nothing"}`);
  return { i, name: own.name, says, bad };
}

if (!isMainThread) { const atlas = atlasOf(workerData.file); parentPort.on("message", (i) => parentPort.postMessage(look(atlas, i, workerData.quick))); }
else {
  const file = path.resolve(process.argv[2]), only = process.argv[3] && process.argv[3] !== "all" ? process.argv[3].split(",").map(Number) : T.SECTIONS.map((_, i) => i), quick = process.argv[4] === "quick";
  const todo = [...only], out = [], show = (r) => console.log(`${r.bad.length ? "NO" : "ok"}  ${String(r.i).padStart(2)} ${r.name.padEnd(20)} ${r.says.join(" ")}${r.bad.map((x) => `\n       ${x.slice(0, 330)}`).join("")}`);
  await Promise.all(Array.from({ length: 4 }, () => new Promise((done) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { file, quick } }), next = () => { const i = todo.shift(); if (i === undefined) { w.terminate(); done(); } else w.postMessage(i); };
    w.on("message", (r) => { out.push(r); show(r); next(); }); w.on("error", (e) => { console.error(e); process.exitCode = 1; done(); }); next();
  })));
  let bad = 0;
  for (const r of out) bad += r.bad.length;
  console.log(bad ? `${bad} things to look at` : "every room is a lesson, and every piece is needed");
  process.exitCode = bad ? 1 : 0;
}
