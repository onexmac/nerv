// The rooms as a plan, to design by: every box, moss, danger and cell, with a grid of 100 and where he comes in. A page.
//   node scripts/toastd/plan.mjs <atlas.json> <out.html>
import fs from "node:fs";
import { T, atlasOf } from "./play.mjs";
const L = T.buildLevel(atlasOf(process.argv[2])), C = { O: "#e8a050", B: "#58b8e0", R: "#d84848" };
const svg = L.rooms.map((q, i) => {
  const H = q.to - q.from, y = (v) => H - (v - q.from), inside = (v) => v > q.from - 45 && v < q.to + 5, a = [];
  const box = (x, b, w, h, f, more = "") => a.push(`<rect x="${x}" y="${y(b + h)}" width="${w}" height="${h}" fill="${f}" ${more}/>`), t = (x, v, s) => a.push(`<text x="${x}" y="${y(v)}" font-size="13" font-family="monospace">${s}</text>`);
  for (let v = 0; v <= H; v += 100) a.push(`<path d="M0 ${H - v}H360" stroke="#0003"/><text x="2" y="${H - v - 2}" font-size="10">${v}</text>`);
  L.solids.forEach((s) => { if (s.h < 900 && s.y + s.h > q.from - 45 && s.y < q.to) box(s.x, s.y, s.w, s.h, s.gate !== undefined ? "#0004" : s.crate >= 0 ? "#7a4a20" : s.door !== undefined ? "#804" : s.swap !== undefined ? (s.swap ? "#3c9" : "#fa3") : "#222"); });
  L.carpets.forEach((c) => { if (!inside(c.y)) return; if (c.on === "floor" || c.on === "ceil") box(c.x, c.y - 3, c.len, 5, "#eef"); else box(c.on === "left" ? c.x : c.x - 5, c.y, 5, c.len, "#eef"); });
  L.springs.forEach((c) => inside(c.y) && box(c.on === "left" ? c.x : c.x - 8, c.y, 8, c.len, "#f49"));
  L.spikes.forEach((c) => inside(c.y) && box(c.x, c.y, c.w, c.h, "#f00"));
  L.beams.forEach((b) => inside(b.y) && a.push(`<path d="M${b.x} ${y(b.y)}L${b.tx} ${y(b.ty)}" stroke="#80f" stroke-width="8" ${b.phase === null ? "" : 'stroke-dasharray="14 9"'}/>`));
  L.zaps.forEach((z) => inside(z.y) && box(z.x - z.w / 2, z.y, z.w, 10, "#0ff"));
  L.chains.forEach((c) => inside(c.y) && a.push(`<path d="M${c.x} ${y(c.y)}V${y(c.y - c.len - 20)}" stroke="#444" stroke-width="5"/><circle cx="${c.x}" cy="${y(c.y - c.len - 20)}" r="8"/>`));
  L.cells.forEach((c) => inside(c.y) && a.push(`<circle cx="${c.x}" cy="${y(c.y)}" r="14" fill="#a3f"/>`));
  L.turrets.forEach((c) => inside(c.y) && a.push(`<circle cx="${c.x}" cy="${y(c.y)}" r="22" fill="#a00"/>`));
  L.fires.forEach((f) => inside(f.y) && a.push(`<rect x="${f.x - 11}" y="${y(f.y + f.h + 11)}" width="${f.w + 22}" height="${f.h + 22}" rx="11" fill="none" stroke="#f50" stroke-width="3" stroke-dasharray="5 5"/>`));
  L.foes.forEach((f) => { if (inside(f.y) && f.from === undefined) { box(f.a, f.y, f.b - f.a, 3, "#f0f"); a.push(`<circle cx="${f.x}" cy="${y(f.y + (f.kind === "drone" ? 0 : 20))}" r="17" fill="#f0f"/>`); t(f.x - 12, f.y + 18, f.kind.slice(0, 4)); } });
  L.guns.forEach((g) => inside(g.y) && (box(g.x - 22, g.y - 8, 44, 12, "#ff0"), t(g.x - 20, g.y + 8, ["", "shot", "musket", "snipe"][g.kind])));
  L.hatches.forEach((h) => inside(h.foot) && box(h.x - 18, h.foot, 36, 60, "#f33a"));
  L.doors.forEach((o) => inside(o.y) && o.order.forEach((n, k) => t(T.GUARD(k) - 4, o.y - 4, n)));
  box(q.x - 16, q.from, 32, 32, "#0a0");
  box(0, q.from - 45, 34, H + 45, "#333"); box(326, q.from - 45, 34, H + 45, "#333");
  return `<figure><figcaption>${i} ${q.name} · ${H}</figcaption><svg viewBox="0 0 360 ${H + 45}" width="270" height="${(H + 45) * 0.75}" style="background:${C[q.world]}">${a.join("")}</svg></figure>`;
}).join("");
fs.writeFileSync(process.argv[3], `<!doctype html><title>Rooms</title><style>body{margin:8px;font:14px monospace;display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px;width:1700px}figure{margin:0}text{fill:#fff}</style>${svg}`);
