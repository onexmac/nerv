// The puzzle duo (Marcos, 24 Dec: "have another duo doing the same with the puzzles, trying to beat each other to see if
// black can surprise white"). Every puzzle is a forced win, so against perfect play black has nothing: what is left to it is
// to be hard to read. White here is a person: it sees its move and black's answer ("casual") or one move more ("careful"),
// weighs the pieces and how near the pawn is, finds a win it can force in 3 moves (5 when careful), and errs a little. Black plays three ways: as the app does now (the answers that
// cost white most, then the fewest good replies), tricky (only among answers that cost white as much, but the ones people
// went wrong against), and free (any answer at all). Then white learns too, trying again and remembering, while black changes its
// answers: how many tries until white has it.
//   g++ -O3 -march=native -std=c++20 -fopenmp surprise.cpp -o surprise && ./surprise <puzzles.txt> <out> [games to learn from] [k/N]
#include "rules.hpp"
#include <cmath>
#include <omp.h>
#include <random>
#include <unordered_map>
struct KeyHash {size_t operator()(const Key& q) const {return Table::h(q);}};
using Rng = std::minstd_rand; double U(Rng& g) {return std::uniform_real_distribution<double>(1e-6, 1 - 1e-6)(g);}
float like(const Board& b) {float v = 0, h = 0; bool hero = false; for (int i = 0; i < 20; i++) {int t = b[i]; if (white(t)) v += PTS[t]; else if (black(t)) v -= PTS[t]; if (t == PAWN) h = std::max(h, (4 - i / 4) * .5f), hero = true; if (t == RED) h = 5, hero = true;} return hero ? v + h : -50;}
struct Seen {std::vector<Move> m; std::vector<float> v;};   // a position's moves and how each looks to a person
struct Say {std::vector<Board> r; std::vector<int> n; std::vector<double> w; std::vector<int> cost; int best = 0, all = 0; std::vector<char> tied;};   // black's answers and how each has done
struct Mem {std::vector<int> n; std::vector<double> w; int all = 0;};
using Way = std::unordered_map<Key, Say, KeyHash>;
int SIGHT[2] = {3, 5};   // a win it can force in this many moves or fewer, it finds, whatever black answers
struct Duel {
  const Puzzle& p; Solved S; std::unordered_map<Key, Seen, KeyHash> eye[2]; std::vector<Board> tmp;
  Duel(const Puzzle& q) : p(q), S(solve(q)) {}
  int lvl(int c) const {return std::min(c, p.last);}
  // white's move made: 1 it has won, 0 black to answer; the blocks risen
  bool after(const Board& b, Move m, int c, Board& a) {a = play(b, m); if (won(a, p, tmp)) return true; raiseBlocks(a, p, c + 1); return false;}
  float see(const Board& b, int c, int d, float cut) {   // the best white can hope for, as far as it looks
    std::vector<Move> ms; whiteMoves(b, ms); float top = -60; std::vector<Board> as; for (Move m : ms) {Board a; if (after(b, m, c, a)) return 60; float low = reply(a, c + 1, d, top, as); if (low > top) top = low; if (top >= cut) break;} return top;}
  float reply(const Board& a, int c, int d, float top, std::vector<Board>& as) {if (!heroAlive(a)) return -50; blackAnswers(a, p.king, as); if (as.empty()) return -50; float low = 99; auto mine = as; for (auto& r : mine) {float v = d > 1 && heroAlive(r) ? see(r, c, d - 1, low) : like(r); if (v < low) low = v; if (low <= top) break;} return low;}
  Seen& look(const Board& b, int c, int d) {auto [it, fresh] = eye[d - 1].try_emplace(keyOf(b, lvl(c))); if (fresh) {Seen& s = it->second; whiteMoves(b, s.m); std::vector<Board> as; for (Move m : s.m) {Board a; if (after(b, m, c, a)) {s.v.push_back(60); continue;} float x = reply(a, c + 1, d, -99, as); int far = 0; if (heroAlive(a)) {blackAnswers(a, p.king, as); if (as.empty()) far = NEVER; for (auto& r : as) {int i = heroAlive(r) ? S.id(r, c + 1) : -1; far = std::max(far, i < 0 ? NEVER : S.fast[i]);}} else far = NEVER; s.v.push_back(far < SIGHT[d - 1] ? 50 - far : x);}} return it->second;}
  int costOf(const Board& r, int c) const {if (!heroAlive(r)) return NEVER + 1; int i = S.id(r, c); return i < 0 ? NEVER : S.cost[i];}
  Say& says(Way& W, const Board& a, int c) {   // c: white's moves made
    auto [it, fresh] = W.try_emplace(keyOf(a, lvl(c))); Say& s = it->second; if (!fresh) return s; blackAnswers(a, p.king, s.r); int top = -1; for (auto& r : s.r) s.cost.push_back(costOf(r, c)), top = std::max(top, s.cost.back()); s.n.assign(s.r.size(), 0); s.w.assign(s.r.size(), 0); s.tied.assign(s.r.size(), 0);
    int k = -1, bk = 0, bf = 0; for (size_t i = 0; i < s.r.size(); i++) {if (s.cost[i] != top) continue; s.tied[i] = 1; if (top >= NEVER) {float x = like(s.r[i]); if (k < 0 || x < bf) k = i, bf = x; continue;}
      int id = S.id(s.r[i], c), keeps = 0; std::vector<Move> ms; whiteMoves(s.r[i], ms); for (Move m : ms) {Board x; int v; if (after(s.r[i], m, c, x)) v = shortfall(x, p) * 1000 + 1; else {std::vector<Board> as; if (!heroAlive(x)) continue; blackAnswers(x, p.king, as); if (as.empty()) continue; v = 0; for (auto& q : as) v = std::max(v, costOf(q, c + 1)); if (v < NEVER) v++;} keeps += v <= s.cost[i];}
      if (k < 0 || keeps < bk || (keeps == bk && S.fast[id] > bf)) k = i, bk = keeps, bf = S.fast[id];}
    s.best = std::max(0, k); return s;}
  // black's answer: how 0 as now, 1 among the equal ones, 2 any; learn: still trying things out
  int answer(Say& s, int how, bool learn, Rng& g) {
    if (!how || s.r.size() == 1) return s.best; if (!learn) {int k = s.best; double b = -1; for (size_t i = 0; i < s.r.size(); i++) if ((how == 2 || s.tied[i]) && s.n[i] >= 8 && s.w[i] / s.n[i] > b) b = s.w[i] / s.n[i], k = i; return k;}
    double b = -1; int k = 0; for (size_t i = 0; i < s.r.size(); i++) {if (how == 1 && !s.tied[i]) continue; double q = (s.w[i] + (s.tied[i] ? .6 : .4)) / (s.n[i] + 1.) + .25 * std::sqrt(std::log(s.all + 2.) / (s.n[i] + 1.)) + .001 * U(g); if (q > b) b = q, k = i;} return k;}
  // one game. d: how far white looks; memory: what it remembers of its own tries. White's score: 0 failed, else 1; moves and points come back too
  int game(Way& W, int how, bool learn, int d, double noise, Rng& g, std::unordered_map<Key, Mem, KeyHash>* memory, int& moves, int& pts, std::vector<int>* told = nullptr) {
    Board b = p.start; std::vector<std::pair<Say*, int>> path; std::vector<std::pair<Mem*, int>> mine; int win = 0; pts = 0; int c = 0; std::unordered_map<Key, int, KeyHash> been;
    for (; c < 30;) {Seen& s = look(b, c, d); if (s.m.empty()) break; int k = 0; double top = -1e9; Mem* m = nullptr; if (memory) {m = &(*memory)[keyOf(b, lvl(c))]; if (m->n.empty()) m->n.assign(s.m.size(), 0), m->w.assign(s.m.size(), 0);}
      if (m && m->all > 0) {for (size_t i = 0; i < s.m.size(); i++) {double q = (m->w[i] + .5 / (1 + std::exp(-s.v[i] / 3))) / (m->n[i] + 1.) + .25 * std::sqrt(std::log(m->all + 1.) / (m->n[i] + 1.)); if (q > top) top = q, k = i;}}
      else for (size_t i = 0; i < s.m.size(); i++) {double v = s.v[i] >= 40 ? 1e6 + s.v[i] : s.v[i] - noise * std::log(-std::log(U(g))); if (v < 1e5) {auto z = been.find(keyOf(play(b, s.m[i]), 0)); if (z != been.end()) v -= 1.5 * z->second;} if (v > top) top = v, k = i;}
      if (m) mine.push_back({m, k}); been[keyOf(play(b, s.m[k]), 0)]++; Board a; bool w = after(b, s.m[k], c, a); c++; if (w) {win = 1; pts = shortfall(a, p); break;} if (!heroAlive(a)) break;
      Say& y = says(W, a, c); if (y.r.empty()) break; int j = answer(y, how, learn, g); path.push_back({&y, j}); if (told) told->push_back(s.m[k].from * 100 + s.m[k].to), told->push_back(j); b = y.r[j]; if (!heroAlive(b)) break;}
    moves = c; double r = win ? .25 * std::min(1., pts / 12.) + .05 * std::min(1., c / 12.) : 1; if (learn) for (auto [y, j] : path) y->n[j]++, y->all++, y->w[j] += r; for (auto [m, k] : mine) m->n[k]++, m->all++, m->w[k] += win; return win;}
};
std::string sq(int s) {return std::string(1, "abcd"[s % 4]) + char('5' - s / 4);}
int main(int n, char** v) {
  auto P = load(v[1]); int L = n > 3 ? atoi(v[3]) : 4000, k0 = 0, N = 1; if (n > 4) sscanf(v[4], "%d/%d", &k0, &N); std::vector<std::string> out(P.size()); const int E = 1000;
#pragma omp parallel for schedule(dynamic, 1)
  for (size_t i = 0; i < P.size(); i++) {if ((int)i % N != k0) continue; Duel D(P[i]); Rng g(i * 31 + 5); int mv, pt; std::ostringstream o; o << "{\"i\":" << P[i].id << ",\"set\":" << P[i].set << ",\"sure\":" << (D.S.cost[0] < NEVER) << ",\"par\":" << D.S.cost[0] % 1000 << ",\"fast\":" << D.S.fast[0];
    Way W[3]; for (int how = 0; how < 3; how++) {if (how) for (int k = 0; k < L; k++) D.game(W[how], how, true, 1 + k % 2, k % 3 ? .7 : 1.4, g, nullptr, mv, pt);
      o << ",\"" << (how == 0 ? "now" : how == 1 ? "tricky" : "free") << "\":["; for (int d = 1; d < 3; d++) {int w = 0; double ms = 0, ps = 0; for (int k = 0; k < E; k++) {int x = D.game(W[how], how, false, d, .7, g, nullptr, mv, pt); w += x; if (x) ms += mv, ps += pt;} o << (d > 1 ? "," : "") << w << "," << (w ? int(100 * ms / w) / 100. : 0) << "," << (w ? int(100 * ps / w) / 100. : 0);} o << "]";}
    // both learning: white tries again and remembers, black changes its answers
    {Way B; std::unordered_map<Key, Mem, KeyHash> M; std::vector<int> r; int last = 0, crack = -1; const int L = 6000; for (int k = 0; k < L; k++) {int x = D.game(B, 2, true, 2, .7, g, &M, mv, pt); r.push_back(x); last += x; if (k >= 50) last -= r[k - 50]; if (crack < 0 && k >= 49 && last >= 45) crack = k - 49;} int a = 0, z = 0; for (int k = 0; k < 50; k++) a += r[k]; for (int k = L - 200; k < L; k++) z += r[k]; o << ",\"duel\":[" << a * 2 << "," << z / 2 << "," << crack << "]";}
    // where the tricky answer isn't the one of now: how often white got through each, on the first moves
    o << ",\"finds\":["; int put = 0; for (int how = 1; how < 3; how++) for (auto& [key, y] : W[how]) {if (y.all < L / 25) continue; int k = D.answer(y, how, false, g); if (k == y.best || y.n[y.best] < 15 || y.n[k] < 30) continue; double a = y.w[y.best] / y.n[y.best], b = y.w[k] / y.n[k]; if (b - a < .08) continue; Board from{}; for (int s = 0; s < 10; s++) from[9 - s] = key.a >> 4 * s & 15, from[19 - s] = key.b >> 4 * s & 15; auto text = [](const Board& b) {std::string s; for (auto t : b) s += ".#_*@QRBNqrbnk"[t]; return s;};
        o << (put++ ? "," : "") << "[" << how << "," << y.all << ",\"" << text(from) << "\",\"" << text(y.r[y.best]) << "\",\"" << text(y.r[k]) << "\"," << int(a * 100) << "," << int(b * 100) << "," << y.cost[y.best] << "," << y.cost[k] << "]";} o << "]}"; out[i] = o.str();
#pragma omp critical
    {static int done = 0; if (++done % 20 == 0) fprintf(stderr, "%d\n", done);}}
  std::ofstream f(v[2]); for (auto& s : out) if (s.size()) f << s << "\n";
}
