/**
 * Red Chess games, every one played on magi0s, recorded (Marcos, 22 Dec: "I want all games recorded (that way we can
 * replay great games and also gather data on how real players play besides the bug we can find)"; then "recorded
 * games come only from magi0s"). The app (public/kit/red-queen/chesslog.js) posts a game as it goes and when it ends
 * to games/route.ts; the labs (eva01, eva02...) send nothing.
 *
 * Kept in the portal's Redis (lib/axis-cube/scores.ts, the one The Cubes' scores and telemetry use): each game one key,
 * written over as it goes, kept a year, and an index of the games by when they began. Nothing about who played is
 * kept: the game's random id, the screen, the app's version, the moves, the touches and the clocks. The address a game
 * came from only slows a flood: it is hashed, and its count lasts a minute.
 */
import { live, redis } from "@/lib/axis-cube/scores";

export { live };
const KEY = (id: string) => `red-queen:game:${id}`;
const INDEX = "red-queen:games";
const KEEP = 365 * 86400;
const PER_MINUTE = 40;                                // saves one address may send in a minute
const MAX = { moves: 800, events: 3000, taps: 8000 };

const word = (v: unknown, max: number, re = /^[a-z0-9_.:-]*$/i) => (typeof v === "string" && v.length <= max && re.test(v) ? v : "");
const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : undefined);
const SQ = /^[a-d][1-9]$/, BOARD = /^[.prnbqkPRNBQK]{36}$/, PIECE = /^[prnbqkPRNBQK]$/;
const WHYS = ["queen", "two", "time", "repeat", "fifty", "stale", "mate", "agreed"];
const EVENTS = ["start", "clock", "settled", "pause", "draw-offered", "draw-agreed", "draw-declined"];

export type Game = Record<string, unknown> & { id: string; at: number; moves: unknown[] };

