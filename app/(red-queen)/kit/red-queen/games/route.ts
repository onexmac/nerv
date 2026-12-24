import { checkGame, getGame, listGames, live, saveGame } from "@/lib/red-queen/games";

// Red Chess games recorded on magi0s (lib/red-queen/games.ts). POST: a game as it stands, sent as plain text (a fetch
// as it goes, a beacon as the page is put away), kept over its last save. GET: the games, newest first (?n= up to 500),
// or one whole (?id=). With no database connected: { live: false }, and nothing is kept.
export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

export async function POST(request: Request) {
  if (!live) return json({ live: false });
  const text = await request.text().catch(() => "");
  if (text.length > 900_000) return json({ live: true, error: "too big" }, 413);
  let raw: unknown = null;
  try { raw = JSON.parse(text); } catch { /* not a game */ }
  const game = checkGame(raw);
  if (!game) return json({ live: true, error: "bad game" }, 400);
  const from = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  try {
    if (!(await saveGame(game, from))) return json({ live: true, error: "slow down" }, 429);
    return json({ live: true });
  } catch {
    return json({ live: false }, 503);
  }
}

export async function GET(request: Request) {
  if (!live) return json({ live: false });
  const q = new URL(request.url).searchParams, id = q.get("id") || "";
  try {
    if (id) {
      if (!/^c[a-z0-9]{1,23}$/.test(id)) return json({ live: true, error: "bad id" }, 400);
      const g = await getGame(id);
      return g ? json({ live: true, game: g }) : json({ live: true, error: "no such game" }, 404);
    }
    const n = Math.max(1, Math.min(500, Number.parseInt(q.get("n") || "100", 10) || 100));
    return json({ live: true, games: await listGames(n) });
  } catch {
    return json({ live: false }, 503);
  }
}
