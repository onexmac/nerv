// Red Fish teaches itself the full Red Queen board (Marcos, 24 Dec: "let's teach red first to play against itself on red
// queen boards"). It is told the rules (tall.hpp) and nothing about what a piece is worth or how to open. It plays both
// sides, thousands of games; a small network learns to judge a position from what its own search, looking further, and
// the game's end said of it; and every version plays the plain counter of material, the measure of whether it learns.
//   tall check <games>                      random games, for tall-check.mjs to compare with the game's own rules
//   tall learn <seconds> <out> [net]        plays itself and learns; writes <out>.net and <out>-<minute>.net along the way
//   tall match <netA|-> <netB|-> <games> <depth> [depthB]     A against B from the same openings, both sides ("-" counts material)
//   tall odds <net> <X> <Y> <games> <depth>     itself against itself, one side starting without its X, the other without its Y (both ways round)
//   tall show <net> <depth> [games]         games it plays against itself, move by move, and what it thinks a piece is worth
#include "tall.hpp"
#include <chrono>
#include <cmath>
#include <cstdio>
#include <fstream>
#include <map>
#include <omp.h>
#include <random>
#include <unordered_map>
using namespace tall;
#ifndef WIDE
#define WIDE 128
#endif
constexpr int IN = 512, H1 = WIDE, H2 = 32;
using Rng = std::mt19937;
struct Net {float w1[IN][H1], b1[H1], w2[H2][H1], b2[H2], w3[H2], b3;};
constexpr int NP = sizeof(Net) / 4;
// what it sees, always as the side to move sees it (black's board is turned round): each piece on its square, the squares
// each side hits, and the pieces waiting off the board to be crowned into
inline int look(const Pos& p, short* f) {
  int n = 0, w = p.turn; bool h[2][SQ]{}; auto rel = [w](int s) {return w ? (8 - s / 4) * 4 + s % 4 : s;};
  for (int s = 0; s < SQ; s++) {uint8_t t = p.b[s]; if (!t) continue; int o = side(t) != w, u = kind(t); f[n++] = ((u - 1) + 6 * o) * 36 + rel(s);
    if (u == P) {int y = s / 4 + (side(t) ? 1 : -1), x = s % 4; if (y >= 0 && y < 9) {if (x) h[o][y * 4 + x - 1] = true; if (x < 3) h[o][y * 4 + x + 1] = true;} continue;}
    if (u == N) {for (int k = 0; k < LN.hn[s]; k++) h[o][LN.hop[s][k]] = true; continue;}
    for (int d = u == B ? 4 : 0; d < (u == R ? 4 : 8); d++) for (int k = 0; k < LN.n[s][d]; k++) {int q = LN.to[s][d][k]; h[o][q] = true; if (p.b[q] || u == K) break;}}
  for (int s = 0; s < SQ; s++) for (int o = 0; o < 2; o++) if (h[o][s]) f[n++] = 432 + 36 * o + rel(s);
  for (int o = 0; o < 2; o++) for (int k = N; k <= Q; k++) if (p.eaten[o ? 1 - w : w] & 1 << k) f[n++] = 504 + 4 * o + k - N;
  return n;
}
struct Pass {short f[104]; int n; float a[H1], h[H2], y;};
inline float run(const Net& N, Pass& P) {
  memcpy(P.a, N.b1, sizeof P.a); for (int i = 0; i < P.n; i++) {const float* w = N.w1[P.f[i]]; for (int k = 0; k < H1; k++) P.a[k] += w[k];}
  for (int k = 0; k < H1; k++) P.a[k] = P.a[k] > 0 ? P.a[k] : 0; float z = N.b3;
  for (int j = 0; j < H2; j++) {float s = N.b2[j]; for (int k = 0; k < H1; k++) s += N.w2[j][k] * P.a[k]; P.h[j] = s > 0 ? s : 0; z += N.w3[j] * P.h[j];}
  return P.y = 1 / (1 + std::exp(-z));
}
constexpr float WORTH[7] = {0, 1, 3, 2, 5, 9, 3};   // the game's own values (tall-rules.js), only for the counter of material
// a search. Values run from -1 (lost) to 1 (won) for the side to move; a win is worth a little less each move it takes
struct Search {
  const Net* net; std::vector<uint64_t> path; uint64_t salt = 0; long nodes = 0; Move kill[64]{}; int hist[2][SQ][SQ]{};
  struct Slot {uint64_t key; float v; int8_t d, kind; Move m;}; std::vector<Slot> tt = std::vector<Slot>(1 << 16);
  explicit Search(const Net* n) : net(n) {}
  void forget() {std::fill(tt.begin(), tt.end(), Slot{}); memset(hist, 0, sizeof hist);}
  static float win(int ply) {return 1 - .0005f * ply;}
  float judge(const Pos& p) {
    nodes++; if (net) {static thread_local Pass P; P.n = look(p, P.f); return std::clamp(2 * run(*net, P) - 1, -.97f, .97f);}
    float m = 0; for (uint8_t t : p.b) if (t) m += side(t) == p.turn ? WORTH[kind(t)] : -WORTH[kind(t)]; return m / (std::fabs(m) + 12) + (mix(fullKey(p) ^ salt) % 1000 - 500) * 2e-5f;
  }
  static float ended(End e, int w, int ply) {return e == DRAW ? 0 : (e == WIN_W) == (w == 0) ? win(ply) : -win(ply);}
  float calm(const Pos& p, float lo, float hi, int ply, int d) {
    if (End e = quick(p); e != ON) return ended(e, p.turn, ply); bool chk = inCheck(p, p.turn); float best = -2;
    if (!chk || d <= -8) {best = judge(p); if (best >= hi || d <= -8) return best; lo = std::max(lo, best);}
    std::vector<Move> ms; moves(p, ms, !chk); if (chk && ms.empty()) return -win(ply); order(p, ms, {}, ply);
    for (Move m : ms) {float v = -calm(play(p, m), -hi, -lo, ply + 1, d - 1); if (v > best) best = v; if (v > lo) lo = v; if (lo >= hi) break;}
    return best;
  }
  void order(const Pos& p, std::vector<Move>& ms, Move first, int ply) {
    static thread_local std::vector<std::pair<int, Move>> o; o.clear();
    for (Move m : ms) {int s = hist[p.turn][m.from][m.to]; if (uint8_t c = p.b[m.to]) s = 1000000 + (int)WORTH[kind(c)] * 100 - (int)WORTH[kind(p.b[m.from])]; if (m.promo) s += 1000000 + m.promo; if (ply < 64 && m == kill[ply] && s < 1000000) s = 900000; if (first.from != first.to && m == first) s = 9000000; o.push_back({-s, m});}
    std::stable_sort(o.begin(), o.end(), [](auto& a, auto& b) {return a.first < b.first;}); for (size_t i = 0; i < ms.size(); i++) ms[i] = o[i].second;
  }
  float go(const Pos& p, int d, float lo, float hi, int ply, Move* out = nullptr) {
    if (End e = quick(p); e != ON) return ended(e, p.turn, ply);
    uint64_t bk = boardKey(p); if (ply) {if (std::find(path.begin(), path.end(), bk) != path.end()) return 0;}
    if (d <= 0) return calm(p, lo, hi, ply, 0);
    uint64_t k = fullKey(p) ^ salt; Slot& t = tt[k & (tt.size() - 1)]; Move first{}; if (t.key == k) {first = t.m; if (ply && t.d >= d && (t.kind == 0 || (t.kind == 1 && t.v >= hi) || (t.kind == 2 && t.v <= lo))) return t.v;}
    std::vector<Move> ms; moves(p, ms); if (ms.empty()) return inCheck(p, p.turn) ? -win(ply) : 0; if (p.quiet >= 100) return 0; order(p, ms, first, ply);
    float best = -2, lo0 = lo; Move bm = ms[0]; path.push_back(bk); int i = 0;
    for (Move m : ms) {Pos q = play(p, m); float v; bool dull = !p.b[m.to] && !m.promo;
      if (i == 0) v = -go(q, d - 1, -hi, -lo, ply + 1); else {int cut = d >= 3 && i >= 4 && dull ? 1 + (i >= 12) : 0; v = -go(q, d - 1 - cut, -lo - 1e-4f, -lo, ply + 1); if (v > lo && (cut || v < hi)) v = -go(q, d - 1, -hi, -lo, ply + 1);}
      i++; if (v > best) {best = v; bm = m;} if (v > lo) lo = v; if (lo >= hi) {if (dull) {if (ply < 64) kill[ply] = m; hist[p.turn][m.from][m.to] = std::min(800000, hist[p.turn][m.from][m.to] + d * d);} break;}}
    path.pop_back(); tt[k & (tt.size() - 1)] = {k, best, (int8_t)d, (int8_t)(best <= lo0 ? 2 : best >= hi ? 1 : 0), bm}; if (out) *out = bm; return best;
  }
  // the best move, a move deeper at a time
  float think(const Pos& p, int d, Move* m) {float v = 0; for (int k = 1; k <= d; k++) {v = go(p, k, -2, 2, 0, m); if (std::fabs(v) > .98f) break;} return v;}
};
// how a game stands, everything counted: seen is how often this position has stood
End whole(const Pos& p, int seen, const std::vector<Move>& ms) {
  if (End e = quick(p); e != ON) return e; if (ms.empty() && inCheck(p, p.turn)) return p.turn ? WIN_W : WIN_B; return seen >= 3 || p.quiet >= 100 || ms.empty() ? DRAW : ON;
}
struct Lesson {short f[104]; short n; float y;};
struct Mirror {short m[IN]; Mirror() {for (int i = 0; i < IN; i++) m[i] = i < 504 ? i / 36 * 36 + i % 36 / 4 * 4 + 3 - i % 4 : i;}};
const Mirror MIR;
struct Tally {long games = 0, white = 0, black = 0, draw = 0, plies = 0;};
void selfPlay(Search& s, Rng& g, std::vector<Lesson>& out, int depth, float deeper, Tally& T) {
  auto U = [&] {return g() / 4294967296.f;}; Pos p = initial(); std::unordered_map<uint64_t, int> seen; std::vector<Move> ms; s.path.clear();
  struct Step {Lesson l; float v; bool own; int w;}; std::vector<Step> st; int wild = g() % 3 ? g() % 10 : 0; float e = U() < .3f ? .15f : .04f; End end = ON; int ply = 0;
  for (; ply < 240; ply++) {
    moves(p, ms); int n = ++seen[boardKey(p)]; end = whole(p, n, ms); if (end != ON) break; Move m{};
    if (ply < wild) m = ms[g() % ms.size()]; else {Step q; q.l.n = look(p, q.l.f); q.w = p.turn; s.kill[0] = {}; q.v = s.think(p, depth + (U() < deeper), &m); q.own = true; if (U() < e) {m = ms[g() % ms.size()]; q.own = false;} st.push_back(q);}
    s.path.push_back(boardKey(p)); p = play(p, m); if (p.quiet == 0) s.path.clear();
  }
  T.games++; T.plies += ply; (end == WIN_W ? T.white : end == WIN_B ? T.black : T.draw)++;
  float next = 0; bool has = end != ON; if (has) next = Search::ended(end, 0, 0);   // from white's side
  for (int i = (int)st.size() - 1; i >= 0; i--) {auto& q = st[i]; float sg = q.w ? -1 : 1, y = q.v; if (q.own && has) y = .3f * q.v + .7f * sg * next * .998f; has = true; next = sg * y; q.l.y = (std::clamp(y, -1.f, 1.f) + 1) / 2; out.push_back(q.l);}
}
struct Adam {std::vector<float> m = std::vector<float>(NP), v = std::vector<float>(NP); long t = 0;};
float study(Net& N, Adam& A, const std::vector<Lesson>& book, int batches, float lr, Rng& g) {
  const int B = 1024, T = omp_get_max_threads(); static std::vector<std::vector<float>> G; G.assign(T, std::vector<float>(NP)); std::vector<int> ix(B); double loss = 0;
  for (int b = 0; b < batches; b++) {
    for (int& i : ix) i = g() % book.size(); double L = 0;
#pragma omp parallel num_threads(T) reduction(+ : L)
    {auto& gr = G[omp_get_thread_num()]; std::fill(gr.begin(), gr.end(), 0.f); Net& D = *(Net*)gr.data(); Pass P;
#pragma omp for schedule(static)
      for (int i = 0; i < B; i++) {const Lesson& l = book[ix[i]]; P.n = l.n; if ((ix[i] ^ b) & 1) memcpy(P.f, l.f, l.n * 2); else for (int q = 0; q < l.n; q++) P.f[q] = MIR.m[l.f[q]]; float d = run(N, P) - l.y, e1[H1]{}; L += d * d; D.b3 += d;
        for (int j = 0; j < H2; j++) if (P.h[j] > 0) {float e = d * N.w3[j]; D.w3[j] += d * P.h[j]; D.b2[j] += e; for (int k = 0; k < H1; k++) {D.w2[j][k] += e * P.a[k]; e1[k] += e * N.w2[j][k];}}
        for (int k = 0; k < H1; k++) if (P.a[k] <= 0) e1[k] = 0; for (int k = 0; k < H1; k++) D.b1[k] += e1[k]; for (int q = 0; q < P.n; q++) for (int k = 0; k < H1; k++) D.w1[P.f[q]][k] += e1[k];}
    }
    loss += L / B; A.t++; float* w = (float*)&N; float c1 = 1 - std::pow(.9f, (float)A.t), c2 = 1 - std::pow(.999f, (float)A.t);
#pragma omp parallel for schedule(static)
    for (int i = 0; i < NP; i++) {float s = 0; for (auto& gr : G) s += gr[i]; s /= B; A.m[i] = .9f * A.m[i] + .1f * s; A.v[i] = .999f * A.v[i] + .001f * s * s; w[i] -= lr * (A.m[i] / c1 / (std::sqrt(A.v[i] / c2) + 1e-7f) + 1e-5f * w[i]);}
  }
  return loss / batches;
}
// A against B: pairs of games from the same few random first moves, each side once. A's wins, draws, losses
std::array<int, 3> match(const Net* a, const Net* b, int games, int da, int db, unsigned seed = 1, Tally* tally = nullptr, int oddA = 0, int oddB = 0) {
  int w = 0, d = 0, l = 0; long ww = 0, bb = 0, pl = 0;
#pragma omp parallel for schedule(dynamic, 1) reduction(+ : w, d, l, ww, bb, pl)
  for (int i = 0; i < games; i++) {
    Rng g(seed * 7919 + i / 2); Search A(a), B(b); A.salt = mix(i / 2 + 1); B.salt = mix(i / 2 + 1); Pos p = initial(); for (int w = 0; w < 2; w++) if (int u = (w == i % 2) ? oddA : oddB) {p.b[find(p.b, u + 8 * w)] = 0; if (u >= N && u <= Q) p.eaten[w] |= 1 << u;} std::unordered_map<uint64_t, int> seen; std::vector<Move> ms; End end = ON; int first = 2 + g() % 4, ply = 0;
    for (; ply < 300; ply++) {moves(p, ms); int n = ++seen[boardKey(p)]; end = whole(p, n, ms); if (end != ON) break; Move m{}; bool aMoves = (p.turn == 0) == (i % 2 == 0);
      if (ply < first) m = ms[g() % ms.size()]; else (aMoves ? A : B).think(p, aMoves ? da : db, &m); for (Search* s : {&A, &B}) s->path.push_back(boardKey(p)); p = play(p, m); if (!p.quiet) A.path.clear(), B.path.clear();}
    pl += ply; if (end == WIN_W) ww++; if (end == WIN_B) bb++; if (end == ON || end == DRAW) d++; else if ((end == WIN_W) == (i % 2 == 0)) w++; else l++;
  }
  if (tally) tally->white = ww, tally->black = bb, tally->plies = pl, tally->games = games, tally->draw = games - ww - bb; return {w, d, l};
}
const Net* load(const char* f) {if (!strcmp(f, "-")) return nullptr; Net* n = new Net; std::ifstream i(f, std::ios::binary); if (!i.read((char*)n, sizeof *n)) {fprintf(stderr, "no net %s\n", f); exit(1);} return n;}
void save(const Net& n, const std::string& f) {std::ofstream o(f, std::ios::binary); o.write((const char*)&n, sizeof n);}
int main(int argc, char** v) {
  std::string how = argc > 1 ? v[1] : ""; auto t0 = std::chrono::steady_clock::now(); auto el = [&] {return std::chrono::duration<float>(std::chrono::steady_clock::now() - t0).count();};
  if (how == "check") {   // one line a position: the moves there are, how it stands, and the one played
    Rng g(5); for (int i = 0; i < atoi(v[2]); i++) {Pos p = initial(); std::unordered_map<uint64_t, int> seen; std::vector<Move> ms;
      for (int ply = 0; ply < 400; ply++) {moves(p, ms); int n = ++seen[boardKey(p)]; End e = whole(p, n, ms); std::vector<std::string> s; for (Move m : ms) s.push_back(name(m)); std::sort(s.begin(), s.end()); std::string b; for (uint8_t t : p.b) b += t ? LET[t] : '.'; printf("%s %d", b.c_str(), e); for (auto& x : s) printf(" %s", x.c_str());
        if (e != ON) {printf("\n"); break;} std::vector<Move> c; moves(p, c, true); for (Move m : c) if (std::find(ms.begin(), ms.end(), m) == ms.end()) {printf(" BAD\n"); return 1;} Move m = !c.empty() && g() % 4 == 0 ? c[g() % c.size()] : ms[g() % ms.size()]; printf(" > %s\n", name(m).c_str()); p = play(p, m);} printf("-\n");}
  } else if (how == "learn") {
    float secs = atof(v[2]); std::string out = v[3]; static Net N; Rng g(3); {std::normal_distribution<float> z; float* w = (float*)&N; for (int i = 0; i < NP; i++) w[i] = 0; for (auto& r : N.w1) for (float& x : r) x = z(g) * .12f; for (auto& r : N.w2) for (float& x : r) x = z(g) * .12f; for (float& x : N.w3) x = z(g) * .1f;}
    if (argc > 4) N = *load(v[4]); Adam A; std::vector<Lesson> book; const size_t CAP = 4000000; book.reserve(CAP); size_t at = 0; int T = omp_get_max_threads(); std::vector<Rng> gs; std::vector<Search> ss; for (int i = 0; i < T; i++) gs.emplace_back(100 + i + (argc > 4 ? 777 : 0)), ss.emplace_back(&N); Tally all; long pos = 0; float shown = -99, kept = 0;
    for (int gen = 0; el() < secs; gen++) {
      float f = el() / secs; std::vector<std::vector<Lesson>> got(T); std::vector<Tally> tl(T); int depth = f < .06f ? 1 : 2; float deeper = f < .06f ? .1f : f < .4f ? .1f : .3f;
#pragma omp parallel
      {int t = omp_get_thread_num(); ss[t].forget(); while (got[t].size() < 60000u / T) selfPlay(ss[t], gs[t], got[t], depth, deeper, tl[t]);}
      Tally G; for (auto& t : tl) G.games += t.games, G.white += t.white, G.black += t.black, G.draw += t.draw, G.plies += t.plies; all.games += G.games;
      for (auto& w : got) for (auto& l : w) {pos++; if (book.size() < CAP) book.push_back(l); else {book[at] = l; at = (at + 1) % CAP;}}
      float loss = study(N, A, book, 220, f < .5f ? 1e-3f : f < .8f ? 3e-4f : 1e-4f, g);
      if (el() - shown > (secs < 200 ? 20 : 60) || el() >= secs) {shown = el(); auto m = match(&N, nullptr, 100, 2, 2); printf("%4.0f s gen %d | %ld games, %ldk positions | white %.0f%% black %.0f%% drawn %.0f%%, %.0f plies | error %.4f | against material, same depth: %.1f%%\n", el(), gen, all.games, pos / 1000, 100. * G.white / G.games, 100. * G.black / G.games, 100. * G.draw / G.games, (double)G.plies / G.games, loss, m[0] + m[1] / 2.); fflush(stdout); save(N, out + ".net");}
      if (el() - kept > 180) {kept = el(); save(N, out + "-" + std::to_string((int)(el() / 60)) + ".net");}
    }
    save(N, out + ".net");
  } else if (how == "match") {
    const Net *a = load(v[2]), *b = load(v[3]); int n = atoi(v[4]), d = atoi(v[5]), d2 = argc > 6 ? atoi(v[6]) : d; Tally t; auto m = match(a, b, n, d, d2, argc > 7 ? atoi(v[7]) : 1, &t); double s = (m[0] + m[1] / 2.) / n;
    printf("won %d drawn %d lost %d of %d: %.1f%%, %+.0f elo | white %ld black %ld, %.0f plies | %.0f s\n", m[0], m[1], m[2], n, 100 * s, s > 0 && s < 1 ? -400 * std::log10(1 / s - 1) : s ? 9999. : -9999., t.white, t.black, (double)t.plies / n, el());
  } else if (how == "odds") {
    const Net* a = load(v[2]); auto k = [](char c) {return int(strchr(LET, c) - LET);}; int n = atoi(v[5]); auto m = match(a, a, n, atoi(v[6]), atoi(v[6]), 1, nullptr, k(v[3][0]), k(v[4][0])); printf("without %s against without %s: %.1f%% (won %d drawn %d lost %d)\n", v[3], v[4], 100. * (m[0] + m[1] / 2.) / n, m[0], m[1], m[2]);
  } else if (how == "show") {
    const Net* a = load(v[2]); int d = atoi(v[3]), n = argc > 4 ? atoi(v[4]) : 1; Search s(a); s.tt.resize(1 << 20);
    {Pos p = initial(); Move m; float v0 = s.think(p, d, &m); printf("start: %+.3f, best %s\n", v0, name(m).c_str());}
    // what each piece is worth to it: the side to move's chances in its own games with one of its pieces gone, against a pawn gone
    Rng g(11); double sum[7]{}; long cnt[7]{}; for (int i = 0; i < 400; i++) {Pos p = initial(); std::vector<Move> ms; for (int k = 0, e = 4 + g() % 30; k < e; k++) {moves(p, ms); if (ms.empty() || quick(p) != ON) break; Move m; if (g() % 5) s.think(p, 1, &m); else m = ms[g() % ms.size()]; p = play(p, m);}
      if (quick(p) != ON || find(p.b, Q) < 0 || find(p.b, Q + 8) < 0) continue; float v0 = std::atanh(s.judge(p)); if (std::fabs(v0) > 1.2f) continue; for (int q = 0; q < SQ; q++) if (p.b[q] && side(p.b[q]) == p.turn) {int u = kind(p.b[q]); Pos o = p; o.b[q] = 0; if (u >= N && u <= Q) o.eaten[p.turn] |= 1 << u; sum[u] += v0 - std::atanh(s.judge(o)); cnt[u]++;}}
    for (int u = P; u <= Q; u++) printf("%c %.2f  ", LET[u], sum[u] / cnt[u] / (sum[P] / cnt[P])); printf("(in pawns)\n");
    for (int i = 0; i < n; i++) {Pos p = initial(); s.path.clear(); std::unordered_map<uint64_t, int> seen; std::vector<Move> ms; Rng h(i); for (int ply = 0; ply < 300; ply++) {moves(p, ms); End e = whole(p, ++seen[boardKey(p)], ms); if (e != ON) {printf(" | %s\n", e == DRAW ? "drawn" : e == WIN_W ? "white wins" : "black wins"); break;} Move m; float x = 0; if (ply < 2 && i) m = ms[h() % ms.size()]; else x = s.think(p, d, &m); if (ply % 2 == 0) printf("%d ", ply / 2 + 1); char c = LET[kind(p.b[m.from])]; printf("%c%s%s ", c, name(m).c_str(), p.b[m.to] ? "x" : ""); s.path.push_back(boardKey(p)); p = play(p, m); if (!p.quiet) s.path.clear();}}
  }
}
