// Proves TOASTD's light: where it shines is where he lands, straight there or off bare metal first. Random slings from every room's
// floor, with what moves out of the way, against the real flight.
//   node scripts/toastd/light.mjs <atlas.json>
import fs from "node:fs";
import esbuild from "esbuild";
const out = await esbuild.build({ stdin: { contents: 'export * from "./lib/toastd/sim"; export * from "./lib/toastd/level";', resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "esm" });
const T = await import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].text).toString("base64"));
const L = T.buildLevel(JSON.parse(fs.readFileSync(process.argv[2], "utf8"))), DT = 1 / 120;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const tally = { straight: [0, 0], glancing: [0, 0] }, wrong = [];
L.rooms.forEach((room, i) => {
  for (let n = 0; n < 40; n++) {
    const s = new T.Sim(L); s.enter(i); for (let k = 0; k < 70; k++) s.step(DT);
    s.foes.forEach((f) => { f.dead = 9; }); s.turrets.forEach((q) => { q.hp = 0; });
    const a = (0.12 + 0.76 * rnd()) * Math.PI, p = 0.25 + 0.75 * rnd(); s.setAim(Math.cos(a), Math.sin(a), p * 104);
    const see = s.path(s.aim.dx, s.aim.dy, s.aim.power), end = see?.then ?? see;
    if (!end?.soft || end.hurts || !end.on || see.bank) continue;
    const [x, y] = end.lip ? [end.lip.x + end.lip.way * 15, end.lip.y + T.R] : end.pts.at(-1), kind = see.then ? "glancing" : "straight";
    s.ev = []; s.sling(s.aim.dx, s.aim.dy, s.aim.power);
    let hurt = false, off = 1e9;
    for (let k = 0; k < 420 && !hurt; k++) { s.step(DT); if (s.ev.some((e) => e.t === "hurt" || e.t === "dead")) hurt = true; if (k > 6 && s.dog.on && !(s.dog.haul > 0)) { off = Math.hypot(s.dog.x - x, s.dog.y - s.dog.lift - y); break; } }
    if (hurt) continue; // a beam's round or a saw: the light doesn't promise when
    tally[kind][0]++; if (off < 14 || (s.dog.on === "chain" && end.on === "chain")) tally[kind][1]++; else wrong.push(`room ${i + 1} ${kind} ${((a * 180) / Math.PI).toFixed(0)}° at ${p.toFixed(2)}: ${off.toFixed(0)} off, on ${s.dog.on} for ${end.on}${end.lip ? " lip" : ""}`);
  }
});
for (const [k, [n, good]] of Object.entries(tally)) console.log(good >= n * 0.98 && n > 100 ? "ok " : "NO ", `${k}: he lands in the light ${good} of ${n}`);
wrong.slice(0, 14).forEach((w) => console.log("   ", w));
if (Object.values(tally).some(([n, good]) => good < n * 0.98 || n <= 100)) process.exitCode = 1;
