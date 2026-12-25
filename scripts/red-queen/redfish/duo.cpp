// The puzzle duo (Marcos, 24 Dec: "have another duo doing the same with the puzzles, trying to beat each other to see if
// black can surprise white"; "Red fish white against black red fish, not some easy one. Judges and all"). Both sides are Red
// Fish: a search that stops where its network judges (learn.cpp), with no answers written down. Each has a judge, and the
// judges know: they have the puzzle's whole game solved. First the two play, thinking as long as each other. Then black's judge
// lets it try every answer at every turn, so if there is any way to surprise this white it is found, not guessed at; white's
// judge marks each move that let the win go and gives it the right one, until no answer of black's can beat it. How many
// it needs is how hard the puzzle is for a good player. What they were taught goes back into the network.
//   g++ -DWIDE=160 -DLASTS=.01f -Ofast -fno-finite-math-only -march=native -std=c++20 -fopenmp -w duo.cpp -o duo
//   duo play <puzzles.txt> <net> <looks a move> <out> [only.txt]      a line of JSON a puzzle
//   duo teach <puzzles.txt> <net> <seconds> <out>                    the judges' lessons: the network studies solved positions of boards made up, never the puzzles'
#define NOMAIN
#include "learn.cpp"
#include <map>
#include <set>
#include <unordered_map>
struct KeyHash {size_t operator()(const Key& q) const {return Table::h(q);}};
const std::string LET = ".#_*@QRBNqrbnk"; std::string text(const Board& b) {std::string s; for (auto t : b) s += LET[t]; return s;} std::string sq(int s) {return std::string(1, "abcd"[s % 4]) + char('0' + 4 - s / 4);}   // the bottom ledge is row 0
// It stops looking deeper only once nothing it stands on is a judgement: every line played to its end. It used to stop as soon as a
// look met no position new to it, which after a move or two was at once: so more looks bought nothing (181 of 280 won at 4,000, 16,000
// and 64,000 alike). OLD=1 keeps that rule, for comparing.
static const bool OLD = getenv("OLD");
static const bool FREE = getenv("FREE");   // hunt only among black's answers as good as the best, and stop at the first that surprises white
struct Head {   // Red Fish at a puzzle: both sides from one search, with a memory
  struct Slot {float v; int8_t d; uint8_t kind; uint16_t m; bool soft;};   // kind 0 exact, 1 at least, 2 at most; soft: a judgement of the network's is in it, not only games played to their end
  const Net& N; const Puzzle& p; std::unordered_map<Key, Slot, KeyHash> mw, mb; std::unordered_map<Key, float, KeyHash> seen; std::set<std::pair<uint64_t, uint64_t>> been; long looks = 0, most = 0, allow = 0, soft = 0, visits = 0, used = 0, turns = 0; bool out = false, uneven = false; Head(const Net& n, const Puzzle& q) : N(n), p(q) {}
  // uneven (Crimson Fish's way on the full board, CRIMSON.md switch 19): the allowance n is an average, not a limit. After each deepening it stops early on a move that has
  // not changed (at 30% of n after five looks unchanged, 55% after three), goes on to 150% when the move has just changed, to 300% when its judgement has just got worse by
  // .03, and never past 400%. calm: looks unchanged; fell: the judgement worse for the side thinking
  bool enough(long n, int calm, bool fell) const {if (!uneven) return false; double f = (double)looks / n; return fell ? f > 3 : calm == 0 ? f > 1.5 : calm >= 5 ? f > .3 : calm >= 3 ? f > .55 : f > 1;}
  // where the game has stood already: to come back is to have got nowhere, and that's black holding
  void past(const std::vector<std::pair<Board, int>>& h) {been.clear(); for (auto& [b, c] : h) {Key k = at(b, c); been.insert({k.a, k.b});} mw.clear(); mb.clear();}
  Key at(const Board& b, int c) const {return keyOf(b, std::min(c, p.last));}
  float glance(const Board& b, int c) {auto [it, fresh] = seen.try_emplace(at(b, c)); if (fresh) looks++, it->second = std::max(judge(N, b, p, c), least(b)); return it->second;}
  // what is lost stays lost: no win from here can cost white less than the pieces already gone, nor come sooner than next move. Without it, a won queen wanders, sure of something better
  float least(const Board& b) const {int w = 0; for (auto t : b) if (::white(t)) w += PTS[t]; float f = POINTS * std::max(0, p.full - w) / p.all; return f + LAST * (1 - f);}
  static float back(float v) {return (v - LAST) / (1 - LAST);}
  float ours(const Board& b, int c, int d, float lo, float hi, Move* mv = nullptr) {
    if (!mv && been.size()) {Key k = at(b, c); if (been.count({k.a, k.b})) return 1;} if (!d) {soft++; return glance(b, c);} if (looks > most || (!OLD && ++visits > 100 * allow)) {out = true; return .5f;} const long s0 = soft; Key k = at(b, c); int first = -1; auto it = mw.find(k); if (it != mw.end()) {auto& s = it->second; first = s.m; if (!mv && s.d >= d && (s.kind == 0 || (s.kind == 1 && s.v >= hi) || (s.kind == 2 && s.v <= lo))) {soft += s.soft; return s.v;}}
    std::vector<Move> ms; whiteMoves(b, ms); if (ms.empty()) return 1; std::vector<std::pair<int, Move>> o; for (Move m : ms) o.push_back({(m.from * 32 + m.to == first ? -1000 : 0) - PTS[b[m.to]] * 10 - (b[m.from] == PAWN || b[m.from] == RED), m}); std::stable_sort(o.begin(), o.end(), [](auto& x, auto& y) {return x.first < y.first;});
    float best = 2, hi0 = hi; Move bm = ms[0]; std::vector<Board> tmp; for (auto& [z, m] : o) {Board a = play(b, m); float v; if (won(a, p, tmp)) v = POINTS * shortfall(a, p) / p.all; else {raiseBlocks(a, p, c + 1); v = heroAlive(a) ? theirs(a, c + 1, d - 1, back(lo), back(std::min(best, hi))) : 1;} if (out) return .5f; v += LAST * (1 - v); if (v < best) best = v, bm = m; if (best <= lo) break;}
    mw[k] = {best, (int8_t)d, (uint8_t)(best <= lo ? 2 : best >= hi0 ? 1 : 0), (uint16_t)(bm.from * 32 + bm.to), soft != s0}; if (mv) *mv = bm; return best;}
  float theirs(const Board& a, int c, int d, float lo, float hi, Board* to = nullptr) {
    const long s0 = soft; Key k = at(a, c); auto it = mb.find(k); if (!to && it != mb.end()) {auto& s = it->second; if (s.d >= d && (s.kind == 0 || (s.kind == 1 && s.v >= hi) || (s.kind == 2 && s.v <= lo))) {soft += s.soft; return s.v;}}
    std::vector<Board> as; blackAnswers(a, p.king, as); if (as.empty()) return 1; for (auto& r : as) if (!heroAlive(r)) {if (to) *to = r; return 1;} std::vector<std::pair<float, int>> o; for (size_t i = 0; i < as.size(); i++) {Key z = at(as[i], c); o.push_back({d ? been.count({z.a, z.b}) ? -1.f : -glance(as[i], c) : 0, (int)i});} if (d) std::stable_sort(o.begin(), o.end(), [](auto& x, auto& y) {return x.first < y.first;});
    float best = -1; for (auto& [z, i] : o) {float v = ours(as[i], c, d, std::max(lo, best), hi); if (out) return .5f; if (v > best) {best = v; if (to) *to = as[i];} if (best >= hi) break;} mb[k] = {best, (int8_t)d, (uint8_t)(best >= hi ? 1 : best <= lo ? 2 : 0), 0, soft != s0}; return best;}
  Move white(const Board& b, int c, long n, float* v = nullptr) {looks = 0; most = uneven ? 4 * n : n; allow = n; out = false; Move m{}, k{}; float x = .5f; visits = 0; int calm = 0; for (int d = 1; d < (OLD ? 14 : 41); d++) {long had = looks, s0 = soft; float y = ours(b, c, d, -1, 2, &m); if (out) break; bool fell = d > 1 && y > x + .03f; calm = d > 1 && m.from == k.from && m.to == k.to ? calm + 1 : 0; k = m; x = y; if (OLD ? looks == had && d > 5 : soft == s0) break; if (enough(n, calm, fell)) break;} used += looks; turns++; if (k.from == k.to) {std::vector<Move> ms; whiteMoves(b, ms); k = ms[0];} if (v) *v = x; return k;}
  Board black(const Board& a, int c, long n) {looks = 0; most = uneven ? 4 * n : n; allow = n; out = false; Board r{}, k{}; bool any = false; visits = 0; int calm = 0; float x = .5f; for (int d = 0; d < (OLD ? 14 : 41); d++) {long had = looks, s0 = soft; float y = theirs(a, c, d, -1, 2, &r); if (out) break; bool fell = d > 1 && y < x - .03f; calm = any && r == k ? calm + 1 : 0; k = r; x = y; any = true; if (OLD ? looks == had && d > 5 : d && soft == s0) break; if (enough(n, calm, fell)) break;} used += looks; turns++; if (!any) {std::vector<Board> as; blackAnswers(a, p.king, as); k = as[0];} return k;}
};
struct Judge {   // knows the whole game
  const Puzzle& p; Solved S; Judge(const Puzzle& q) : p(q), S(solve(q)) {}
  int cost(const Board& b, int c) const {if (!heroAlive(b)) return NEVER; int i = S.id(b, c); return i < 0 ? NEVER : S.cost[i];}
  int fast(const Board& b, int c) const {if (!heroAlive(b)) return NEVER; int i = S.id(b, c); return i < 0 ? NEVER : S.fast[i];}
  // what a move of white's comes to against the best answer (quick: in moves only)
  int after(const Board& b, Move m, int c, bool quick = false) const {std::vector<Board> as, tmp; Board a = play(b, m); if (won(a, p, tmp)) return quick ? 1 : shortfall(a, p) * 1000 + 1; raiseBlocks(a, p, c + 1); if (!heroAlive(a)) return NEVER; blackAnswers(a, p.king, as); if (as.empty()) return NEVER; int v = 0; for (auto& r : as) v = std::max(v, quick ? fast(r, c + 1) : cost(r, c + 1)); return v >= NEVER ? NEVER : v + 1;}
  Move right(const Board& b, int c, bool quick = false) const {std::vector<Move> ms; whiteMoves(b, ms); Move k = ms[0]; int best = NEVER + 1; for (Move m : ms) {int v = after(b, m, c, quick); if (v < best) best = v, k = m;} return k;}
};
std::string say(const Board& b, Move m) {static const char* L[14] = {"", "", "", "", "Q", "Q", "R", "B", "N", "Q", "R", "B", "N", "K"}; int t = b[m.from]; return std::string(L[t]) + (black(b[m.to]) ? "x" : "") + sq(m.to);}
std::string did(const Board& a, const Board& r) {int f = -1, t = -1; for (int s = 0; s < 20; s++) if (a[s] != r[s]) (r[s] == E ? f : t) = s; if (f < 0) return "stays"; static const char* L[14] = {"", "", "", "", "Q", "Q", "R", "B", "N", "Q", "R", "B", "N", "K"}; return std::string(L[a[f]]) + (a[t] != E ? "x" : "") + sq(t);}
int play_(char** v, int n) {
  auto P = load(v[2]); static Net N; {std::ifstream f(v[3], std::ios::binary); f.read((char*)&N, sizeof N);} long think = atol(v[4]); std::set<int> only; if (n > 6) {std::ifstream f(v[6]); int x; while (f >> x) only.insert(x);} std::set<int> had; {std::ifstream f(v[5]); std::string l; while (std::getline(f, l)) if (l.size() > 5 && l.back() == '}') had.insert(atoi(l.c_str() + 5));} std::ofstream file(v[5], std::ios::app);   // each puzzle is written as it's done, and a run that stopped goes on from there
#pragma omp parallel for schedule(dynamic, 1)
  for (size_t i = 0; i < P.size(); i++) {
    if (had.count(P[i].id) || (only.size() && !only.count(P[i].id))) continue; const Puzzle& p = P[i]; Judge J(p); Head W(N, p), B(N, p); std::ostringstream o; std::vector<Board> tmp, as; int par = J.S.cost[0]; o << "{\"i\":" << p.id << ",\"set\":" << p.set << ",\"best\":[" << par / 1000 << "," << par % 1000 << "]";
    // the game between the two, as each sees it; and white against the app's black, which knows the best answer (puzzles/redfish.mjs: the longest
    // defence, then the fewest winning moves left, then points)
    for (int who = getenv("APP") ? 1 : 0; who < 2; who++) {Board b = p.start; std::string line; int c = 0, end = 0, pts = 0; int slip = 0, soft = 0; std::vector<std::pair<Board, int>> h; for (; c < 40;) {std::vector<Move> any; whiteMoves(b, any); if (any.empty()) break; h.push_back({b, c}); W.past(h); B.past(h); Move m = W.white(b, c, think); int was = J.cost(b, c), now = J.after(b, m, c); if (was < NEVER && now >= NEVER && !slip) slip = c + 1; line += (c ? " " : "") + say(b, m); Board a = play(b, m); c++; if (won(a, p, tmp)) {end = 1; pts = shortfall(a, p); break;} raiseBlocks(a, p, c); if (!heroAlive(a)) break; blackAnswers(a, p.king, as); if (as.empty()) break;
          Board r; int top = -1; for (auto& x : as) top = std::max(top, J.cost(x, c)); if (!who) {r = B.black(a, c, think); if (J.cost(r, c) < top) soft++;} else {int far = -1, bk = NEVER, bc = -1; for (auto& x : as) far = std::max(far, J.fast(x, c)); for (auto& x : as) if (J.fast(x, c) == far) {int keeps = 0; if (far < NEVER) {std::vector<Move> ms; whiteMoves(x, ms); for (Move z : ms) keeps += J.after(x, z, c, true) < NEVER;} int q = J.cost(x, c); if (keeps < bk || (keeps == bk && q > bc)) bk = keeps, bc = q, r = x;}} line += " " + did(a, r); b = r; if (!heroAlive(b)) break;}
      o << ",\"looks\":" << think << ",\"" << (who ? "app" : "game") << "\":{\"won\":" << end << ",\"moves\":" << c << ",\"pts\":" << pts << ",\"slip\":" << slip << ",\"soft\":" << soft << ",\"line\":\"" << line << "\"}";}
    // black's judge tries everything, first the answers that cost it nothing, then the rest; white's corrects whatever lets
    // the win go (or goes round in circles), and it starts over with that in mind, until there is no way past it
    struct At {Board b; int c, from, turn; std::string by; bool free;}; std::unordered_map<Key, std::pair<Move, char>, KeyHash> mind; int slips = 0, freed = 0, rings = 0, early = 99, M = 0; bool whole = false, sure = true; std::vector<std::string> list; std::string trick; std::vector<Move> ms; const int CAP = 8000;
    for (int round = 0; round < (getenv("LEAN") ? 0 : 300) && !whole; round++) {   // LEAN=1: only the two games, no hunt for surprises (a ladder of looks needs no more)
      std::vector<At> Q{{p.start, 0, -1, 1, "", true}}; std::unordered_map<Key, int, KeyHash> id; id[W.at(p.start, 0)] = 0; std::vector<std::vector<int>> kids(1); std::vector<Move> does(1); std::vector<char> read(1, 0); std::vector<int> now{0}, later; size_t x0 = 0, x1 = 0; M = 0; sure = true;
      auto back = [&](int k) {std::vector<int> z; for (int x = k; x >= 0; x = Q[x].from) z.push_back(x); std::reverse(z.begin(), z.end()); return z;};
      while (x0 < now.size() || (!FREE && x1 < later.size())) {if (FREE && trick.size()) break; int k = x0 < now.size() ? now[x0++] : later[x1++]; if (read[k]) continue; if (++M > CAP) {sure = false; break;} read[k] = 1; At q = Q[k]; Key ky = W.at(q.b, q.c); auto it = mind.find(ky);
        if (it == mind.end()) {std::vector<std::pair<Board, int>> h; auto z = back(k); for (int y : z) h.push_back({Q[y].b, Q[y].c}); W.past(h); Move m = W.white(q.b, q.c, think); char kind = 0;
          if (J.after(q.b, m, q.c) >= NEVER) {slips++; freed += q.free; early = std::min(early, q.turn); Move good = J.right(q.b, q.c); std::string t; for (size_t y = 0; y < z.size(); y++) {auto& u = Q[z[y]]; if (u.by.size()) t += " " + u.by; if (y + 1 < z.size()) t += (t.size() ? " " : "") + say(u.b, does[z[y]]);} t += (t.size() ? " " : "") + say(q.b, m);
            Board a = play(q.b, m); raiseBlocks(a, p, q.c + 1); std::string r = "takes the last pawn"; if (heroAlive(a)) {blackAnswers(a, p.king, as); r = "no move left"; for (auto& x : as) if (J.cost(x, q.c + 1) >= NEVER) {r = did(a, x); if (!heroAlive(x)) break;}} int g = 0; whiteMoves(q.b, ms); for (Move x : ms) g += J.after(q.b, x, q.c) < NEVER;
            // the first surprise that costs black nothing, answer by answer: [the board after white's move, its number, black's answer]
            if (q.free && trick.empty()) for (size_t y = 1; y < z.size(); y++) {auto& u = Q[z[y - 1]]; Board w = play(u.b, does[z[y - 1]]); raiseBlocks(w, p, u.c + 1); trick += (y > 1 ? "," : "") + std::string("[\"") + text(w) + "\"," + std::to_string(std::min(u.c + 1, p.last)) + ",\"" + text(Q[z[y]].b) + "\"]";}
            if (list.size() < 8) {std::ostringstream l; l << "[" << q.free << "," << q.turn << ",\"" << t << "\",\"" << r << "\",\"" << say(q.b, good) << "\"," << g << "," << ms.size() << ",\"" << text(q.b) << "\"]"; list.push_back(l.str());} m = good; kind = 1;}
          it = mind.emplace(ky, std::make_pair(m, kind)).first;}
        Move m = it->second.first; does[k] = m; Board a = play(q.b, m); if (won(a, p, tmp)) continue; raiseBlocks(a, p, q.c + 1); blackAnswers(a, p.king, as); int top = -1; for (auto& r : as) top = std::max(top, J.cost(r, q.c + 1)); auto mine = as;
        for (auto& r : mine) {bool fr = q.free && J.cost(r, q.c + 1) == top; auto [z, fresh] = id.try_emplace(W.at(r, q.c + 1), (int)Q.size()); int y = z->second; if (fresh) {Q.push_back({r, std::min(q.c + 1, p.last), k, q.turn + 1, did(a, r), fr}); kids.emplace_back(); does.push_back({}); read.push_back(0); (fr ? now : later).push_back(y);} else if (fr && !Q[y].free && !read[y]) {Q[y].from = k; Q[y].turn = q.turn + 1; Q[y].by = did(a, r); Q[y].free = true; now.push_back(y);} kids[k].push_back(y);}}
      if (!sure || FREE) break; int n = Q.size(); std::vector<char> done(n, 0); for (bool more = true; more;) {more = false; for (int k = n - 1; k >= 0; k--) if (!done[k]) {bool all = true; for (int x : kids[k]) all &= done[x]; if (all) done[k] = 1, more = true;}}
      if (done[0]) {whole = true; break;} int w = -1, wf = NEVER; for (int k = 0; k < n; k++) if (!done[k]) {auto& e = mind[W.at(Q[k].b, Q[k].c)]; int f = J.fast(Q[k].b, Q[k].c); if (e.second < 2 && f < wf) wf = f, w = k;} if (w < 0) break; rings++; mind[W.at(Q[w].b, Q[w].c)] = {J.right(Q[w].b, Q[w].c, true), 2};}
    o << ",\"judge\":{\"positions\":" << M << ",\"slips\":" << slips << ",\"free\":" << freed << ",\"rings\":" << rings << ",\"early\":" << (slips ? early : 0) << ",\"whole\":" << whole << "},\"finds\":["; for (size_t k = 0; k < list.size(); k++) o << (k ? "," : "") << list[k]; o << "],\"trick\":[" << trick << "]}";
#pragma omp critical
    {static int d = 0; file << o.str() << std::endl; if (++d % 20 == 0) fprintf(stderr, "%d ", d);}}
  return 0;
}
// the judges' lessons: boards nobody made, solved to the end, each position with what it is truly worth. The puzzles are not among them, so it meets all 280 as new
int teach(char** v) {
  auto P = load(v[2]); static Net N; {std::ifstream f(v[3], std::ios::binary); f.read((char*)&N, sizeof N);} double secs = atof(v[4]); auto t0 = std::chrono::steady_clock::now(); auto el = [&] {return std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();}; int T = omp_get_max_threads(); std::vector<std::vector<Lesson>> got(T), test(T); std::vector<long> many(T); const size_t FULL = 9000000 / T;
  auto put = [&](const Puzzle& p, std::vector<Lesson>& to, size_t most, size_t cap, Rng& g) {if (p.full <= 0) return; Solved S = solve(p, cap); size_t M = S.pos.size(); if (S.cost.empty()) return; for (int t = 0; t < (int)std::min(M, most); t++) {size_t i = M <= most ? t : g() % M; int c = 0; for (; c <= p.last; c++) if (S.id(S.pos[i], c) == (int)i) break; Lesson l; l.n = look(S.pos[i], p, c, l.f); l.y = S.cost[i] >= NEVER ? 1 : 1 - (1 - POINTS * (S.cost[i] / 1000) / p.all) * std::pow(1 - LAST, S.cost[i] % 1000); to.push_back(l);}};
#pragma omp parallel
  {int t = omp_get_thread_num(); Rng g(900 + t);
#pragma omp for schedule(dynamic, 1)
    for (size_t i = 0; i < P.size(); i++) put(P[i], test[t], 400, SIZE_MAX, g);
    while (el() < secs * .65 && got[t].size() < FULL) {const Puzzle& q = P[g() % P.size()]; Puzzle x = shuffle(q, g); if (x.start == q.start) continue; size_t had = got[t].size(); put(x, got[t], 4000, many[t] % 8 ? 60000 : 400000, g); many[t] += got[t].size() > had;}}
  std::vector<Lesson> book, ask; for (auto& x : got) {book.insert(book.end(), x.begin(), x.end()); std::vector<Lesson>().swap(x);} for (auto& x : test) ask.insert(ask.end(), x.begin(), x.end()); long made = 0; for (long x : many) made += x;
  auto miss = [&] {double e = 0, w = 0; for (auto& l : ask) {Pass q; q.n = l.n; memcpy(q.f, l.f, l.n * 2); double y = run(N, q); e += (y - l.y) * (y - l.y); w += (y > .9) != (l.y >= 1);} printf("%.0f s: on the puzzles, error %.4f, held or not wrong %.1f%%\n", el(), e / ask.size(), 100 * w / ask.size()); fflush(stdout);};
  printf("%zu solved positions from %ld boards made up\n", book.size(), made); miss(); Adam A; Rng g(3); double a0 = el(); for (int k = 0; el() < secs; k++) {double f = (el() - a0) / (secs - a0); study(N, A, book, 500, f < .4 ? 5e-4f : f < .7 ? 2e-4f : f < .9 ? 7e-5f : 2e-5f, g); if (k % 40 == 0) miss();} miss(); std::ofstream o(v[5], std::ios::binary); o.write((char*)&N, sizeof N); return 0;
}
// two players on the puzzles (Marcos, 24 Dec: "a heavier fat red fish against a fat crimson fish on puzzles"): on each puzzle A plays white against B's black and
// B white against A's black. A player is a network, its looks a move, and how it spends them (0 evenly, 1 unevenly). The better white on a puzzle takes it: won
// against not won, then more points, then fewer moves.   duo duel <puzzles.txt> <netA> <looksA> <howA> <netB> <looksB> <howB> <out> [only.txt]
int duel(char** v, int n) {
  auto P = load(v[2]); static Net NA, NB; {std::ifstream f(v[3], std::ios::binary); f.read((char*)&NA, sizeof NA);} {std::ifstream f(v[6], std::ios::binary); f.read((char*)&NB, sizeof NB);} long la = atol(v[4]), lb = atol(v[7]); bool ha = atoi(v[5]), hb = atoi(v[8]);
  std::set<int> only; if (n > 10) {std::ifstream f(v[10]); int x; while (f >> x) only.insert(x);} std::set<int> had; {std::ifstream f(v[9]); std::string l; while (std::getline(f, l)) if (l.size() > 5 && l.back() == '}') had.insert(atoi(l.c_str() + 5));} std::ofstream file(v[9], std::ios::app);
#pragma omp parallel for schedule(dynamic, 1)
  for (size_t i = 0; i < P.size(); i++) {
    if (had.count(P[i].id) || (only.size() && !only.count(P[i].id))) continue; const Puzzle& p = P[i]; Judge J(p); std::ostringstream o; std::vector<Board> tmp, as; int par = J.S.cost[0]; o << "{\"i\":" << p.id << ",\"set\":" << p.set << ",\"best\":[" << par / 1000 << "," << par % 1000 << "]";
    for (int who = getenv("CW") ? 1 : 0; who < 2; who++) {   // 0: A white, B black; 1: B white, A black. CW=1: only the second (Marcos, 24 Dec: "Crimson is white, red is black. Always each trying to beat each other")
      Head W(who ? NB : NA, p), B(who ? NA : NB, p); W.uneven = who ? hb : ha; B.uneven = who ? ha : hb; long lw = who ? lb : la, lk = who ? la : lb;
      Board b = p.start; std::string line; int c = 0, end = 0, pts = 0, slip = 0, soft = 0; std::vector<std::pair<Board, int>> h;
      for (; c < 40;) {std::vector<Move> any; whiteMoves(b, any); if (any.empty()) break; h.push_back({b, c}); W.past(h); B.past(h); Move m = W.white(b, c, lw); int was = J.cost(b, c), now = J.after(b, m, c); if (was < NEVER && now >= NEVER && !slip) slip = c + 1; line += (c ? " " : "") + say(b, m); Board a = play(b, m); c++; if (won(a, p, tmp)) {end = 1; pts = shortfall(a, p); break;} raiseBlocks(a, p, c); if (!heroAlive(a)) break; blackAnswers(a, p.king, as); if (as.empty()) break;
        int top = -1; for (auto& x : as) top = std::max(top, J.cost(x, c)); Board r = B.black(a, c, lk); if (J.cost(r, c) < top) soft++; line += " " + did(a, r); b = r; if (!heroAlive(b)) break;}
      o << ",\"" << (who ? "b" : "a") << "\":{\"won\":" << end << ",\"moves\":" << c << ",\"pts\":" << pts << ",\"slip\":" << slip << ",\"soft\":" << soft << ",\"wlooks\":" << W.used / std::max(1L, W.turns) << ",\"blooks\":" << B.used / std::max(1L, B.turns) << ",\"line\":\"" << line << "\"}";}
    o << "}";
#pragma omp critical
    {file << o.str() << "\n"; file.flush();}
  }
  return 0;
}
// black alone: positions where its answers are not all as good, and how often it finds the best. duo black <puzzles.txt> <net> <looks>
int black_(char** v) {
  auto P = load(v[2]); static Net N; {std::ifstream f(v[3], std::ios::binary); f.read((char*)&N, sizeof N);} long think = atol(v[4]); auto X = exam(P); int n[2]{}, best[2]{}, fair[2]{}, held[2]{}, hold[2]{};
#pragma omp parallel for schedule(dynamic, 4) reduction(+ : n, best, fair, held, hold)
  for (size_t i = 0; i < X.size(); i++) {auto& q = X[i]; Head H(N, P[q.p]); Board r = H.black(q.a, q.c, think); int k = q.seen; auto in = [&](auto& z) {return std::find(z.begin(), z.end(), r) != z.end();}; n[k]++; best[k] += in(q.good); fair[k] += in(q.fair); hold[k] += q.hold; held[k] += q.hold && in(q.good);}
  for (int k = 0; k < 2; k++) printf("%s: best %.1f%%, points right %.1f%%, holds kept %.1f%% of %d\n", k ? "puzzles the old one had studied" : "puzzles new to both", 100. * best[k] / n[k], 100. * fair[k] / n[k], 100. * held[k] / std::max(1, hold[k]), n[k]); return 0;
}
int main(int n, char** v) {std::string h = n > 1 ? v[1] : ""; return h == "play" ? play_(v, n) : h == "duel" ? duel(v, n) : h == "teach" ? teach(v) : h == "black" ? black_(v) : 1;}
