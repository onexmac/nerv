// Red Fish learning (Marcos, 23 Dec: "How can we develop a mini stockfish model for red fish? ... a basic architecture so
// he can learn and replay the puzzles"), built as Stockfish is: a search, a small network that judges where the search
// stops, and a lab that grades every version. It knows the rules (rules.hpp) and nothing else. It plays the puzzles
// against itself, and after each position asks its own search, a move deeper, what it was worth; the network learns to
// say so at a glance, so the next search sees further. What it plays for is Marcos's rule: "try not to lose to white, if
// that's not possible try to block (delay) or win as much material as possible". 1 is a puzzle held, or white's last pawn
// taken; a lost one is worth the points it cost white, and a little for every move it lasted.
//   learn <puzzles.txt> <seconds> <out>    writes <out>.net and <out>.exam; every fifth puzzle is never shown to it, and it
//                                          is graded on those against the whole game solved
#include "rules.hpp"
#include <chrono>
#include <cmath>
#include <omp.h>
#include <random>
#ifndef WIDE
#define WIDE 64
#endif
#ifndef LASTS
#define LASTS .004f
#endif
constexpr int IN = 428, H1 = WIDE, H2 = 32; constexpr float LAST = LASTS, POINTS = .8f;
using Rng = std::mt19937;
struct Net {float w1[IN][H1], b1[H1], w2[H2][H1], b2[H2], w3[H2], b3;};
constexpr int NP = sizeof(Net) / 4;
// what it sees: each piece on its square, the red square, the blocks to come and how soon, and the squares each side hits
inline int look(const Board& b, const Puzzle& p, int c, short* f) {
  int n = 0, goal = p.goal; bool hw[20]{}, hb[20]{};
  for (int s = 0; s < 20; s++) {int t = b[s]; if (!t) continue; f[n++] = (t <= LEDGE ? 0 : t - 2) * 20 + s; if (t == BK) goal = s; if (t <= LEDGE) continue;
    if (t == PAWN) {if (s >= 4) for (int d : {-1, 1}) if (s % 4 + d >= 0 && s % 4 + d < 4) hw[s - 4 + d] = true;} else reach(b, s, kindOf(t), [&](int q) {(white(t) ? hw : hb)[q] = true;});}
  if (goal >= 0) f[n++] = 240 + goal;
  for (auto& r : p.rise) if (int d = r[1] - c; d > 0) f[n++] = 260 + r[0] * 4 + (d == 1 ? 0 : d == 2 ? 1 : d <= 4 ? 2 : 3);
  for (int s = 0; s < 20; s++) {if (hw[s]) f[n++] = 340 + s; if (hb[s]) f[n++] = 360 + s;}
  // what is gone so far and what there was: a win's worth hangs on both (until 25 Dec it saw neither, and what a win cost was set
  // against white's points alone, so one that left black's pieces standing scored worse than losing: 32 of the 280)
  int w = p.full; for (int s = 0; s < 20; s++) if (white(b[s])) w -= PTS[b[s]]; f[n++] = 380 + std::clamp(w, 0, 23); f[n++] = 404 + std::min(p.all / 2, 23);
  return n;
}
struct Pass {short f[96]; int n; float a[H1], h[H2], y;};
inline float run(const Net& N, Pass& P) {
  memcpy(P.a, N.b1, sizeof P.a); for (int i = 0; i < P.n; i++) {const float* w = N.w1[P.f[i]]; for (int k = 0; k < H1; k++) P.a[k] += w[k];}
  for (int k = 0; k < H1; k++) P.a[k] = P.a[k] > 0 ? P.a[k] : 0; float z = N.b3;
  for (int j = 0; j < H2; j++) {float s = N.b2[j]; for (int k = 0; k < H1; k++) s += N.w2[j][k] * P.a[k]; P.h[j] = s > 0 ? s : 0; z += N.w3[j] * P.h[j];}
  return P.y = 1 / (1 + std::exp(-z));
}
inline float judge(const Net& N, const Board& b, const Puzzle& p, int c) {Pass P; P.n = look(b, p, c, P.f); return run(N, P);}
// the search. ours: white to move, the least black can be held to; theirs: black to answer, the most it can get. A move of white's and its answer is one of depth
struct Search {
  const Net& N; const Puzzle& p; long nodes = 0;
  static float back(float v) {return (v - LAST) / (1 - LAST);}   // a bound before the move's own little worth is added; without it, answers a move apart got mixed up
  float ours(const Board& b, int c, int d, float lo, float hi, Move* mv = nullptr) {
    if (d == 0) {nodes++; return judge(N, b, p, c);}
    std::vector<Move> ms; whiteMoves(b, ms); float best = 1; bool any = false;
    std::vector<Board> tmp; std::vector<std::pair<int, Move>> o; for (Move m : ms) o.push_back({-PTS[b[m.to]] * 10 - (b[m.from] == PAWN || b[m.from] == RED), m}); std::stable_sort(o.begin(), o.end(), [](auto& x, auto& y) {return x.first < y.first;});
    for (auto& [k, m] : o) {
      Board a = play(b, m); float v;
      if (won(a, p, tmp)) v = POINTS * shortfall(a, p) / p.all; else {raiseBlocks(a, p, c + 1); v = heroAlive(a) ? theirs(a, c + 1, d - 1, back(lo), back(best)) : 1;}
      v += LAST * (1 - v); if (v < best || !any) {best = v; any = true; if (mv) *mv = m;} if (best <= lo) break;
    }
    return best;
  }
  float theirs(const Board& a, int c, int d, float lo, float hi, Board* to = nullptr) {
    std::vector<Board> as; blackAnswers(a, p.king, as); if (as.empty()) return 1; for (auto& r : as) if (!heroAlive(r)) {if (to) *to = r; return 1;}
    std::vector<std::pair<float, int>> o; if (d > 0) {for (size_t i = 0; i < as.size(); i++) o.push_back({-judge(N, as[i], p, c), (int)i}); std::sort(o.begin(), o.end());} else for (size_t i = 0; i < as.size(); i++) o.push_back({0, (int)i});
    float best = -1; for (auto& [k, i] : o) {float v = ours(as[i], c, d, std::max(lo, best), hi); if (v > best) {best = v; if (to) *to = as[i];} if (best >= hi) break;}
    return best;
  }
};
struct Lesson {short f[96]; int n; float y;};
// the board looked at in a mirror is the same game, left for right
struct Mirror {short m[IN]; Mirror() {for (int i = 0; i < IN; i++) {auto sq = [](int s) {return s / 4 * 4 + 3 - s % 4;}; m[i] = i < 260 ? i / 20 * 20 + sq(i % 20) : i < 340 ? 260 + sq((i - 260) / 4) * 4 + (i - 260) % 4 : i < 360 ? 340 + sq(i - 340) : 360 + sq(i - 360);}}};
inline const Mirror MIR;
// a board nobody made, so it learns the game and not these puzzles: one of them with its pieces moved about, some gone,
// some new, a stone shifted. Most can't be won, or can't be lost, and that too is worth knowing
Puzzle shuffle(const Puzzle& q, Rng& g) {
  Puzzle p = q; auto& b = p.start; auto free = [&](bool top) {for (int t = 0; t < 40; t++) {int s = g() % (top ? 16 : 20); if (b[s] == E && s != p.goal) return s;} return -1;};
  int n = 1 + g() % 4; for (int k = 0; k < n; k++) {int s = g() % 20, d = free(true); if (b[s] == LEDGE || d < 0) continue; uint8_t t = b[s];
    switch (g() % 5) {case 0: case 1: if (t > LEDGE && !(t == PAWN && d < 4)) b[s] = E, b[d] = t; break; case 2: if (t > PAWN && t != BK) b[s] = E; break;
      case 3: {const uint8_t K[9] = {WR, WB, WN, WQ, BR, BB, BN, BQ, PAWN}; int z = g() % 9; if ((z == 3 || z == 7) && g() % 3) z--; if (K[z] != PAWN || d >= 4) b[d] = K[z]; break;} case 4: if (t == STONE) b[s] = E, b[d] = STONE; else if (g() % 2) b[d] = STONE; break;}}
  std::vector<Board> tmp; if (!heroAlive(b) || won(b, p, tmp) || (p.king && checked(b))) return q; p.full = p.all = 0; for (auto t : b) {if (white(t)) p.full += PTS[t]; if (white(t) || black(t)) p.all += PTS[t];} return p;
}
// a game against itself, some of its moves at random so it sees what it wouldn't choose; every position's worth is its
// search's, a move deeper, half of it what the game went on to show
void playOne(const Net& N, const Puzzle& p, Rng& g, std::vector<Lesson>& out, float deep) {
  auto U = [&] {return g() / 4294967296.f;}; Board b = p.start; std::vector<Move> ms; std::vector<Board> as, tmp; int wild = U() < .5f ? g() % 12 : 0; float e = U() < .5f ? .05f : .25f;
  struct Step {Lesson l; float v; bool true_;}; std::vector<Step> run_; float end = 1; bool over = false;
  for (int c = 0; c < 45 && !over; c++) {
    whiteMoves(b, ms); if (ms.empty()) break; bool rnd = c < wild || U() < e; Move m; Step s; s.l.n = look(b, p, c, s.l.f); Search q{N, p};
    if (c >= wild) {s.v = q.ours(b, c, U() < deep ? 2 : 1, 0, 1, &m); s.true_ = !rnd; run_.push_back(s);} if (rnd) m = ms[g() % ms.size()];
    Board a = play(b, m); if (won(a, p, tmp)) {end = POINTS * shortfall(a, p) / p.all; over = true; break;}
    raiseBlocks(a, p, c + 1); if (!heroAlive(a)) {over = true; break;} blackAnswers(a, p.king, as); if (as.empty()) {over = true; break;}
    bool r2 = c < wild || U() < e; if (r2) {b = as[g() % as.size()]; if (!run_.empty()) run_.back().true_ = false;} else q.theirs(a, c + 1, 0, 0, 2, &b);
    if (!heroAlive(b)) {over = true; break;}
  }
  float next = -1; if (over) next = end; for (int i = (int)run_.size() - 1; i >= 0; i--) {auto& s = run_[i]; float y = s.v; if (s.true_ && next >= 0) y = .5f * s.v + .5f * (next + LAST * (1 - next)); s.l.y = y; out.push_back(s.l); next = y;}
}
struct Adam {std::vector<float> m = std::vector<float>(NP), v = std::vector<float>(NP); long t = 0;};
void study(Net& N, Adam& A, const std::vector<Lesson>& book, int batches, float lr, Rng& g) {
  const int B = 1024, T = omp_get_max_threads(); std::vector<std::vector<float>> G(T, std::vector<float>(NP)); std::vector<int> ix(B);
  for (int b = 0; b < batches; b++) {
    for (int& i : ix) i = g() % book.size();
#pragma omp parallel num_threads(T)
    {auto& gr = G[omp_get_thread_num()]; std::fill(gr.begin(), gr.end(), 0.f); Net& D = *(Net*)gr.data(); Pass P;
#pragma omp for schedule(static)
      for (int i = 0; i < B; i++) {const Lesson& l = book[ix[i]]; P.n = l.n; if ((ix[i] ^ b) & 1) memcpy(P.f, l.f, l.n * 2); else for (int q = 0; q < l.n; q++) P.f[q] = MIR.m[l.f[q]]; float d = run(N, P) - l.y, e1[H1]{}; D.b3 += d;
        for (int j = 0; j < H2; j++) if (P.h[j] > 0) {float e = d * N.w3[j]; D.w3[j] += d * P.h[j]; D.b2[j] += e; for (int k = 0; k < H1; k++) {D.w2[j][k] += e * P.a[k]; e1[k] += e * N.w2[j][k];}}
        for (int k = 0; k < H1; k++) if (P.a[k] <= 0) e1[k] = 0; for (int k = 0; k < H1; k++) D.b1[k] += e1[k]; for (int q = 0; q < P.n; q++) for (int k = 0; k < H1; k++) D.w1[P.f[q]][k] += e1[k];}
    }
    A.t++; float* w = (float*)&N; float c1 = 1 - std::pow(.9f, (float)A.t), c2 = 1 - std::pow(.999f, (float)A.t);
#pragma omp parallel for schedule(static)
    for (int i = 0; i < NP; i++) {float s = 0; for (auto& gr : G) s += gr[i]; s /= B; A.m[i] = .9f * A.m[i] + .1f * s; A.v[i] = .999f * A.v[i] + .001f * s * s; w[i] -= lr * (A.m[i] / c1 / (std::sqrt(A.v[i] / c2) + 1e-7f) + 1e-5f * w[i]);}
  }
}
// the exam: positions where black's answers are not all as good, from games played well and badly, and the answers that are best
struct Question {int p, c; Board a; std::vector<Board> good, fair; bool hold, seen;};
std::vector<Question> exam(const std::vector<Puzzle>& P) {
  std::vector<std::vector<Question>> all(P.size());
#pragma omp parallel for schedule(dynamic, 1)
  for (size_t i = 0; i < P.size(); i++) {
    int k = P[i].id % 5; if (k > 1) continue; const Puzzle& p = P[i]; Rng g(p.id * 77); auto S = solve(p); Table had; std::vector<Move> ms; std::vector<Board> as, tmp; int h = 0;
    for (int q = 0; q < 400 && all[i].size() < 60; q++) {Board b = p.start;
      for (int c = 0; c < 30; c++) {whiteMoves(b, ms); if (ms.empty()) break; Move bm = ms[g() % ms.size()];
        if (g() % 10 < 7) {int bv = NEVER + 1; for (Move m : ms) {Board a = play(b, m); int v = 0; if (won(a, p, tmp)) v = shortfall(a, p) * 1000 + 1; else {raiseBlocks(a, p, c + 1); blackAnswers(a, p.king, as); if (!heroAlive(a) || as.empty()) v = NEVER; for (auto& r : as) if (v < NEVER) v = heroAlive(r) ? std::max(v, S.cost[S.id(r, c + 1)]) : NEVER;} if (v < bv) {bv = v; bm = m;}}}
        Board a = play(b, bm); if (won(a, p, tmp)) break; raiseBlocks(a, p, c + 1); if (!heroAlive(a)) break; blackAnswers(a, p.king, as); if (as.empty()) break; bool dead = false; for (auto& r : as) dead |= !heroAlive(r); if (dead) break;
        int top = -1, low = NEVER + 1; for (auto& r : as) {int v = S.cost[S.id(r, c + 1)]; top = std::max(top, v); low = std::min(low, v);}
        Key ky = keyOf(a, std::min(c + 1, p.last)); if (low < top && had.find(ky) < 0 && all[i].size() < 60) {had.add(ky, h++); Question Q{(int)i, c + 1, a, {}, {}, top == NEVER, k == 1}; for (auto& r : as) {int v = S.cost[S.id(r, c + 1)]; if (v == top) Q.good.push_back(r); if (v / 1000 == top / 1000) Q.fair.push_back(r);} all[i].push_back(Q);}
        if (g() % 10 < 7) {std::vector<Board> best; for (auto& r : as) if (S.cost[S.id(r, c + 1)] == top) best.push_back(r); b = best[g() % best.size()];} else b = as[g() % as.size()];}}
  }
  std::vector<Question> o; for (auto& v : all) for (auto& q : v) o.push_back(q); return o;
}
struct Mark {int n = 0, ok = 0, holds = 0, held = 0, fair = 0;};
std::array<Mark, 2> grade(const Net& N, const std::vector<Puzzle>& P, const std::vector<Question>& X, int depth, int every = 1) {
  std::array<Mark, 2> M; int n0 = 0, k0 = 0, h0 = 0, d0 = 0, n1 = 0, k1 = 0, h1 = 0, d1 = 0, f0 = 0, f1 = 0;
#pragma omp parallel for schedule(dynamic, 8) reduction(+ : f0, f1, n0, k0, h0, d0, n1, k1, h1, d1)
  for (size_t i = 0; i < X.size(); i += every) {auto& q = X[i]; Search s{N, P[q.p]}; Board r{}; s.theirs(q.a, q.c, depth, 0, 2, &r); bool ok = std::find(q.good.begin(), q.good.end(), r) != q.good.end(); bool fr = std::find(q.fair.begin(), q.fair.end(), r) != q.fair.end(); (q.seen ? f1 : f0) += fr; if (q.seen) n1++, k1 += ok, h1 += q.hold, d1 += q.hold && ok; else n0++, k0 += ok, h0 += q.hold, d0 += q.hold && ok;}
  return {Mark{n0, k0, h0, d0, f0}, Mark{n1, k1, h1, d1, f1}};
}
#ifndef NOMAIN
int main(int argc, char** v) {
  auto P = load(v[1]); float secs = atof(v[2]); std::string out = v[3]; auto t0 = std::chrono::steady_clock::now(); auto el = [&] {return std::chrono::duration<float>(std::chrono::steady_clock::now() - t0).count();};
  auto X = exam(P); const std::string L = ".#_*@QRBNqrbnk"; auto str = [&](const Board& b) {std::string s; for (auto t : b) s += L[t]; return s;};
  {std::ofstream f(out + ".exam"); for (auto& q : X) {f << P[q.p].id << ' ' << q.c << ' ' << q.hold << ' ' << q.seen << ' ' << str(q.a); for (auto& g : q.good) f << ' ' << str(g); f << '\n';}}
  if (argc > 5) {   // learn <puzzles.txt> 0 <out> <net> <depth> [every]: a finished version graded, looking that many moves ahead
    static Net G; std::ifstream f(v[4], std::ios::binary); f.read((char*)&G, sizeof G); float t = el(); int every = argc > 6 ? atoi(v[6]) : 1; auto m = grade(G, P, X, atoi(v[5]), every);
    for (int i = 0; i < 2; i++) printf("%s: best %.1f, points right %.1f, holds kept %.1f of %d\n", i ? "its own puzzles" : "new puzzles", 100. * m[i].ok / m[i].n, 100. * m[i].fair / m[i].n, 100. * m[i].held / m[i].holds, m[i].n);
    printf("%.1f ms a move\n", (el() - t) * 1000 * omp_get_max_threads() / (m[0].n + m[1].n)); return 0;}
  printf("exam %zu questions, %.0f s\n", X.size(), el()); std::vector<const Puzzle*> school; for (auto& p : P) if (p.id % 5) school.push_back(&p);
  static Net N; Rng g(7); {std::normal_distribution<float> z; float* w = (float*)&N; for (int i = 0; i < NP; i++) w[i] = 0; for (auto& r : N.w1) for (float& x : r) x = z(g) * .12f; for (auto& r : N.w2) for (float& x : r) x = z(g) * .15f; for (float& x : N.w3) x = z(g) * .1f;}
  if (argc > 4) {std::ifstream f(v[4], std::ios::binary); f.read((char*)&N, sizeof N);}
  Adam A; std::vector<Lesson> book; size_t at = 0; const size_t CAP = 3000000; int T = omp_get_max_threads(); std::vector<Rng> gs; for (int i = 0; i < T; i++) gs.emplace_back(100 + i + (argc > 4 ? 999 : 0));
  auto show = [&](int n) {auto a = grade(N, P, X, 0), b = grade(N, P, X, 1, 2); auto pc = [](int x, int y) {return 100. * x / y;}; printf("gen %3d %4.0f s | new puzzles: glance %.1f search %.1f, points right %.1f, holds kept %.1f | its own: glance %.1f search %.1f, points %.1f\n", n, el(), pc(a[0].ok, a[0].n), pc(b[0].ok, b[0].n), pc(b[0].fair, b[0].n), pc(b[0].held, b[0].holds), pc(a[1].ok, a[1].n), pc(b[1].ok, b[1].n), pc(b[1].fair, b[1].n)); fflush(stdout);};
  show(0); int gen = 1;
  for (; el() < secs; gen++) {
    std::vector<std::vector<Lesson>> got(T); const float done = el() / secs, deep = done < .15f ? 0 : .25f;
#pragma omp parallel
    {int t = omp_get_thread_num(); while (got[t].size() < 160000u / T) {const Puzzle& q = *school[gs[t]() % school.size()]; if (gs[t]() % 100 < 25) playOne(N, shuffle(q, gs[t]), gs[t], got[t], deep); else playOne(N, q, gs[t], got[t], deep);}}
    for (auto& w : got) for (auto& l : w) if (book.size() < CAP) book.push_back(l); else {book[at] = l; at = (at + 1) % CAP;}
    float f = el() / secs; study(N, A, book, 600, f < .4f ? 1e-3f : f < .7f ? 3e-4f : f < .9f ? 1e-4f : 3e-5f, g);
    if (gen == 1 || gen == 3 || gen % 25 == 0) {show(gen); std::ofstream o(out + ".net", std::ios::binary); o.write((char*)&N, sizeof N);}
  }
  show(gen); std::ofstream o(out + ".net", std::ios::binary); o.write((char*)&N, sizeof N);
}
#endif