/** A game as the app sent it, or null: only known fields, every number in range, every word short and plain. */
export function checkGame(raw: unknown): Game | null {
  if (!raw || typeof raw !== "object") return null;
  const g = raw as Record<string, unknown>;
  const id = word(g.id, 24, /^c[a-z0-9]+$/);
  const at = Date.parse(String(g.at || ""));
  const start = typeof g.start === "string" && BOARD.test(g.start) ? g.start : "";
  if (!id || !Number.isFinite(at) || !start || !Array.isArray(g.moves) || !Array.isArray(g.taps) || !Array.isArray(g.events)) return null;
  const c = (g.clock || {}) as Record<string, unknown>;
  const clocks = (x: unknown) => { const o = (x || {}) as Record<string, unknown>; return { w: num(o.w, 0, 36e5) ?? 0, b: num(o.b, 0, 36e5) ?? 0 }; };
  const moves = g.moves.slice(0, MAX.moves).flatMap((x) => {
    const m = (x || {}) as Record<string, unknown>;
    if (!SQ.test(String(m.from)) || !SQ.test(String(m.to)) || !PIECE.test(String(m.piece)) || !BOARD.test(String(m.board))) return [];
    return [{ t: num(m.t, 0, 864e5) ?? 0, ply: num(m.ply, 0, 2000) ?? 0, side: m.side === "b" ? "b" : "w", piece: m.piece, from: m.from, to: m.to,
      took: PIECE.test(String(m.took)) ? m.took : undefined, promo: PIECE.test(String(m.promo)) ? m.promo : undefined,
      kinged: Array.isArray(m.kinged) ? m.kinged.filter((s) => SQ.test(String(s))).slice(0, 2) : undefined,
      think: num(m.think, 0, 864e5) ?? 0, clocks: clocks(m.clocks), board: m.board }];
  });
  const events = g.events.slice(0, MAX.events).flatMap((x) => {
    const e = (x || {}) as Record<string, unknown>;
    if (!EVENTS.includes(String(e.kind))) return [];
    const out: Record<string, unknown> = { t: num(e.t, 0, 864e5) ?? 0, kind: e.kind };
    for (const k of ["after", "move", "clock", "quiet"]) { const n = num(e[k], -864e5, 864e5); if (n !== undefined) out[k] = Math.round(n); }
    const v = num(e.view, 0, 1); if (v !== undefined) out.view = v;
    if (e.side === "w" || e.side === "b") out.side = e.side;
    if (typeof e.on === "boolean") out.on = e.on;
    const why = word(e.why, 8); if (why) out.why = why;
    if (e.clock && typeof e.clock === "object") { const k = e.clock as Record<string, unknown>; out.clock = { min: num(k.min, 0, 60) ?? 0, inc: num(k.inc, 0, 60) ?? 0 }; }
    return [out];
  });
  // a touch: [ms, 'd'|'u', x, y (fractions of the screen), what, square, whose turn, the board's turn]
  const taps = g.taps.slice(0, MAX.taps).flatMap((x) => {
    if (!Array.isArray(x) || x.length !== 8) return [];
    const [t, k, px, py, what, sq, side, view] = x;
    if (k !== "d" && k !== "u") return [];
    return [[num(t, 0, 864e5) ?? 0, k, num(px, -1, 2) ?? 0, num(py, -1, 2) ?? 0, word(what, 16), SQ.test(String(sq)) ? sq : "", side === "b" ? "b" : "w", num(view, 0, 1) ?? 0]];
  });
  const r = (g.result || {}) as Record<string, unknown>;
  const result = g.result && typeof g.result === "object"
    ? { win: r.win === "w" || r.win === "b" ? r.win : undefined, draw: r.draw === true || undefined, why: WHYS.includes(String(r.why)) ? r.why : undefined,
        left: r.left ? word(String(r.left === true ? "yes" : r.left), 12) || "yes" : undefined, clocks: r.clocks ? clocks(r.clocks) : undefined }
    : "playing";
  const s = Array.isArray(g.screen) ? g.screen.slice(0, 3).map((n) => num(n, 0, 10000) ?? 0) : [];
  return {
    id, at, v: word(g.v, 12), screen: s, clock: { min: num(c.min, 0, 60) ?? 0, inc: num(c.inc, 0, 60) ?? 0 }, start,
    result, ended: Number.isFinite(Date.parse(String(g.ended || ""))) ? Date.parse(String(g.ended)) : undefined, t: num(g.t, 0, 864e5),
    moves, events, taps,
  };
}

async function hashOf(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d).slice(0, 8), (x) => x.toString(16).padStart(2, "0")).join("");
}

/** Keeps a game (over its last save); false if the address sent too many this minute. */
export async function saveGame(g: Game, from: string): Promise<boolean> {
  const gate = `red-queen:rate:${await hashOf(from)}`;
  const [count] = await redis([["INCR", gate], ["EXPIRE", gate, 60]]);
  if (Number(count) > PER_MINUTE) return false;
  await redis([["SET", KEY(g.id), JSON.stringify(g), "EX", KEEP], ["ZADD", INDEX, g.at, g.id]]);
  return true;
}

/** The games, newest first: a line each (when, moves, result, clock), or one game whole. */
export async function listGames(limit: number) {
  const ids = (await redis([["ZREVRANGE", INDEX, 0, limit - 1]]))[0];
  const list = Array.isArray(ids) ? (ids as string[]) : [];
  if (!list.length) return [];
  const docs = (await redis([["MGET", ...list.map(KEY)]]))[0] as (string | null)[];
  return docs.flatMap((s) => {
    if (!s) return [];
    try {
      const g = JSON.parse(s) as Game & { result: unknown; clock: unknown; t?: number; v?: string };
      return [{ id: g.id, at: new Date(g.at).toISOString(), v: g.v, clock: g.clock, moves: g.moves.length, result: g.result, t: g.t }];
    } catch { return []; }
  });
}
export async function getGame(id: string): Promise<unknown> {
  const s = (await redis([["GET", KEY(id)]]))[0];
  return typeof s === "string" ? JSON.parse(s) : null;
}
