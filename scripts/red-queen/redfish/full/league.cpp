// Red Fish's league (Marcos, 24 Dec: "have 6 red fishes playing against each other (they shuffle, not always against the
// same), have them with judges ... grandmaster collective learnings have develop our current chess openings and improving
// them over decades, they all have intentions on why they exists; we need to develop that expertise of centuries in days").
// Six teams of two. One plays; it chooses its opening from an archive every team's games go into, by how each move has
// done, its own games counting double, and by what the team is after. The other judges: it goes back over the game, finds
// where it turned, prepares a better move for next time, and looks the deeper into a position the more it is played.
// Nothing about openings is told to them: a move lives by its results. Every few rounds each team's network studies its games.
//   g++ -DHIDE=512 -Ofast -fno-finite-math-only -march=native -std=c++20 -fopenmp -w league.cpp -o league
//   league run <net> <seconds> <folder> <ends> [positions a move] [base.rec]    goes on from what the folder holds
//   league report <folder> [lines.txt]                                         what they found
//   league merge <out> <folder> <folder> ...                                   leagues that grew up apart, put together
//   league duo <net> <lines.txt> <ends> <games a line and side> [k/N]           two of them over the book: one keeps to a line, the other may leave it
#define LEAGUE
#include <filesystem>
#include "train.cpp"
#undef main
#include <mutex>
#include <map>
#include <set>
using fish::u8; using fish::u64; using fish::i16;
constexpr int TEAMS = 6, OLD = 6, NO = -32768, BOOK = 30;   // OLD: the champion they started from, with no book, to measure them by; BOOK: how many half-moves an opening may last
const char* TEAM[7] = {"Climbers", "Middle", "Pieces", "Fortress", "Pressure", "Free", "old champion"};
const char* AFTER[6] = {"pawns up the board", "the middle rows", "the pieces out first", "the red queen safe, a pawn at home", "the other half under fire", "whatever scores"};
double S(double v) {return 1 / (1 + std::exp(-v / 400));}
struct Edge {FM m; i16 prior = 0, judged = NO; signed char want[5] = {}; uint32_t n = 0, tn[TEAMS] = {}; float w = 0, tw[TEAMS] = {};};   // w: what it scored, for the side that plays it
struct Node {std::vector<Edge> e; uint32_t n = 0, looked = 0; int ply = 0;};
struct Shelf {std::mutex mu; std::unordered_map<u64, Node> at;};
struct Archive {Shelf s[256]; Shelf& of(u64 k) {return s[k >> 56];} size_t size() {size_t n = 0; for (auto& x : s) n += x.at.size(); return n;}};
// what a side has of each thing a team may be after
void has(const FB& p, int w, float f[5]) {
  u64 e[fish::SETS][2]; fish::eyes(p, e); u64 me = p.own[w], pw = p.on[fish::P] & me, q = p.on[fish::Q] & me, half = w ? 0xffffull << 20 : 0xffffull, home = w ? 0xfull : 0xfull << 32, near = w ? 0xffull << 4 : 0xffull << 24;
  int up = 0; u64 o = pw; while (o) {int s = fish::low(o); up += w ? s / 4 - 1 : 7 - s / 4;}
  f[0] = up; f[1] = fish::pop(e[0][w] & 0xfffull << 12) + fish::pop(me & 0xfffull << 12); f[2] = fish::pop(me & ~p.on[fish::P] & ~home);
  f[3] = (fish::pop(pw & near) > 0) * 2 + fish::pop(e[5][w]) - (q ? (q & e[0][1 - w] ? 4 : 0) + fish::pop(fish::T.step[__builtin_ctzll(q)] & e[0][1 - w]) : 6); f[4] = fish::pop(e[0][w] & half) + 2 * fish::pop(e[3][1 - w]);
}
fish::End stands(const FB& p, fish::List& L) {auto x = fish::quick(p); if (x != fish::ON) return x; fish::moves(p, L); return L.n ? fish::ON : fish::checked(p, p.turn) ? (p.turn ? fish::WIN_W : fish::WIN_B) : fish::DRAW;}
int worth(Player& J, const FB& p, FM m, long n) {   // what a move is worth to the side that plays it
  FB o; fish::play(p, m, o); fish::List L; auto x = stands(o, L); if (x != fish::ON) return x == fish::DRAW ? 0 : (x == fish::WIN_W) == (p.turn == 0) ? 3000 : -3000; J.f->np = 0; FM r; return std::clamp(-J.f->think(o, 60, n, &r), -3000, 3000);
}
Node open(Player& J, const FB& p, int ply) {
  Node x; x.ply = ply; fish::List L; fish::moves(p, L); std::vector<std::array<float, 5>> f(L.n); J.f->forget();
  for (int i = 0; i < L.n; i++) {Edge e; e.m = L.m[i]; e.prior = worth(J, p, e.m, 500); FB o; fish::play(p, e.m, o); has(o, p.turn, f[i].data()); x.e.push_back(e);}
  for (int k = 0; k < 5; k++) {double a = 0, b = 0; for (auto& r : f) a += r[k], b += r[k] * r[k]; a /= f.size(); double sd = std::sqrt(std::max(.01, b / f.size() - a * a)); for (int i = 0; i < L.n; i++) x.e[i].want[k] = std::clamp((f[i][k] - a) / sd * 32, -96., 96.);}
  return x;
}
double say(const Edge& e, int t) {   // how good it has turned out for team t: its first look counts as a few games, the judge's as more, others' games half of its own
  int v = e.judged != NO ? e.judged : e.prior; double k = e.judged != NO ? 16 : 5, mn = t < TEAMS ? e.tn[t] : 0, mw = t < TEAMS ? e.tw[t] : 0; return (k * S(v) + .5 * (e.w - mw) + mw) / (k + .5 * (e.n - mn) + mn);
}
int choose(const Node& x, int t, Rng& g, double wide = .3) {
  int top = -99999; for (auto& e : x.e) top = std::max(top, (int)(e.judged != NO ? e.judged : e.prior)); double sum = 0; for (auto& e : x.e) sum += std::exp(((e.judged != NO ? e.judged : e.prior) - top) / 45.);
  double best = -9, N = std::sqrt(x.n + 1.); int k = 0;
  if (t < TEAMS && g() % 16 == 0) {std::vector<int> c; for (int i = 0; i < (int)x.e.size(); i++) if ((x.e[i].judged != NO ? x.e[i].judged : x.e[i].prior) > top - 90) c.push_back(i); return c[g() % c.size()];}   // now and then anything that isn't plainly bad, or nobody would ever find what looks odd
  for (int i = 0; i < (int)x.e.size(); i++) {auto& e = x.e[i]; double p = std::exp(((e.judged != NO ? e.judged : e.prior) - top) / 45.) / sum, mine = t < TEAMS ? e.tn[t] : 0;
    double u = say(e, t) + wide * p * N / (1 + e.n) + (t < 5 ? e.want[t] / 32. * (.005 + .015 / (1 + mine / 40.)) : 0) + .008 * (g() / 4294967296. - .5); if (u > best) best = u, k = i;}
  return k;
}
// what the archive says when it counts: a move that has been tried the most, never one that merely did well a few times. The best score of many small samples is mostly luck:
// chosen by score, the first league's openings did worse against a stranger (53.5% of 1,200 games) than Red Fish with none (55.1%)
bool settled(const Node& x, Rng& g, FM& m) {uint32_t top = 0; for (auto& q : x.e) top = std::max(top, q.n); if (x.n < 24 || top < 12) return false; std::vector<const Edge*> c; double best = -1; for (auto& q : x.e) if (q.n * 2 >= top) best = std::max(best, say(q, OLD)); for (auto& q : x.e) if (q.n * 2 >= top && say(q, OLD) >= best - .015) c.push_back(&q); m = c[g() % c.size()]->m; return true;}
// the judge at a position of the archive: the moves most played and most promising, each looked at deeper the more the position is played
void study(Archive& A, Player& J, const FB& p, int moves = 4) {
  std::vector<Edge> e; uint32_t n; {auto& s = A.of(p.key); std::lock_guard l(s.mu); auto it = s.at.find(p.key); if (it == s.at.end() || it->second.n < 4 || it->second.n < 4 * it->second.looked) return; it->second.looked = n = it->second.n; e = it->second.e;}
  std::vector<int> by(e.size()); for (int i = 0; i < (int)by.size(); i++) by[i] = i; auto v = [&](int i) {return e[i].judged != NO ? e[i].judged : e[i].prior;}; long deep = std::min(400000., 10000 * std::sqrt((double)n)); J.f->forget(); std::set<int> pick;
  std::sort(by.begin(), by.end(), [&](int a, int b) {return e[a].n > e[b].n;}); for (int i = 0; i < std::min<int>(moves / 2, by.size()); i++) pick.insert(by[i]);
  std::sort(by.begin(), by.end(), [&](int a, int b) {return v(a) > v(b);}); for (int i = 0; i < (int)by.size() && (int)pick.size() < moves; i++) pick.insert(by[i]);
  std::vector<std::pair<int, int>> out; for (int i : pick) out.push_back({i, worth(J, p, e[i].m, deep)});
  auto& s = A.of(p.key); std::lock_guard l(s.mu); auto it = s.at.find(p.key); if (it != s.at.end()) for (auto [i, x] : out) it->second.e[i].judged = x;
}
struct Note {FM m; i16 v;};
struct Team {Real r; fish::Net q; Adam2 a; std::vector<Rec> own; std::unordered_map<u64, Note> notes; std::mutex mu; long games = 0, w = 0, d = 0, l = 0, ow = 0, od = 0, ol = 0; double rate() const {return games ? (w + d / 2.) / games : .5;}};
struct Hands {std::unique_ptr<Player> two[2], small, judge; Hands(const fish::Net* q, long pos, bool e) {for (auto& x : two) x = std::make_unique<Player>(q, pos, e, 15); small = std::make_unique<Player>(q, 500, e, 14); judge = std::make_unique<Player>(q, 40000, e, 18);}};
struct Step {u64 key; int k, t, turn;};
// one game. t[w]: who has each side. follow: a line one side keeps to (the duo); -1 nobody
int game(Archive& A, Team* T, const int t[2], Hands& H, Rng& g, bool e, std::vector<Rec>* lessons, long& fixes, long& nodes) {
  Game G; std::vector<Step> path; std::vector<FB> at; struct Seen {int ply, v; FB p; FM m;}; std::vector<Seen> own[2]; bool in = true; const bool exam = t[0] == OLD || t[1] == OLD; int res = 9, end = -1, mid = NO;   // exam: a game against the old champion. Its results stay out of the archive and the lessons, or the teams would be studying the exam
  for (int w = 0; w < 2; w++) H.two[w]->f->net = &T[t[w]].q, H.two[w]->anew(g());
  std::vector<Rec> kept; float eps = exam || g() % 4 ? 0 : .03f;
  for (int ply = 0; ply < 260 && G.end == fish::ON; ply++) {
    int w = G.p.turn, me = t[w]; FM m{}; bool got = false;
    if (exam) {if (in && me != OLD && ply < BOOK) {auto& s = A.of(G.p.key); std::lock_guard l(s.mu); auto it = s.at.find(G.p.key); got = in = it != s.at.end() && settled(it->second, g, m);}}
    else if (in && ply < BOOK) {
      auto& s = A.of(G.p.key); {std::lock_guard l(s.mu); got = s.at.count(G.p.key);} if (!got) {H.small->f->net = &T[me].q; Node x = open(*H.small, G.p, ply); std::lock_guard l(s.mu); s.at.try_emplace(G.p.key, std::move(x)); in = false;}
      std::lock_guard l(s.mu); Node& x = s.at[G.p.key]; int k = choose(x, me, g); m = x.e[k].m; path.push_back({G.p.key, k, me, w}); at.push_back(G.p); end = ply; got = true;}
    if (!got) {
      if (me != OLD && ply < 44) {std::lock_guard l(T[me].mu); auto it = T[me].notes.find(G.p.key); if (it != T[me].notes.end()) for (int i = 0; i < G.L.n; i++) if (G.L.m[i] == it->second.m) m = it->second.m, got = true;}
      if (!got) {int x; Player& P = *H.two[w]; FM b = P.move(G.p, &x); nodes += P.f->nodes; if (mid == NO && ply >= end + 8) mid = w ? -x : x;
        if (std::abs(x) > fish::SURE) {res = (x > 0) == (w == 0) ? 1 : -1; break;} int n; if (e && fish::pop(G.p.own[0] | G.p.own[1]) <= 4 && ENDS.probe(G.p, n)) {res = 0; break;}
        m = b; if (!G.p.b[b.to] && !b.promo && !fish::checked(G.p, w)) {Rec r; packB(G.p, r); r.v = std::clamp(x, -4000, 4000); kept.push_back(r);} if (ply < 44) own[w].push_back({ply, x, G.p, b});
        if (exam && me == OLD && ply < 6) H.two[w]->f->human(G.p, 4, 30, g() * 77ull + ply, &m);   // the champion plays its first three moves a little loosely, or every exam would be the same one
        if (!in && eps && g() / 4294967296.f < eps) m = G.L.m[g() % G.L.n];}}
    FB was = G.p; G.go(m); for (auto& q : H.two) q->stood(was, G.p);}
  if (res == 9) res = G.end == fish::WIN_W ? 1 : G.end == fish::WIN_B ? -1 : 0;
  if (exam) return res;
  double y = (res + 1) / 2.; if (mid != NO) y = .75 * y + .25 * S(mid);
  for (auto& p : path) {auto& s = A.of(p.key); std::lock_guard l(s.mu); Node& x = s.at[p.key]; Edge& q = x.e[p.k]; float v = p.turn ? 1 - y : y; x.n++; q.n++; q.w += v; if (p.t < TEAMS) q.tn[p.t]++, q.tw[p.t] += v;}
  for (auto& r : kept) r.res = r.turn ? -res : res; if (lessons) for (int w = 0; w < 2; w++) if (t[w] < TEAMS) lessons[t[w]].insert(lessons[t[w]].end(), kept.begin(), kept.end());
  // the judges: where it turned against their own side, and what was there instead
  for (int w = 0; w < 2; w++) {if (t[w] == OLD) continue; Player& J = *H.judge; J.f->net = &T[t[w]].q; int k = -1, drop = 60; auto& o = own[w]; for (int i = 0; i + 1 < (int)o.size(); i++) if (o[i].v - o[i + 1].v > drop && std::abs(o[i].v) < 1500) drop = o[i].v - o[i + 1].v, k = i;
    if (k >= 0) {J.f->forget(); J.f->np = 0; FM b; int v = J.f->think(o[k].p, 60, 60000, &b); nodes += J.f->nodes; if (!(b == o[k].m) && v - worth(J, o[k].p, o[k].m, 60000) >= 40) {std::lock_guard l(T[t[w]].mu); T[t[w]].notes[o[k].p.key] = {b, (i16)v}; fixes++;
        if (lessons && !o[k].p.b[b.to] && !b.promo) {Rec r; packB(o[k].p, r); r.v = std::clamp(v, -4000, 4000); r.res = w ? -res : res; for (int c = 0; c < 4; c++) lessons[t[w]].push_back(r);}}}
    if (at.size()) study(A, J, at[g() % at.size()]);}
  return res;
}
void save(Archive& A, const std::string& f) {std::ofstream o(f + ".part", std::ios::binary); for (auto& s : A.s) for (auto& [k, x] : s.at) {uint32_t c = x.e.size(); o.write((char*)&k, 8); o.write((char*)&x.n, 4); o.write((char*)&x.looked, 4); o.write((char*)&x.ply, 4); o.write((char*)&c, 4); o.write((char*)x.e.data(), c * sizeof(Edge));} o.close(); rename((f + ".part").c_str(), f.c_str());}
bool load(Archive& A, const std::string& f) {std::ifstream i(f, std::ios::binary); u64 k; if (!i) return false; while (i.read((char*)&k, 8)) {Node x; uint32_t c; i.read((char*)&x.n, 4); i.read((char*)&x.looked, 4); i.read((char*)&x.ply, 4); i.read((char*)&c, 4); x.e.resize(c); i.read((char*)x.e.data(), c * sizeof(Edge)); A.of(k).at[k] = std::move(x);} return true;}
std::string san(const FB& p, FM m) {char c = ".PNBRQK"[fish::kind(p.b[m.from])]; std::string n = name(::Move{m.from, m.to, m.promo}); bool x = p.b[m.to]; return (c == 'P' ? x ? n.substr(0, 1) : "" : std::string(1, c)) + (x ? "x" : "") + n.substr(2);}
int run(int n, char** v) {
  double secs = atof(v[3]); std::string dir = std::string(v[4]) + "/"; bool e = loadEnds(v[5]); long pos = n > 6 ? atol(v[6]) : 3000; static Archive A; static Team T[TEAMS + 1]; load(A, dir + "archive");
  for (int t = 0; t <= TEAMS; t++) {std::string f = dir + "team" + std::to_string(t); bool had = std::ifstream(f).good(); take(T[t].r, had && t != OLD ? f.c_str() : v[2]); whole(T[t].r, T[t].q);
    if (t < TEAMS) {std::ifstream i(f + ".notes", std::ios::binary); u64 k; Note x; while (i.read((char*)&k, 8) && i.read((char*)&x, sizeof x)) T[t].notes[k] = x;}}
  std::vector<Rec> base; if (n > 7) {std::ifstream i(v[7], std::ios::binary | std::ios::ate); size_t m = i.tellg() / sizeof(Rec), want = std::min<size_t>(m, 3000000); i.seekg((m - want) * sizeof(Rec)); base.resize(want); i.read((char*)base.data(), want * sizeof(Rec));}
  int th = omp_get_max_threads(); std::vector<std::unique_ptr<Hands>> H; for (int i = 0; i < th; i++) H.push_back(std::make_unique<Hands>(&T[0].q, pos, e)); Rng g(std::random_device{}()); long total = 0; const int ROUND = getenv("ROUND") ? atoi(getenv("ROUND")) : 3000; int from = 0; {std::ifstream i(dir + "round"); i >> from;}
  for (int round = from + 1; nowS() < secs; round++) {
    std::vector<std::array<int, 2>> pairs; for (int i = 0; i < ROUND; i++) {if (i % 12 == 0) {int t = i / 12 % TEAMS; pairs.push_back(i / 72 % 2 ? std::array{t, OLD} : std::array{OLD, t}); continue;} int a = g() % TEAMS, b = (a + 1 + g() % (TEAMS - 1)) % TEAMS; pairs.push_back({a, b});} std::shuffle(pairs.begin(), pairs.end(), g);
    std::vector<std::vector<Rec>> got(th * TEAMS); long fixes = 0, nodes = 0; int r[TEAMS + 1][TEAMS + 1][3] = {}, white = 0, drawn = 0; uint32_t dice = g(); double t0 = nowS();
#pragma omp parallel reduction(+ : fixes, nodes)
    {int me = omp_get_thread_num();
#pragma omp for schedule(dynamic, 2)
      for (int i = 0; i < ROUND; i++) {Rng h(dice + i * 7919u); int x = game(A, T, pairs[i].data(), *H[me], h, e, &got[me * TEAMS], fixes, nodes);
#pragma omp critical
        {r[pairs[i][0]][pairs[i][1]][x + 1]++; white += x > 0; drawn += x == 0;}}}
    double t1 = nowS(); total += ROUND; printf("round %d | %.0f games/min | white %.1f%%, drawn %.0f%% | archive %zu | judges' corrections %ld\n", round, ROUND / (t1 - t0) * 60, 100 * (white + drawn / 2.) / ROUND, 100. * drawn / ROUND, A.size(), fixes);
    for (int t = 0; t < TEAMS; t++) {Team& q = T[t]; long w = 0, d = 0, l = 0, ow = 0, od = 0, ol = 0; for (int o = 0; o <= TEAMS; o++) {auto& a = r[t][o]; auto& b = r[o][t]; (o == OLD ? ow : w) += a[2] + b[0]; (o == OLD ? od : d) += a[1] + b[1]; (o == OLD ? ol : l) += a[0] + b[2];}
      q.w += w; q.d += d; q.l += l; q.games += w + d + l; q.ow += ow; q.od += od; q.ol += ol; for (int k = 0; k < th; k++) {auto& x = got[k * TEAMS + t]; q.own.insert(q.own.end(), x.begin(), x.end());}
      double m = w + d + l, om = q.ow + q.od + q.ol; printf("   %-9s %.1f%% this round, %.1f%% in all | exam against the old champion %.1f%% of %.0f | %zu notes\n", TEAM[t], 100 * (w + d / 2.) / m, 100 * q.rate(), 100 * (q.ow + q.od / 2.) / om, om, q.notes.size());}
    if (round % 4 == 0 && base.size()) {double t2 = nowS(); for (auto& q : T) {if (&q == &T[OLD]) continue; std::vector<Rec> mix = q.own; for (size_t i = 0; i < q.own.size(); i++) mix.push_back(base[g() % base.size()]); double x = study2(q.r, q.a, mix, std::min<long>(300, mix.size() * 3 / 8192), 4e-5f, g); whole(q.r, q.q); if (q.own.size() > 900000) q.own.erase(q.own.begin(), q.own.end() - 900000);} printf("   all studied, %.0f s\n", nowS() - t2);}
    if (round % 16 == 0) {int hi = 0, lo = 0; for (int t = 0; t < TEAMS; t++) {if (T[t].rate() > T[hi].rate()) hi = t; if (T[t].rate() < T[lo].rate()) lo = t;} if (T[hi].rate() - T[lo].rate() > .03) {T[lo].r = T[hi].r; T[lo].a = T[hi].a; T[lo].q = T[hi].q; printf("   %s, last, takes up what %s has learnt (its own aim and notes stay)\n", TEAM[lo], TEAM[hi]);} for (auto& q : T) q.games = q.w = q.d = q.l = 0;}
    save(A, dir + "archive"); for (int t = 0; t < TEAMS; t++) {std::string f = dir + "team" + std::to_string(t); keep(T[t].r, f); std::ofstream o(f + ".notes", std::ios::binary); for (auto& [k, x] : T[t].notes) o.write((char*)&k, 8), o.write((char*)&x, sizeof x);} std::ofstream(dir + "round") << round; fflush(stdout);
  }
  return 0;
}
// what they found: every first move, then the lines most played from the best of them, and how each compares with the book's
int report(int n, char** v) {
  static Archive A; load(A, std::string(v[2]) + "/archive"); FB s; fish::read(s, fish::START, 0); auto get = [&](const FB& p) -> Node* {auto& a = A.of(p.key).at; auto it = a.find(p.key); return it == a.end() ? nullptr : &it->second;}; Node* x = get(s); if (!x) return 1; printf("%zu positions, %u games\n", A.size(), x->n);
  auto main = [&](FB p, int most, int t = OLD) {std::string o; int ply = p.turn; for (int k = 0; k < most; k++) {Node* y = get(p); if (!y || y->n < 30) break; const Edge* b = nullptr; auto much = [&](const Edge& e) {return t < TEAMS ? e.tn[t] : e.n;}; for (auto& e : y->e) if (!b || much(e) > much(*b)) b = &e; if (!much(*b)) break; o += " " + san(p, b->m); FB q; fish::play(p, b->m, q); p = q;} float f[2][5]; has(p, 0, f[0]); has(p, 1, f[1]); char c[200]; snprintf(c, sizeof c, "  {up %+.0f mid %+.0f out %+.0f safe %+.0f press %+.0f}", f[0][0] - f[1][0], f[0][1] - f[1][1], f[0][2] - f[1][2], f[0][3] - f[1][3], f[0][4] - f[1][4]); return o + c;};
  auto table = [&](Node* y, const FB& p, int least, int depth) {std::vector<const Edge*> e; for (auto& q : y->e) if ((int)q.n >= least) e.push_back(&q); std::sort(e.begin(), e.end(), [](auto a, auto b) {return a->n > b->n;}); for (auto q : e) {FB o; fish::play(p, q->m, o); double se = 25 / std::sqrt((double)q->n); printf("%s%-5s %6u games  scores %.1f ±%.1f  judge %+.2f |%s\n", depth ? "    " : "", san(p, q->m).c_str(), q->n, 100 * q->w / q->n, se, (q->judged != NO ? q->judged : q->prior) / 100., main(o, 11).c_str());}};
  table(x, s, 1, 0); std::vector<const Edge*> e; for (auto& q : x->e) e.push_back(&q); std::sort(e.begin(), e.end(), [](auto a, auto b) {return a->n > b->n;});
  for (int i = 0; i < 6 && i < (int)e.size(); i++) {FB o; fish::play(s, e[i]->m, o); printf("\nafter %s, black:\n", san(s, e[i]->m).c_str()); if (Node* y = get(o)) table(y, o, std::max(20u, y->n / 40), 1);}
  printf("\n"); for (int t = 0; t < TEAMS; t++) printf("%-9s (%s) as white:%s\n", TEAM[t], AFTER[t], main(s, 12, t).c_str());
  if (n > 3) {printf("\nthe book's lines: how far the league went along each, and what it plays instead\n"); std::ifstream f(v[3]); for (std::string l; std::getline(f, l);) {auto bar = l.find('|'); std::istringstream is(l.substr(bar + 1)); std::string w, o; FB p = s; int k = 0; for (; is >> w; k++) {int a, b, c = 0; sscanf(w.c_str(), "%d-%d-%d", &a, &b, &c); Node* y = get(p); if (!y || y->n < 100) break; const Edge *q = nullptr, *z = nullptr; for (auto& d : y->e) {if (d.m.from == a && d.m.to == b && d.m.promo == c) q = &d; if (!z || d.n > z->n) z = &d;} if (!q) break; char h[120]; snprintf(h, sizeof h, " %s(%.0f/%u%s", san(p, q->m).c_str(), 100 * q->w / std::max(1u, q->n), q->n, q == z ? ")" : ""); o += h; if (q != z) {snprintf(h, sizeof h, ", %s %.0f/%u)", san(p, z->m).c_str(), 100 * z->w / z->n, z->n); o += h;} FB r; fish::play(p, q->m, r); p = r; if (q->n < 60) break;} printf("%-52s%s\n", l.substr(0, bar).c_str(), o.c_str());}}
  return 0;
}
// two over the book: for each line, one side keeps to it and the other may leave it wherever it likes; what it finds is then played again from scratch, so luck isn't taken for a find
int duo(int n, char** v) {
  static Team T[1]; take(T[0].r, v[2]); whole(T[0].r, T[0].q); bool e = loadEnds(v[4]); int games = atoi(v[5]), k0 = 0, N = 1; if (n > 6) sscanf(v[6], "%d/%d", &k0, &N); std::vector<std::pair<std::string, std::vector<FM>>> L; std::ifstream f(v[3]);
  for (std::string l; std::getline(f, l);) {auto bar = l.find('|'); std::istringstream is(l.substr(bar + 1)); std::vector<FM> m; std::string w; while (is >> w) {int a, b, c = 0; sscanf(w.c_str(), "%d-%d-%d", &a, &b, &c); m.push_back({(u8)a, (u8)b, (u8)c, 0});} L.push_back({l.substr(0, bar), m});}
  std::vector<std::string> out(L.size() * 2);
#pragma omp parallel
  {Hands H(&T[0].q, getenv("POS") ? atol(getenv("POS")) : 2000, e);
#pragma omp for schedule(dynamic, 1)
    for (int i = 0; i < (int)L.size() * 2; i++) {if (i / 2 % N != k0) continue; auto& line = L[i / 2].second; int free = i % 2; Archive A; Rng g(i * 101 + 7); std::ostringstream o;
      auto from = [&](const FB& p0, const std::vector<FB>& before, uint32_t salt, int loose) {Game G; for (auto& q : H.two) q->anew(fish::Tables::mix(salt)); G.p = p0; G.seen.clear(); G.stand(); Rng h(salt); for (int ply = 0; ply < 240 && G.end == fish::ON; ply++) {int x; FM m; if (ply < loose) H.two[0]->f->human(G.p, 4, 30, h() * 77ull + ply, &m); else {m = H.two[G.p.turn]->move(G.p, &x); if (std::abs(x) > fish::SURE) return ((x > 0) == (G.p.turn == free)) ? 1. : 0.;} FB was = G.p; G.go(m); for (auto& q : H.two) q->stood(was, G.p);} return G.end == fish::DRAW || G.end == fish::ON ? .5 : (G.end == fish::WIN_W) == (free == 0) ? 1. : 0.;};
      for (int k = 0; k < games; k++) {FB p; fish::read(p, fish::START, 0); std::vector<std::pair<u64, int>> path; int ply = 0; for (; ply < (int)line.size(); ply++) {FM m = line[ply]; bool left = false; if (p.turn == free && ply > 1) {   // the first move of each is what the opening and the defence are: how to play them is the question
          auto& a = A.of(p.key).at; if (!a.count(p.key)) a[p.key] = open(*H.small, p, ply); study(A, *H.judge, p); Node& x = a[p.key]; int c = choose(x, OLD, g, .1); path.push_back({p.key, c}); left = !(x.e[c].m == m); m = x.e[c].m;} FB q; fish::play(p, m, q); p = q; if (left) break;}
        double y = from(p, {}, g(), 3); for (auto& [key, c] : path) {Node& x = A.of(key).at[key]; x.n++; x.e[c].n++; x.e[c].w += y;}}
      // the finds: at each of its moves the best other one, then both played again
      FB p; fish::read(p, fish::START, 0); struct Find {int ply; FB at; FM book, other; double a, b;}; std::vector<Find> F; for (int ply = 0; ply < (int)line.size(); ply++) {if (p.turn == free && ply > 1) {auto it = A.of(p.key).at.find(p.key); if (it == A.of(p.key).at.end()) break; Node& x = it->second; const Edge *bk = nullptr, *z = nullptr; for (auto& q : x.e) {if (q.m == line[ply]) bk = &q; else if (q.n >= 12 && (!z || say(q, OLD) > say(*z, OLD))) z = &q;} if (bk && z) F.push_back({ply, p, bk->m, z->m, say(*bk, OLD), say(*z, OLD)});} FB q; fish::play(p, line[ply], q); p = q;}
      std::sort(F.begin(), F.end(), [](auto& a, auto& b) {return a.b - a.a > b.b - b.a;}); double end = 0; for (int k = 0; k < 120; k++) end += from(p, {}, g(), 4); char c[200]; snprintf(c, sizeof c, "%-52s %s may leave it | at its end that side scores %.1f", L[i / 2].first.c_str(), free ? "black" : "white", end / 1.2); o << c;
      for (int j = 0; j < (int)F.size() && j < 2; j++) {auto& q = F[j]; if (j && q.b < q.a) break; double s[2] = {}; for (int z = 0; z < 2; z++) {FB x; fish::play(q.at, z ? q.other : q.book, x); Rng h(4000 + i); for (int k = 0; k < 240; k++) s[z] += from(x, {}, h(), 3);} snprintf(c, sizeof c, " | %d%s %s %.1f, %s %.1f", q.ply / 2 + 1, q.ply % 2 ? "..." : ".", san(q.at, q.book).c_str(), s[0] / 2.4, san(q.at, q.other).c_str(), s[1] / 2.4); o << c;}
      out[i] = o.str();
#pragma omp critical
      {puts(out[i].c_str()); fflush(stdout);}}}
  return 0;
}
// is the archive worth anything? One side takes its opening from it, the other is a network that never met it; and the same games again without it
//   league book <folder> <net> <rival> <games> <positions> <ends> [the rival's own folder]   with it, the second half is book against book
int book(int n, char** v) {
  static Archive A, Z; load(A, std::string(v[2]) + "/archive"); bool both = n > 8 && load(Z, std::string(v[8]) + "/archive"); static Team T[2]; for (int t = 0; t < 2; t++) take(T[t].r, v[3 + t]), whole(T[t].r, T[t].q); int games = atoi(v[5]); long pos = atol(v[6]); bool e = loadEnds(v[7]); int R[2][3] = {}; long used = 0;
#pragma omp parallel reduction(+ : used)
  {Hands H(&T[0].q, pos, e);
#pragma omp for schedule(dynamic, 1)
    for (int i = getenv("ONLYBOOK") ? games : 0; i < games * 2; i++) {int with = i >= games, k0 = i % games, side = k0 & 1; Rng g(k0 * 31 + 9), h(k0 * 77 + 5); Game G; for (int w = 0; w < 2; w++) H.two[w]->f->net = &T[w == side ? 0 : 1].q, H.two[w]->anew(k0 + 1); bool in[2] = {bool(with), with && both}; int res = 9;   // the same luck for both halves: the rival plays its first three moves a little loosely, so no two games are one
      for (int ply = 0; ply < 260 && G.end == fish::ON; ply++) {int w = G.p.turn, x = 0; FM m{}; bool got = false;
        int mine = w == side ? 0 : 1; if (ply < 44) {if (in[mine]) {auto& a = (mine ? Z : A).of(G.p.key).at; auto it = a.find(G.p.key); if (it == a.end() || !settled(it->second, h, m)) in[mine] = false; else got = true, used += !mine;}}
        if (!got) {if (ply < 6 && !(with && (w == side || both))) H.two[w]->f->human(G.p, 4, 30, g() * 77ull + ply, &m); else m = H.two[w]->move(G.p, &x); if (std::abs(x) > fish::SURE) {res = (x > 0) == (w == 0) ? 1 : -1; break;}}
        FB was = G.p; G.go(m); for (auto& q : H.two) q->stood(was, G.p);}
      if (res == 9) res = G.end == fish::WIN_W ? 1 : G.end == fish::WIN_B ? -1 : 0; if (side) res = -res;
#pragma omp critical
      R[with][res + 1]++;}}
  for (int w = getenv("ONLYBOOK") ? 1 : 0; w < 2; w++) {double r = (R[w][2] + R[w][1] / 2.) / games; printf("%s the archive: won %d drawn %d lost %d, %.1f%% +-%.1f\n", w ? "with" : "without", R[w][2], R[w][1], R[w][0], 100 * r, 50 * std::sqrt(1 - (double)R[w][1] / games) / std::sqrt((double)games)); } printf("%.1f moves a game from it\n", (double)used / games); return 0;
}
// a loose move to begin a game with, so that no two are alike, but never a mistake: a short look proposes it, a proper one has to agree it costs next to nothing. Without that one trap can fill
// a whole test: after 1. b4 a6 the short look walked white into 2. a4 a5 in 56 of 200 games, and b4 came out at 36%
inline void loose(Hands& H, const FB& p, uint64_t dice, FM& m) {
  int best, now; FM good = H.two[p.turn]->move(p, &best); H.two[p.turn]->f->human(p, 4, 60, dice, &m); if (m.from == good.from && m.to == good.to) return;
  FB q; fish::play(p, m, q); H.two[q.turn]->move(q, &now); if (-now < best - 25) m = good;
}
// what an opening could be worth at the very most: one side thinks <long> positions a move for its own first moves (from which on it plays as ever), and the same games again without it
//   league early <net> <rival> <games> <positions> <long> <its own moves> <ends>
int early(int n, char** v) {
  static Team T[2]; for (int t = 0; t < 2; t++) take(T[t].r, v[2 + t]), whole(T[t].r, T[t].q); int games = atoi(v[4]); long pos = atol(v[5]), deep = atol(v[6]); int own = atoi(v[7]); bool e = loadEnds(v[8]); int R[2][3] = {}; double dif = 0, dif2 = 0; std::vector<int> got(games * 2);
#pragma omp parallel
  {Hands H(&T[0].q, pos, e); auto sage = std::make_unique<Player>(&T[0].q, deep, e, 18);
#pragma omp for schedule(dynamic, 1)
    for (int i = 0; i < games * 2; i++) {int with = i & 1, k0 = i >> 1, side = k0 & 1; uint64_t salt = fish::Tables::mix(k0 / 2 + 1); Rng h(salt); Game G; for (int w = 0; w < 2; w++) H.two[w]->f->net = &T[w == side ? 0 : 1].q, H.two[w]->anew(salt); sage->anew(salt); int res = 9;
      for (int ply = 0; ply < 260 && G.end == fish::ON; ply++) {int w = G.p.turn, x = 0; FM m{}; if (ply < 4) loose(H, G.p, h() * 77ull + ply, m); else {bool long_ = with && w == side && (ply - 4) / 2 < own; m = (long_ ? *sage : *H.two[w]).move(G.p, &x); if (std::abs(x) > fish::SURE) {res = (x > 0) == (w == 0) ? 1 : -1; break;}}
        FB was = G.p; G.go(m); for (auto& q : H.two) q->stood(was, G.p); sage->stood(was, G.p);}
      if (res == 9) res = G.end == fish::WIN_W ? 1 : G.end == fish::WIN_B ? -1 : 0; got[i] = side ? -res : res;}}
  for (int i = 0; i < games * 2; i++) R[i & 1][got[i] + 1]++; for (int k = 0; k < games; k++) {double d = (got[k * 2 + 1] - got[k * 2]) / 2.; dif += d; dif2 += d * d;}
  for (int w = 0; w < 2; w++) printf("%s: won %d drawn %d lost %d, %.1f%%\n", w ? "with the long look" : "without           ", R[w][2], R[w][1], R[w][0], 100 * (R[w][2] + R[w][1] / 2.) / games);
  dif /= games; printf("worth %+.1f +-%.1f (%ld for its first %d moves after the loose ones, else %ld)\n", 100 * dif, 100 * std::sqrt((dif2 / games - dif * dif) / games), deep, own, pos); return 0;
}
// two leagues that grew up apart, put together: every move's games added up, the judge who looked deeper believed, the first folder's networks and notes kept. merge <out> <folder> <folder> ...
int merge(int n, char** v) {
  static Archive A; for (int k = 3; k < n; k++) {static Archive B; for (auto& x : B.s) x.at.clear(); if (!load(B, std::string(v[k]) + "/archive")) {printf("no archive in %s\n", v[k]); return 1;} long met = 0, fresh = 0;
    for (int z = 0; z < 256; z++) for (auto& [key, x] : B.s[z].at) {auto [it, isNew] = A.s[z].at.try_emplace(key, x); if (isNew) {fresh++; continue;} met++; Node& y = it->second; bool deeper = x.looked > y.looked; y.n += x.n; y.looked = std::max(y.looked, x.looked); y.ply = std::min(y.ply, x.ply); for (auto& q : x.e) for (auto& r : y.e) if (r.m == q.m) {r.n += q.n; r.w += q.w; for (int t = 0; t < TEAMS; t++) r.tn[t] += q.tn[t], r.tw[t] += q.tw[t]; if (q.judged != NO && (r.judged == NO || deeper)) r.judged = q.judged;}}
    printf("%s: %ld positions new, %ld known already\n", v[k], fresh, met);}
  std::filesystem::create_directories(v[2]); save(A, std::string(v[2]) + "/archive"); {static Archive B; if (!load(B, std::string(v[2]) + "/archive") || B.size() != A.size()) {printf("NOT SAVED: %s\n", v[2]); return 1;}}
  for (auto& f : std::filesystem::directory_iterator(v[3])) if (f.path().filename() != "archive") std::filesystem::copy_file(f.path(), std::filesystem::path(v[2]) / f.path().filename(), std::filesystem::copy_options::overwrite_existing);   // the first league's players and notes go on
  printf("%zu positions\n", A.size()); return 0;
}
// the duo's finds, tried again: a find is the best of many, so some of it is luck. Each is played out with fresh luck by two different networks in turn, the book's move and the other
// over the same games; and the end of every line, with how many rows further up its pawns stand
//   league again <net> <net> <lines.txt> <duo.txt> <ends> <games a move> <positions> [least the duo made of it]
int again(int n, char** v) {
  static Team T[2]; for (int t = 0; t < 2; t++) take(T[t].r, v[2 + t]), whole(T[t].r, T[t].q); bool e = loadEnds(v[6]); int games = atoi(v[7]); long pos = atol(v[8]); double least = n > 9 ? atof(v[9]) : 5; struct Job {std::string name, book, other; FB a, b; int turn, ply; double had[2]; double s[2][2]{}; bool end; float up;}; std::vector<Job> J; std::map<std::string, std::vector<FM>> L; std::vector<std::string> order;
  {std::ifstream f(v[4]); for (std::string l; std::getline(f, l);) {auto bar = l.find('|'); std::istringstream is(l.substr(bar + 1)); std::vector<FM> m; std::string w; while (is >> w) {int a, b, c = 0; sscanf(w.c_str(), "%d-%d-%d", &a, &b, &c); m.push_back({(u8)a, (u8)b, (u8)c, 0});} L[l.substr(0, bar)] = m; order.push_back(l.substr(0, bar));}}
  for (auto& k : order) {FB p; fish::read(p, fish::START, 0); for (auto m : L[k]) {FB q; fish::play(p, m, q); p = q;} float f[2][5]; has(p, 0, f[0]); has(p, 1, f[1]); Job j{k, "", "", p, p, 0, (int)L[k].size(), {}, {}, true, f[0][0] - f[1][0]}; J.push_back(j);}
  {std::ifstream f(v[5]); for (std::string l; std::getline(f, l);) {std::string name = l.substr(0, 52); while (name.size() && name.back() == ' ') name.pop_back(); if (!L.count(name)) continue; size_t at = l.find("scores"); while ((at = l.find(" | ", at)) != std::string::npos) {at += 3; int mv; char dots[8] = {}, bk[16], ot[16]; float x, y; if (sscanf(l.c_str() + at, "%d%7[.] %15s %f, %15s %f", &mv, dots, bk, &x, ot, &y) != 6 || y - x < least) continue;
        int ply = (mv - 1) * 2 + (strlen(dots) > 1); FB p; fish::read(p, fish::START, 0); for (int k = 0; k < ply; k++) {FB q; fish::play(p, L[name][k], q); p = q;} fish::List M; fish::moves(p, M); Job j{name, bk, ot, p, p, p.turn, ply, {x, y}, {}, false, 0}; int got = 0; for (int i = 0; i < M.n; i++) {FB q; fish::play(p, M.m[i], q); if (san(p, M.m[i]) == bk) j.a = q, got |= 1; if (san(p, M.m[i]) == ot) j.b = q, got |= 2;} if (got == 3) J.push_back(j); else printf("? %s %s %s\n", name.c_str(), bk, ot);}}}
#pragma omp parallel
  {Hands H(&T[0].q, pos, e);
#pragma omp for schedule(dynamic, 4) collapse(2)
    for (int k = 0; k < games; k++) for (int i = 0; i < (int)J.size(); i++) {Job& j = J[i]; int net = k & 1; for (int z = 0; z < (j.end ? 1 : 2); z++) {Game G; uint32_t salt = 900001 + k / 2 * 131 + i * 7; for (auto& q : H.two) q->f->net = &T[net].q, q->anew(fish::Tables::mix(salt)); G.p = z ? j.b : j.a; G.seen.clear(); G.stand(); Rng h(salt); int res = 9;
        for (int ply = 0; ply < 240 && G.end == fish::ON; ply++) {int x; FM m; if (ply < 4) loose(H, G.p, h() * 77ull + ply, m); else {m = H.two[G.p.turn]->move(G.p, &x); if (std::abs(x) > fish::SURE) {res = (x > 0) == (G.p.turn == 0) ? 2 : 0; break;}} FB was = G.p; G.go(m); for (auto& q : H.two) q->stood(was, G.p);}
        if (res == 9) res = G.end == fish::WIN_W ? 2 : G.end == fish::WIN_B ? 0 : 1; if (j.turn) res = 2 - res;
#pragma omp atomic
        j.s[z][net] += res / 2.;}}}
  double h = games / 2 / 100.; printf("the end of each line, white's score (two networks), and how many rows further up white's pawns stand\n"); for (auto& j : J) if (j.end) printf("%-52s %.1f  (%.1f, %.1f)  %+.0f\n", j.name.c_str(), (j.s[0][0] + j.s[0][1]) / h / 2, j.s[0][0] / h, j.s[0][1] / h, j.up);
  printf("\nthe finds again: what the duo had, and now (two networks), for the side that moves\n"); for (auto& j : J) if (!j.end) printf("%-52s %d%s %-5s %.1f %-5s %.1f | now %.1f %.1f = %+.1f (%+.1f, %+.1f)\n", j.name.c_str(), j.ply / 2 + 1, j.turn ? "..." : ".", j.book.c_str(), j.had[0], j.other.c_str(), j.had[1], (j.s[0][0] + j.s[0][1]) / h / 2, (j.s[1][0] + j.s[1][1]) / h / 2, (j.s[1][0] + j.s[1][1] - j.s[0][0] - j.s[0][1]) / h / 2, (j.s[1][0] - j.s[0][0]) / h, (j.s[1][1] - j.s[0][1]) / h);
  return 0;
}
int main(int n, char** v) {std::string how = n > 1 ? v[1] : ""; return how == "run" ? run(n, v) : how == "report" ? report(n, v) : how == "duo" ? duo(n, v) : how == "book" ? book(n, v) : how == "merge" ? merge(n, v) : how == "again" ? again(n, v) : how == "early" ? early(n, v) : (puts("league run|report|duo|book|merge|again|early"), 1);}
