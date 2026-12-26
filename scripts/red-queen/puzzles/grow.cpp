// evolve.mjs's search again in C++, on the rules in ../redfish/rules.hpp: some fifty times faster where black has two
// pieces, which is where evolve.mjs crawls. It only finds boards. What it finds is judged by the JavaScript: solved to the
// end by redfish.mjs, passed by evolve.mjs's own checks (VERIFY=1) and by twins.mjs.
//   g++ -Ofast -march=native -std=c++20 -w grow.cpp -o grow
//   ./grow <theme> <seconds> <seed> <lo> <hi> <cap> <rest.txt> <out.txt> [gentle]
// lo, hi: the moves the win may take; the climb stops paying past hi. cap: positions a board's whole game may have.
// rest.txt: the boards a new one must not look like, one a line. gentle: climbs toward wins with few traps, for the early
// chapters, not toward narrow ones. out.txt gets a line a board: theme, moves, narrowness, turns with one good move, black
// taken, white lost, positions, score, goal, board, share of white's moves down the line that keep the win.
// It walks as evolve.mjs does: from a random board that is a win, a square or two changed at a time, kept when no worse;
// a walk that has stopped climbing ends, its best board joins the ones to keep away from, and another starts.
#include "../redfish/rules.hpp"
#include <chrono>
#include <cmath>
#include <map>
#include <random>
#include <set>
static std::mt19937_64 G; static int rnd(int a, int b) {return a + (int)(G() % (uint64_t)(b - a + 1));}
static double u01() {return (G() >> 11) * 0x1.0p-53;}
static const std::string LET = ".#_*@QRBNqrbnk";
static Board parse(const std::string& s) {Board b{}; for (int i = 0; i < 20; i++) b[i] = LET.find(s[i]); return b;}
static std::string str(const Board& b) {std::string s; for (auto t : b) s += LET[t]; return s;}
// a theme: the sets of pieces each side may have (themes.mjs), how many stones, and whether its line must trade
// crowd: no black, four to eight of white's in any mix, and every one of them has to move (rush-hour)
struct Spec {std::vector<std::string> w, b; int s0, s1; bool trade = false; double only = 0; bool crowd = false;};
static const std::map<std::string, Spec> THEMES = {
  {"simplify", {{"RN", "RB", "NB", "RR", "RNB"}, {"r", "n", "b", "rn", "bn"}, 3, 6, true}}, {"rook-ending", {{"R", "RR"}, {"r"}, 3, 6}},
  {"only-move", {{"R", "N", "B", "RN", "NB"}, {"r", "n", "b"}, 3, 6, false, .75}}, {"grind", {{"RN", "NB", "RB", "RNB"}, {"rn", "bn", "rb", "n"}, 3, 6}},
  {"break-the-wall", {{"RN", "NB", "RB", "NN", "RR"}, {"rn", "bn", "rb"}, 5, 7}}, {"labyrinth", {{"NB", "RN", "NN"}, {"rb", "nb", "rn"}, 4, 6}},
  {"endgame", {{"RB", "NB", "RN", "R"}, {"rb", "q", "rn", "r", "b", "n"}, 3, 5}}, {"cavalry", {{"NN", "NNN", "NNB"}, {"r", "b", "rb", "bb", "rn"}, 2, 4}},
  {"fortress", {{"RN", "BN", "RB", "NN"}, {"rb", "rn", "q"}, 4, 6}}, {"rush-hour", {{"RNB"}, {""}, 1, 5, false, 0, true}}};
