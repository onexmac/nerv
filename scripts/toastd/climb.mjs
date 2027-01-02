// The whole tower, bottom to top in one go: node scripts/toastd/climb.mjs <atlas.json> [seed] [first] [last]
// lessons.mjs proves each room; this proves that one leads into the next (a lid over the way in once shut the tower), that a
// beam he falls on lets him through instead of juggling him, and that the hydrant pays: the ambush gets him, he wakes there
// with all his hearts, and the second time he can win.
import { T, atlasOf, climb, solve, save, load } from "./play.mjs";
const atlas = atlasOf(process.argv[2]), L = T.buildLevel(atlas), DT = 1 / 120, at = (name) => L.rooms.findIndex((r) => r.name === name);
let bad = 0;
const ok = (what, is, more = "") => { if (!is) bad++; console.log(is ? "ok " : "NO ", what, more); };

{ let n = 0; const stuck = [];
  for (const b of L.beams.filter((b) => b.y === b.ty)) for (let x = b.x + 16; x < b.tx - 15; x += 15) {
    const s = new T.Sim(L), d = s.dog; s.enter(L.rooms.findIndex((r) => b.y >= r.from && b.y < r.to));
    for (let k = 0; k < 30; k++) s.step(DT);
    s.calm = false; const was = d.hearts;
    Object.assign(d, { x, y: b.y + 40, on: null, hold: -1, vx: 0, vy: 0 });
    for (let k = 0; k < 360 && !d.on && !d.down; k++) s.step(DT);
    n++; if (was - d.hearts > 1 || d.down || !d.on) stuck.push(`${Math.round(x)},${Math.round(b.y)}`);
  }
  ok("a beam he falls on takes one heart at most, and lets him through", !stuck.length, `${n} falls ${stuck.join(" ")}`); }

{ const s = new T.Sim(L), d = s.dog, i = at("Ambush"), q = L.rooms[i], [x, y] = T.SECTIONS[i].route[1].slice(1); let t = 0;
  s.enter(i); for (let k = 0; k < 30; k++) s.step(DT);
  Object.assign(d, { x, y: q.from + y + 16.01, on: "floor" }); d.hold = s.under(); s.calm = false;
  for (; t < 3000 && !d.down; t++) s.step(DT);
  ok("he who stands still in the ambush is gone", d.down > 0, `after ${(t * DT).toFixed(1)} s`);
  for (let k = 0; k < 114; k++) s.step(DT);
  s.revive(); for (let k = 0; k < 40; k++) s.step(DT);
  ok("he wakes at the hydrant he came in by, whole", s.room === i && s.at === i - 1 && d.hearts === 3 && Math.abs(d.x - q.x) < 5 && Math.abs(q.x - L.hatches[i - 1].x) < 90);
  const f = save(s); let won = 0; const seeds = [3, 7, 13, 19, 23, 31];
  for (const seed of seeds) { load(s, f); won += solve(atlas, i, { on: { L, sim: s }, seed, budget: 6000 }).ok; }
  ok("the second time he can win", won === seeds.length, `${won} of ${seeds.length}`); }

const [first, last] = [+(process.argv[4] ?? 0), +(process.argv[5] ?? Infinity)];
ok("from the bottom to the top, port to port", climb(atlas, console.log, +(process.argv[3] ?? 11), first, last));
process.exit(bad ? 1 : 0);
