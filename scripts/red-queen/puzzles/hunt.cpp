// A native search for new puzzles: random boards and boards from seeds.txt walked uphill, each solved whole with
// redfish/rules.hpp (a guarded red square is not a win). Hundreds of times faster than evolve.mjs, and only a first sieve:
// solve what it finds again with redfish.mjs, against the theme's own rule (themes.mjs ok) and twins.mjs.
//   g++ -std=c++20 -O3 -march=native -o hunt scripts/red-queen/puzzles/hunt.cpp
//   ./hunt <theme> <seconds> <seeds.txt> <rest.txt> <out.txt> <cap> <shortest> <longest> <random seed>
// seeds, rest: one 20-character board a line; rest is what a new board must stay four squares from, mirrored or not. cap: the
// most positions a board may have. out, a line a board: board, goal, moves, moves with one winning choice, narrowness,
// positions, the signs below.
// A board is kept when it is in the asked length, its win has the theme's sign, its first best move needn't be a capture, no
// black piece is boxed in, every white piece taken off (or made stone) makes the win longer or impossible, and every black
// piece taken off makes it shorter.
#include "../redfish/rules.hpp"
#include <chrono>
#include <cmath>
#include <functional>
#include <map>
#include <random>
#include <set>
using std::string; using std::vector;
const string L = ".#_*@QRBNqrbnk";
struct Look {int fast = 0, only = 0, N = 0, helpers = 0, queen = 0; double nar = 0; bool takes = false, allTaken = false, pawnLost = false, offer = false, exchange = false, rookOffer = false;};
using Ledges = vector<std::pair<string, int>>; using Sign = std::function<bool(const Look&)>;
struct Theme {string id, w, b; int s0, s1; Ledges ledge; Sign sign; double bonus = 3; bool king = false;};   // w, b: the sets of pieces it may have, "-" for none
const Ledges L1{{"*.__", 17}, {".*__", 16}, {"*_._", 18}}, L2{{"*.*_", 17}}, L3{{"*.**", 17}}, LK{{"____", -1}};
const Sign any = [](const Look&) {return true;}, all = [](const Look& o) {return o.allTaken;};
const vector<Theme> THEMES{   // the pieces and stones as themes.mjs has them
  {"only-move", "NR BN N B R", "b r n", 3, 6, L1, any},
  {"brilliancy", "NQ NNR QR BNR", "bnr bq qr nq", 3, 6, L1, [](const Look& o) {return o.offer && o.only >= .4 * o.fast;}},
  {"candidates", "BR NR BNR Q BN", "nq q nr bn br", 3, 6, L2, all},
  {"reykjavik", "BN NR Q BR", "q nr bn br", 3, 6, L3, [](const Look& o) {return o.pawnLost;}, 5},
  {"knight-hunt", "BR Q RR", "nn", 3, 5, L1, all},
  {"hunt", "R Q N B", "bn br nr nn", 4, 6, L1, all},
  {"shield-wall", "BN NR BR", "q b r", 3, 5, L1, [](const Look& o) {return o.helpers >= 2;}},
  {"black-queen", "BN NR BR", "q", 3, 5, L1, any},
  {"queens-road", "N BN R B", "nr br q", 4, 6, L1, [](const Look& o) {return o.queen >= 2;}},
  {"three-heirs", "N BN NR B R", "br r nn n b", 3, 6, L3, any},
  {"clean-mate", "R N B NR", "b n -", 3, 6, LK, any, 0, true},
  {"exchange-sac", "NR NRR BNR BR", "b nr bn nn n", 3, 6, L1, [](const Look& o) {return o.exchange;}, 5},
  {"rook-offered", "NR NRR BNR BR", "b nr bn nn n", 3, 6, L1, [](const Look& o) {return o.rookOffer;}, 5},   // exchange-sac's next best: a rook put where black can take it, taken or not
};
bool isW(char c) {return c && strchr("RNBQ", c);}
bool isB(char c) {return c && strchr("rnbq", c);}
bool dot(char c) {return c == '.';}
bool stone(char c) {return c == '#';}
string flip(const string& s) {string o = s; for (int i = 0; i < 20; i++) o[i] = s[i - i % 4 + 3 - i % 4]; return o;}
int off(const string& a, const string& b) {int k = 0; for (int i = 0; i < 20; i++) k += a[i] != b[i]; return k;}
Puzzle make(const string& s, int goal, bool king) {Puzzle p; p.goal = goal; p.king = king; for (int i = 0; i < 20; i++) {p.start[i] = L.find(s[i]); if (white(p.start[i])) p.full += PTS[p.start[i]];} return p;}
bool boxed(const string& s) {   // a black piece with nowhere to go
  Board b; for (int i = 0; i < 20; i++) b[i] = L.find(s[i]);
  for (int i = 0; i < 16; i++) if (isB(s[i])) {bool out = false; reach(b, i, kindOf(b[i]), [&](int q) {out |= b[q] == E || white(b[q]);}); if (!out) return true;}
  return false;
}
// solve it whole, then walk one fastest win against the longest defence and note what happens on the way. N -1: over the cap
bool look(const string& s, int goal, bool king, size_t cap, Look& o) {
  Puzzle p = make(s, goal, king); if (king && checked(p.start)) return false;
  Solved S = solve(p, cap); if (S.fast.empty()) {o.N = -1; return false;}
  o.N = S.pos.size(); if (S.fast[0] >= NEVER) return false; o.fast = S.fast[0];
  // black as redfish.mjs plays it: the longest defence, then the red square guarded, then the most points kept, white after
  // the fewest lost. ends(j): the points short that the fastest win from j comes to
  std::map<int, int> memo; vector<Board> tmp;
  auto options = [&](const Board& a, int d) {   // the answers that hold out d - 1 more moves; none when the move isn't a fastest one
    vector<Board> as, o; blackAnswers(a, king, as); if (!heroAlive(a)) return o;
    for (auto& x : as) {int f = heroAlive(x) ? S.fast[S.id(x, 0)] : NEVER; if (f >= d) return vector<Board>(); if (f == d - 1) o.push_back(x);} return o;
  };
  std::function<int(const Board&)> ends = [&](const Board& x) {
    int j = S.id(x, 0), d = S.fast[j], best = NEVER; auto it = memo.find(j); if (it != memo.end()) return it->second;
    vector<Move> ms; whiteMoves(x, ms);
    for (Move m : ms) {Board a = play(x, m); if (won(a, p, tmp)) {if (d == 1) best = std::min(best, shortfall(a, p)); continue;} int held = -1; for (auto& r : options(a, d)) held = std::max(held, ends(r)); if (held >= 0) best = std::min(best, held);}
    return memo[j] = best;
  };
  Board b = p.start; vector<Move> ms;
  for (int d = o.fast, step = 0; d > 0; d--, step++) {
    whiteMoves(b, ms); int good = 0, least = NEVER; Move pick{}; Board next{}; bool onlyTakes = true;
    for (Move m : ms) {
      Board a = play(b, m), r = a; int cost;
      if (won(a, p, tmp)) {if (d > 1) continue; cost = shortfall(a, p);}
      else {auto as = options(a, d); if (as.empty()) continue; int top = -1; for (auto& x : as) {int k = ends(x) + (!king && guarded(x, goal) ? 1000 : 0); if (k > top) top = k, r = x;} cost = top % 1000;}
      good++; onlyTakes &= black(b[m.to]); if (cost < least) least = cost, pick = m, next = r;
    }
    if (!good) break; if (!step) o.takes = onlyTakes;
    o.nar += std::log2((double)ms.size() / good); o.only += good == 1; int t = b[pick.from]; Board a = play(b, pick);
    if (t >= WQ && t <= WN) {o.helpers++; if (b[pick.to] == E && guarded(a, pick.to)) o.offer = true, o.rookOffer |= t == WR;} o.queen += t == RED;
    b = d == 1 ? a : next;
  }
  auto count = [](const Board& x, auto f) {return (int)std::count_if(x.begin(), x.end(), f);};
  auto pawn = [](int t) {return t == PAWN || t == RED;}; auto rook = [](int t) {return t == WR;}; auto minor = [](int t) {return t == BB || t == BN;};
  o.allTaken = !count(b, [](int t) {return black(t) && t != BK;}); o.pawnLost = count(b, pawn) < count(p.start, pawn);
  o.exchange = count(b, rook) < count(p.start, rook) && count(b, minor) < count(p.start, minor); return true;
}
int main(int n, char** v) {
  const Theme* at = nullptr; for (auto& t : THEMES) if (n > 9 && t.id == v[1]) at = &t; if (!at) {puts("hunt <theme> <seconds> <seeds> <rest> <out> <cap> <shortest> <longest> <random seed>"); return 1;}
  const Theme& T = *at; double secs = atof(v[2]); size_t cap = atol(v[6]); int lo = atoi(v[7]), hi = atoi(v[8]); std::mt19937 g(atoi(v[9]));
  auto t0 = std::chrono::steady_clock::now(); auto left = [&] {return std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count() < secs;};
  auto read = [](const char* f) {vector<string> o; std::ifstream i(f); string s; while (i >> s) if (s.size() == 20) o.push_back(s); return o;};
  vector<string> seeds = read(v[3]), rest = read(v[4]); std::ofstream out(v[5], std::ios::app); std::set<string> seen;
  auto R = [&](int k) {return (int)(g() % k);}; auto from = [&](const string& s) {return s[R(s.size())];};
  auto cells = [](const string& s, auto f) {vector<int> o; for (int i = 0; i < 16; i++) if (f(s[i])) o.push_back(i); return o;}; auto one = [&](const vector<int>& c) {return c[R(c.size())];};
  auto known = [&](const string& s) {string f = flip(s); for (auto& r : rest) if (std::min(off(s, r), off(f, r)) <= 3) return true; return false;};
  auto goalOf = [&](const string& s) {for (auto& [l, q] : T.ledge) if (l == s.substr(16)) return q; return -1;};
  auto split = [](const string& t) {vector<string> o; std::istringstream i(t); string s; while (i >> s) o.push_back(s == "-" ? "" : s); return o;};
  const vector<string> ws = split(T.w), bs = split(T.b); auto letters = [](const vector<string>& v) {string o; for (auto& s : v) for (char c : s) if (o.find(c) == string::npos) o += c; return o;}; const string W = letters(ws), B = letters(bs);
  // brought to the theme's pieces and counts; "" when it can't be
  auto fit = [&](string s) {
    for (int side = 0; side < 2; side++) {   // the nearest of the theme's sets, by how many pieces have to change
      auto f = side ? isB : isW; auto have = cells(s, f); string best; int off = 99, same = 0;
      for (auto& set : side ? bs : ws) {string rest = set; for (int i : have) {auto q = rest.find(s[i]); if (q != string::npos) rest.erase(q, 1);} int k = rest.size() + have.size() - (set.size() - rest.size()); if (k < off) off = k, same = 0; if (k == off && !R(++same)) best = set;}
      string rest = best; vector<int> spare; for (int i : have) {auto q = rest.find(s[i]); if (q != string::npos) rest.erase(q, 1); else spare.push_back(i);}
      std::shuffle(rest.begin(), rest.end(), g); for (int i : spare) if (rest.size()) s[i] = rest.back(), rest.pop_back(); else s[i] = '.';
      for (char c : rest) {auto e = cells(s, dot); if (e.empty()) return string(); s[one(e)] = c;}
    }
    for (;;) {auto c = cells(s, stone), e = cells(s, dot); if ((int)c.size() > T.s1) s[one(c)] = '.'; else if ((int)c.size() < T.s0) {if (e.empty()) return string(); s[one(e)] = '#';} else break;}
    for (char t : {'*', 'k'}) {   // a king hunt has one pawn, on the two lower rows, and one king; no other board has either
      auto c = cells(s, [&](char x) {return x == t;}); int want = T.king; while ((int)c.size() > want) s[c.back()] = '.', c.pop_back();
      if (want && (c.empty() || (t == '*' && c[0] < 8))) {if (c.size()) s[c[0]] = '.'; vector<int> e; for (int i : cells(s, dot)) if (t == 'k' || i >= 8) e.push_back(i); if (e.empty()) return string(); s[one(e)] = t;}
    }
    return s;
  };
  auto fresh = [&] {
    if (seeds.size() && R(3)) {string s = seeds[R(seeds.size())], l = s.substr(16); if (R(2)) s = flip(s); s = s.substr(0, 16) + l; if (goalOf(s) < 0) s = s.substr(0, 16) + T.ledge[R(T.ledge.size())].first; return fit(s);}
    return fit(string(16, '.') + T.ledge[R(T.ledge.size())].first);
  };
  auto mutate = [&](string s) {
    for (int k = 1 + R(3); k > 0; k--) {
      int op = R(10); auto e = cells(s, dot);
      if (op < 5) {auto f = cells(s, [](char c) {return c != '.';}); if (f.size() && e.size()) std::swap(s[one(f)], s[one(e)]);}
      else if (op < 7) {auto c = cells(s, stone); if (R(2) && c.size()) s[one(c)] = '.'; else if (e.size()) s[one(e)] = '#';}
      else if (op < 8) {auto c = cells(s, [](char c) {return isW(c) || isB(c);}); if (c.size()) {int i = one(c); s[i] = from(isW(s[i]) ? W : B);}}
      else if (op < 9) {bool w = R(2); auto c = cells(s, w ? isW : isB); if (R(2) && c.size()) s[one(c)] = '.'; else if (e.size()) s[one(e)] = from(w ? W : B);}
      else s = s.substr(0, 16) + T.ledge[R(T.ledge.size())].first;
    }
    return fit(s);
  };
  auto score = [&](const Look& o) {return std::min(o.fast, hi) + .4 * o.nar - 2 * std::max(0, o.fast - hi) + (T.sign(o) ? T.bonus : 0) - (o.takes ? 4 : 0);};
  auto matters = [&](const string& s, const Look& o) {   // every piece in the game
    for (int i = 0; i < 16; i++) if (isW(s[i]) || isB(s[i])) for (char c : {'.', '#'}) {string q = s; q[i] = c; Look z; bool r = look(q, goalOf(s), T.king, cap, z); if (z.N >= 0 && (isW(s[i]) ? r && z.fast <= o.fast : r && z.fast >= o.fast)) return false;}
    return true;
  };
  long tries = 0, big = 0, none = 0, kept = 0;
  auto judge = [&](const string& s, Look& o) {if (s.empty() || boxed(s) || !seen.insert(s).second) return false; tries++; if (look(s, goalOf(s), T.king, cap, o)) return true; (o.N < 0 ? big : none)++; return false;};
  while (left()) {
    string cur; double sc = 0; while (cur.empty() && left()) {string s = fresh(); Look o; if (judge(s, o) && o.fast >= 6) cur = s, sc = score(o);}
    double best = sc; for (int stale = 0; stale < 130 && left(); stale++) {
      string s = mutate(cur); Look o; if (!judge(s, o)) continue; double x = score(o);
      if (o.fast >= lo && o.fast <= hi && !o.takes && T.sign(o) && !known(s) && matters(s, o)) {kept++; out << s << ' ' << goalOf(s) << ' ' << o.fast << ' ' << o.only << ' ' << o.nar << ' ' << o.N << ' ' << o.allTaken << o.pawnLost << o.offer << o.exchange << o.rookOffer << std::endl;}
      if (x >= sc || g() / 4294967296. < std::exp((x - sc) / .8)) cur = s, sc = x; if (x > best + .01) best = x, stale = -1;
    }
  }
  printf("%s tries %ld over the cap %ld not a win %ld kept %ld\n", v[1], tries, big, none, kept);
}