static std::string sorted(std::string s) {std::sort(s.begin(), s.end()); return s;}
// the whole game from a board, forwards then backwards: in how many moves white wins from each position whatever black does
struct Game {std::vector<Board> pos; std::vector<int> fast; Table t; bool over = false; int at(const Board& b) const {return fast[t.find(keyOf(b, 0))];}};
static void solveFast(const Puzzle& p, size_t most, Game& S) {
  static std::vector<int> owner, kid, moveAt, ra, rev, left, cur, nxt; static std::vector<Move> ms; static std::vector<Board> as, tmp; static std::vector<uint8_t> win;
  S.pos.clear(); S.fast.clear(); S.t = Table(1 << 12); S.over = false; owner.clear(); kid.clear(); moveAt.assign(1, 0); win.clear(); S.pos.push_back(p.start); S.t.add(keyOf(p.start, 0), 0); bool any = false;
  for (size_t i = 0; i < S.pos.size(); i++) {
    if (S.pos.size() > most) {S.over = true; return;} Board b = S.pos[i]; whiteMoves(b, ms);
    for (Move m : ms) {Board a = play(b, m); if (won(a, p, tmp)) {owner.push_back(i); win.push_back(1); moveAt.push_back(kid.size()); any = true; continue;}
      blackAnswers(a, false, as); bool dead = false; for (auto& r : as) if (!heroAlive(r)) {dead = true; break;} if (dead) continue;
      owner.push_back(i); win.push_back(0); for (auto& r : as) {Key k = keyOf(r, 0); int j = S.t.find(k); if (j < 0) {j = S.pos.size(); S.t.add(k, j); S.pos.push_back(r);} kid.push_back(j);} moveAt.push_back(kid.size());}
  }
  int N = S.pos.size(), M = owner.size(); S.fast.assign(N, NEVER); if (!any) return;
  ra.assign(N + 1, 0); rev.resize(kid.size()); for (int k : kid) ra[k + 1]++; for (int i = 0; i < N; i++) ra[i + 1] += ra[i];
  {auto w = ra; for (int m = 0; m < M; m++) for (int q = moveAt[m]; q < moveAt[m + 1]; q++) rev[w[kid[q]]++] = m;}
  left.resize(M); cur.clear(); for (int m = 0; m < M; m++) {left[m] = moveAt[m + 1] - moveAt[m]; if (win[m]) cur.push_back(owner[m]);}
  for (int v = 1; cur.size(); v++) {nxt.clear(); for (int i : cur) {if (S.fast[i] < NEVER) continue; S.fast[i] = v; for (int r = ra[i]; r < ra[i + 1]; r++) if (--left[rev[r]] == 0 && S.fast[owner[rev[r]]] == NEVER) nxt.push_back(owner[rev[r]]);} cur.swap(nxt);}
}
// what the fastest win ends with, black holding out the longest and keeping the most: points lost and left (redfish.mjs keep)
static int keepOf(const Puzzle& p, Game& S, std::vector<int>& mem, int j) {
  if (mem[j] >= 0) return mem[j]; Board b = S.pos[j]; int d = S.fast[j], v = NEVER; std::vector<Move> ms; std::vector<Board> as, tmp; whiteMoves(b, ms);
  for (Move m : ms) {Board a = play(b, m); if (won(a, p, tmp)) {if (d == 1) v = std::min(v, shortfall(a, p)); continue;} if (d == 1) continue;
    blackAnswers(a, false, as); int top = 0; bool dead = false; std::vector<int> js; for (auto& r : as) {if (!heroAlive(r)) {dead = true; break;} int k = S.t.find(keyOf(r, 0)); js.push_back(k); top = std::max(top, S.fast[k]);} if (dead || top + 1 != d) continue;
    int h = 0; for (int k : js) if (S.fast[k] == top) h = std::max(h, keepOf(p, S, mem, k)); v = std::min(v, h);}
  return mem[j] = v;
}
struct Look {int forced = 0, only = 0, take = 0, lose = 0, goods = 0, idle = 0, turns = 0;   // idle: white's pieces that never move; turns: a piece taking up its moves again after others moved
  double nar = 0, safe = 0; bool bite = false; size_t N = 0;};
static int count(const Board& b, bool w) {int n = 0; for (int i = 0; i < 16; i++) n += w ? b[i] >= WQ && b[i] <= WN : b[i] >= BQ; return n;}
// down the best line as Red Fish plays it (longest, then guarding the red square, then keeping its men)
static Look walk(Puzzle p, Game& S) {
  p.full = 0; for (auto t : p.start) if (white(t)) p.full += PTS[t]; std::vector<int> mem(S.pos.size(), -1); Look L; L.N = S.pos.size(); L.forced = S.fast[0];
  Board b = p.start; std::vector<Move> ms; std::vector<Board> as, tmp; int t0 = count(b, false), w0 = count(b, true), steps = 0, who[20], last = -1, moved = 0, runs = 0; for (int i = 0; i < 20; i++) who[i] = i;
  for (; steps < 60;) {
    int d = S.at(b), good = 0, wins = 0, bestV = NEVER; whiteMoves(b, ms); Board to{}; bool end = false, bite = false; Move did{};
    for (Move m : ms) {Board a = play(b, m); int v = 0, h = 0; if (won(a, p, tmp)) v = 1, h = shortfall(a, p); else {blackAnswers(a, false, as); for (auto& r : as) {if (!heroAlive(r)) {v = NEVER; break;} v = std::max(v, S.at(r));} if (v < NEVER) v++; if (v == d) for (auto& r : as) if (S.at(r) == d - 1) h = std::max(h, keepOf(p, S, mem, S.t.find(keyOf(r, 0))));}
      if (v < NEVER) wins++; if (v != d) continue; good++; if (black(b[m.to])) bite = true; if (h < bestV) {bestV = h; to = a; end = v == 1; did = m;}}
    if (good) {int id = who[did.to] = who[did.from]; if (id != last) runs++; last = id; if (id < 16) moved |= 1 << id;}
    if (!steps) L.bite = bite; steps++; L.nar += std::log2((double)ms.size() / std::max(1, good)); L.safe += (double)wins / ms.size(); if (good == 1) L.only++; L.goods += good;
    if (end || !good) {b = to; break;}
    blackAnswers(to, false, as); int bs = -1; Board nb = to; for (auto& r : as) {if (S.at(r) != d - 1) continue; int s = (guarded(r, p.goal) || black(r[p.goal])) * 1000 + keepOf(p, S, mem, S.t.find(keyOf(r, 0))); if (s > bs) {bs = s; nb = r;}} b = nb;
  }
  for (int i = 0; i < 16; i++) L.idle += p.start[i] >= WQ && p.start[i] <= WN && !(moved >> i & 1); L.turns = runs - __builtin_popcount(moved); L.safe /= steps; L.take = t0 - count(b, false); L.lose = w0 - count(b, true); return L;
}
// the look-alikes (twins.mjs), as far as a board alone tells: squares apart, and stones and men nearly the same; mirrored or not
static int mir(int i) {return i - i % 4 + 3 - i % 4;}
static int apart(const Board& a, const Board& b) {int x = 0, y = 0; for (int i = 0; i < 20; i++) {x += a[i] != b[i]; y += a[i] != b[mir(i)];} return std::min(x, y);}
static int ground(const Board& a, const Board& b) {auto g = [](int t) {return t == PAWN ? (int)LEDGE : t == STONE || t == LEDGE ? t : 0;}; int x = 0, y = 0; for (int i = 0; i < 20; i++) {x += g(a[i]) != g(b[i]); y += g(a[i]) != g(b[mir(i)]);} return std::min(x, y);}
static int menOff(const Board& a, const Board& b) {int c[14] = {}, x = 0, y = 0; for (int i = 0; i < 16; i++) {if (a[i] > RED) c[a[i]]++; if (b[i] > RED) c[b[i]]--;} for (int k : c) k > 0 ? x += k : y -= k; return std::max(x, y);}
static void ledge(Puzzle& p) {static const char* L[3] = {"*.__", ".*__", "*_._"}; static const int g[3] = {17, 16, 18}; int k = rnd(0, 2); for (int i = 0; i < 4; i++) p.start[16 + i] = LET.find(L[k][i]); p.goal = g[k];}
int main(int n, char** v) {
  if (n < 9 || !THEMES.count(v[1])) {puts("grow <theme> <seconds> <seed> <lo> <hi> <cap> <rest.txt> <out.txt> [gentle]"); return 1;}
  std::string theme = v[1]; double secs = atof(v[2]); G.seed(atoi(v[3])); int lo = atoi(v[4]), hi = atoi(v[5]); size_t cap = atol(v[6]); const Spec& T = THEMES.at(theme); bool gentle = n > 9;
  std::vector<Board> rest, mine; {std::ifstream f(v[7]); for (std::string s; f >> s;) if (s.size() == 20) rest.push_back(parse(s));} std::ofstream out(v[8], std::ios::app);
  std::set<std::string> W, B, seen; std::string wl, bl; for (auto& s : T.w) W.insert(sorted(s)), wl += s; for (auto& s : T.b) B.insert(sorted(s)), bl += s;
  auto t0 = std::chrono::steady_clock::now(); auto el = [&] {return std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();}; auto pick = [](const auto& a) {return a[G() % a.size()];};
  auto isW = [](int t) {return t >= WQ && t <= WN;}; auto isB = [](int t) {return t >= BQ;}; auto isE = [](int t) {return t == E;}; auto isS = [](int t) {return t == STONE;}; auto cells = [](const Board& b, auto f) {std::vector<int> o; for (int i = 0; i < 16; i++) if (f(b[i])) o.push_back(i); return o;};
  auto legal = [&](const Board& b) {std::string w, k; int s = 0; for (int i = 0; i < 16; i++) {if (isW(b[i])) w += LET[b[i]]; if (isB(b[i])) k += LET[b[i]]; s += b[i] == STONE;} return s >= T.s0 && s <= T.s1 && (T.crowd ? w.size() >= 4 && w.size() <= 8 && k.empty() : W.count(sorted(w)) && B.count(sorted(k)));};
  auto fresh = [&] {Puzzle p; p.start = Board{}; ledge(p); std::vector<int> f(16); for (int i = 0; i < 16; i++) f[i] = i; std::shuffle(f.begin(), f.end(), G); int z = 0; std::string men = pick(T.w); if (T.crowd) {men.clear(); for (int k = rnd(4, 8); k > 0; k--) men += pick(wl);} for (char c : men) p.start[f[z++]] = LET.find(c); for (char c : pick(T.b)) p.start[f[z++]] = LET.find(c); for (int k = rnd(T.s0, T.s1); k > 0; k--) p.start[f[z++]] = STONE; return p;};
  auto mutate = [&](Puzzle p) {for (int m = rnd(1, 2); m > 0; m--) {Board& b = p.start; int op = rnd(0, 9); auto e = cells(b, isE), men = cells(b, [&](int t) {return isW(t) || isB(t);});
      if (op < 4) {auto f = cells(b, [](int t) {return t != E;}); if (f.size() && e.size()) {int a = pick(f), c = pick(e); b[c] = b[a]; b[a] = E;}}
      else if (op < 6) {auto s = cells(b, isS); if (u01() < .5 && e.size()) b[pick(e)] = STONE; else if (s.size()) b[pick(s)] = E;}
      else if (op < 8) {if (men.size()) {int a = pick(men); b[a] = LET.find(isW(b[a]) ? pick(wl) : pick(bl));}}
      else if (op < 9) {bool w = T.crowd || u01() < .5; auto h = w ? cells(b, isW) : cells(b, isB); if (u01() < .5 && e.size()) b[pick(e)] = LET.find(w ? pick(wl) : pick(bl)); else if (h.size()) b[pick(h)] = E;}
      else ledge(p);} return p;};
  Game S, S3; long evals = 0, over = 0, valid = 0, walks = 0; auto with = [&](Puzzle q, int i, int t) {q.start[i] = t; solveFast(q, cap, S3); return S3.over ? -1 : S3.fast[0];};
  while (el() < secs) {
    walks++; Puzzle cur; double cs = -99, ts = -99; bool have = false, got = false; int stale = 0; Board top{};
    for (int k = 0; k < 400 && !have && el() < secs; k++) {Puzzle p = fresh(); solveFast(p, cap / 2, S); evals++; if (S.over || S.fast[0] >= NEVER || S.fast[0] < std::min(7, lo)) continue; cur = p; have = true;}
    while (have && stale < 260 && el() < secs) {
      Puzzle p = mutate(cur); if (!legal(p.start) || p.start == cur.start) continue; solveFast(p, cap, S); evals++; if (S.over) {over++; stale++; continue;} if (S.fast[0] >= NEVER) {stale++; continue;}
      Look L = walk(p, S); int past = std::max(0, L.forced - hi), near = 99, twin = 0; double s = std::min(L.forced, hi) - (gentle ? 3 : 1.2) * past + (gentle ? 24 * L.safe : T.crowd ? .15 * L.nar + 1.2 * std::min(L.turns, 8) - 2 * L.idle + .8 * count(p.start, true) : .4 * L.nar - .25 * std::max(0, L.goods - 2 * L.forced));
      for (auto& r : rest) {near = std::min(near, apart(r, p.start)); twin |= ground(r, p.start) <= 1 && menOff(r, p.start) <= 1;} for (auto& r : mine) {near = std::min(near, apart(r, p.start)); twin |= ground(r, p.start) <= 2 && menOff(r, p.start) <= 1;}
      if (near < 4) s -= 2 * (4 - near); if (twin) s -= 3; if (L.bite) s -= 4; if (T.trade) s -= 3 * (L.take < 1) + 3 * (L.lose < 1); if (T.only) s += 14 * std::min(0., (double)L.only / L.forced - T.only);
      if (s < cs - .8 * u01()) {stale++; continue;}
      bool ok = near >= 4 && !twin && !L.bite && L.forced >= lo && L.forced <= hi && (!T.trade || L.take >= 1 && L.lose >= 1) && (!T.only || L.only >= T.only * L.forced);
      // every piece in the game: without a white one it isn't won as fast, without a black one it is won faster, and none does a stone's work
      if (ok && T.crowd) ok = !L.idle; else if (ok) {bool idle = false; for (int i = 0; i < 16 && !idle; i++) {int t = p.start[i]; if (!isW(t) && !isB(t)) continue; int f = with(p, i, E); idle = isW(t) ? f != -1 && f <= L.forced : f == -1 || f >= L.forced; if (!idle) idle = with(p, i, STONE) == L.forced;}
        if (idle) {s -= 3; ok = false; if (s < cs - .8 * u01()) {stale++; continue;}}}
      cur = p; cs = s; if (!ok) {stale = s > ts ? std::max(0, stale - 1) : stale + 1; continue;}
      valid++; got = true; std::string z = str(p.start); if (seen.insert(z).second) {out << theme << " " << L.forced << " " << L.nar << " " << L.only << " " << L.take << " " << L.lose << " " << L.N << " " << s << " " << p.goal << " " << z << " " << L.safe << "\n"; out.flush();}
      if (s > ts + .01) {ts = s; top = p.start; stale = 0;} else stale++;
    }
    if (got) mine.push_back(top); if (walks % 5 == 0 || el() >= secs) fprintf(stderr, "%s %.0fs walks %ld boards %ld too big %ld good %ld peaks %zu\n", theme.c_str(), el(), walks, evals, over, valid, mine.size());
  }
}
