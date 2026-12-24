// Crimson Fish's bench: small measurements on Red Fish, outside the repo. Built on train.cpp as league.cpp is.
//   lab gen <net> <count> <ends> <out> [seed] [lo hi]        fair, varied starting positions (a new seed, starts nobody else has);
//                                                            lo hi: kept only if the long look's score is that far from level (default 0 45),
//                                                            slightly uneven starts, so equals at depth stop drawing nearly every game
//   lab match <netA> <nodesA> <optA> <netB> <nodesB> <optB> <openings> <pairs> <ttbits> <ends> [seed]
//   lab labels <net> <openings> <samples> <ends> <play nodes>   what a short look gets wrong, judged by a long one
#define LEAGUE
#include "train.cpp"
#undef main
#include <mutex>
#include <set>
#include <map>
using fish::u64;
static fish::Net* loadNet(const char* f) {Real* r = new Real; take(*r, f); fish::Net* q = new fish::Net; whole(*r, *q); delete r; return q;}
static std::string str(const FB& p) {std::string t; for (int s = 0; s < 36; s++) t += ".PNBRQK..pnbrqk"[p.b[s]]; return t;}
struct Start {std::string b; int turn;};
static std::vector<Start> readStarts(const char* f) {std::vector<Start> o; std::ifstream i(f); std::string b; int t; while (i >> b >> t) o.push_back({b, t}); return o;}
static void begin(Game& G, const Start& s) {fish::read(G.p, s.b.c_str(), s.turn); G.seen.clear(); G.end = fish::ON; G.stand();}
// the result for white: 1, .5, 0; or -1 while it goes on. A mate seen or a solved ending ends it
static double ended(const Game& G, bool e, int x, bool searched) {
  if (G.end != fish::ON) return G.end == fish::WIN_W ? 1 : G.end == fish::WIN_B ? 0 : .5;
  int n; if (e && fish::pop(G.p.own[0] | G.p.own[1]) <= 4 && ENDS.probe(G.p, n)) return n == 0 ? .5 : (n > 0) == (G.p.turn == 0) ? 1 : 0;
  if (searched && std::abs(x) > fish::SURE) return (x > 0) == (G.p.turn == 0) ? 1 : 0;
  return -1;
}
static fish::End stands(const FB& p, fish::List& L) {auto x = fish::quick(p); if (x != fish::ON) return x; fish::moves(p, L); return L.n ? fish::ON : fish::checked(p, p.turn) ? (p.turn ? fish::WIN_W : fish::WIN_B) : fish::DRAW;}
int main(int n, char** v) {
  std::string how = n > 1 ? v[1] : ""; nowS();
  if (how == "gen") {
    fish::Net* q = loadNet(v[2]); int count = atoi(v[3]); bool e = loadEnds(v[4]); unsigned seed = n > 6 ? atoi(v[6]) : 1234; int lo = n > 7 ? atoi(v[7]) : 0, hi = n > 8 ? atoi(v[8]) : 45; std::map<u64, Start> got; std::mutex mu; int tries = 0;
#pragma omp parallel
    {Player S(q, 3000, e, 16), J(q, 400000, e, 20); Rng g(seed + omp_get_thread_num() * 77);
      for (;;) {{std::lock_guard l(mu); if ((int)got.size() >= count) break; tries++;}
        Game G; int plies = 4 + g() % 5; bool ok = true;
        for (int ply = 0; ply < plies && ok; ply++) {std::vector<std::pair<int, FM>> c; int top = -99999; S.f->forget(); for (int i = 0; i < G.L.n; i++) {FB o; fish::play(G.p, G.L.m[i], o); FM r; int x = -S.f->think(o, 60, 3000, &r); c.push_back({x, G.L.m[i]}); top = std::max(top, x);}
          std::vector<FM> near; for (auto& [x, m] : c) if (x >= top - 30) near.push_back(m); G.go(near[g() % near.size()]); if (G.end != fish::ON) ok = false;}
        if (!ok) continue; J.f->forget(); J.f->np = 0; FM r; int x = J.f->think(G.p, 60, 400000, &r); if (std::abs(x) > hi || std::abs(x) < lo) continue;
        std::lock_guard l(mu); got.try_emplace(G.p.key, Start{str(G.p), G.p.turn});}}
    std::ofstream o(v[5]); for (auto& [k, s] : got) o << s.b << " " << s.turn << "\n"; printf("%zu starts from %d tries, %.0f s\n", got.size(), tries, nowS());
  } else if (how == "match") {
    fish::Net *qa = loadNet(v[2]), *qb = strcmp(v[5], v[2]) ? loadNet(v[5]) : qa; long na = atol(v[3]), nb = atol(v[6]); int oa = atoi(v[4]), ob = atoi(v[7]); auto S = readStarts(v[8]); int pairs = atoi(v[9]), bits = atoi(v[10]); bool e = loadEnds(v[11]); unsigned seed = n > 12 ? atoi(v[12]) : 1;
    std::vector<double> res(pairs * 2); long plies = 0, da = 0, db = 0, ma = 0, mb = 0; double ta = 0, tb = 0; long nda = 0, ndb = 0;
#pragma omp parallel reduction(+ : plies, da, db, ma, mb, ta, tb, nda, ndb)
    {Player A(qa, na, e, bits), B(qb, nb, e, bits); A.f->opt = oa; B.f->opt = ob;
#pragma omp for schedule(dynamic, 1)
      for (int i = 0; i < pairs * 2; i++) {Game G; begin(G, S[(i / 2 + seed * 7919u) % S.size()]); u64 salt = fish::Tables::mix(i / 2 + 1 + seed * 1000003ull); A.anew(salt); B.anew(salt); double r = -1; int ply = 0;
        for (; ply < 400; ply++) {r = ended(G, e, 0, false); if (r >= 0) break; bool mine = (G.p.turn == 0) == (i % 2 == 0); Player& P = mine ? A : B; int x; double t = busyS(); FM m = P.move(G.p, &x); t = busyS() - t; (mine ? ta : tb) += t; (mine ? nda : ndb) += P.f->nodes; (mine ? da : db) += P.f->reached; (mine ? ma : mb)++;
          r = ended(G, e, x, true); if (r >= 0) break; FB was = G.p; G.go(m); A.stood(was, G.p); B.stood(was, G.p);}
        if (r < 0) r = .5; plies += ply; res[i] = i % 2 == 0 ? r : 1 - r;}}
    int w = 0, d = 0, l = 0, pen[5] = {}; double s = 0, s2 = 0; for (int k = 0; k < pairs; k++) {double a = res[2 * k], b = res[2 * k + 1]; for (double x : {a, b}) (x == 1 ? w : x == 0 ? l : d)++; double m = (a + b) / 2; s += m; s2 += m * m; pen[(int)std::lround((a + b) * 2)]++;}
    double mean = s / pairs, se = std::sqrt((s2 / pairs - mean * mean) / pairs), elo = -400 * std::log10(1 / std::clamp(mean, .001, .999) - 1);
    printf("A %s %ld@%d vs B %s %ld@%d | %d pairs | A won %d drawn %d lost %d | %.1f%% +-%.1f (%+.0f elo) | drawn %.0f%% | pairs 0..2: %d %d %d %d %d | %.0f plies | depth A %.1f B %.1f | knps A %.0f B %.0f | %.0f s\n", v[2], na, oa, v[5], nb, ob, pairs, w, d, l, 100 * mean, 100 * se, elo, 100. * d / (2 * pairs), pen[0], pen[1], pen[2], pen[3], pen[4], (double)plies / (2 * pairs), (double)da / ma, (double)db / mb, nda / ta / 1000, ndb / tb / 1000, nowS());
  } else if (how == "labels") {
    fish::Net* q = loadNet(v[2]); auto S = readStarts(v[3]); int samples = atoi(v[4]); bool e = loadEnds(v[5]); long playN = atol(v[6]); const long LV[5] = {1000, 3000, 30000, 300000, 2000000}; const long JUDGE = 1000000; std::vector<std::string> out(samples);
#pragma omp parallel
    {Player P(q, playN, e, 16), T(q, 1, e, 21); Rng g(99 + omp_get_thread_num() * 31);
#pragma omp for schedule(dynamic, 1)
      for (int i = 0; i < samples; i++) {
        for (int tries = 0; tries < 50 && out[i].empty(); tries++) {Game G; begin(G, S[g() % S.size()]); P.anew(g()); int stop = 4 + g() % 60, ply = 0; for (; ply < stop && ended(G, e, 0, false) < 0; ply++) {FM m = P.move(G.p); FB was = G.p; G.go(m); P.stood(was, G.p);}
          if (ended(G, e, 0, false) >= 0 || fish::checked(G.p, G.p.turn)) continue; FB p = G.p; int val[5]; FM mv[5];
          for (int k = 0; k < 5; k++) {T.f->forget(); T.f->np = 0; T.n = LV[k]; val[k] = T.f->think(p, 60, LV[k], &mv[k]);}
          if (std::abs(val[4]) > 1500) continue;   // decided already: nothing to learn about judgement there
          fish::Acc a; fish::fresh(*q, p, a); int st = fish::value(*q, p, a);
          auto child = [&](FM m) {FB o; fish::play(p, m, o); fish::List L; auto x = stands(o, L); if (x != fish::ON) return x == fish::DRAW ? 0 : (x == fish::WIN_W) == (p.turn == 0) ? 29000 : -29000; T.f->forget(); T.f->np = 0; FM r; return -T.f->think(o, 60, JUDGE, &r);};
          int bestv = child(mv[4]); char b[300]; int o = snprintf(b, sizeof b, "%d %d %d", fish::pop(p.own[0] | p.own[1]), ply, st);
          for (int k = 0; k < 5; k++) {int reg = 0; bool same = mv[k] == mv[4]; if (!same) {bool had = false; for (int j = 0; j < k; j++) if (mv[j] == mv[k]) had = true; reg = std::max(0, bestv - child(mv[k]));} o += snprintf(b + o, sizeof b - o, " %d %d %d", val[k], same, reg);}
          out[i] = b;}}}
    for (auto& s : out) if (!s.empty()) puts(s.c_str());
  } else if (how == "deep") {   // lab deep <net> <lines.txt> <nodes> <ends>: what a long look says of the end of each line, for white
    fish::Net* q = loadNet(v[2]); long nodes = atol(v[4]); bool e = loadEnds(v[5]); std::vector<std::pair<std::string, std::vector<FM>>> L; std::ifstream f(v[3]);
    for (std::string l; std::getline(f, l);) {auto bar = l.find('|'); std::istringstream is(l.substr(bar + 1)); std::vector<FM> m; std::string w; while (is >> w) {int a, b, c = 0; sscanf(w.c_str(), "%d-%d-%d", &a, &b, &c); m.push_back({(fish::u8)a, (fish::u8)b, (fish::u8)c, 0});} L.push_back({l.substr(0, bar), m});}
    std::vector<std::string> out(L.size());
#pragma omp parallel for schedule(dynamic, 1)
    for (int i = 0; i < (int)L.size(); i++) {Player T(q, nodes, e, 22); FB p; fish::read(p, fish::START, 0); for (auto m : L[i].second) {FB o; fish::play(p, m, o); p = o;} char b[200]; int o = snprintf(b, sizeof b, "%-52s", L[i].first.c_str());
      for (long nn : {1500l, 30000l, nodes}) {T.f->forget(); T.f->np = 0; FM r; int x = T.f->think(p, 60, nn, &r); o += snprintf(b + o, sizeof b - o, " %+5d (d%d)", p.turn ? -x : x, T.f->reached);} out[i] = b;}
    for (auto& s : out) puts(s.c_str());
  } else if (how == "line") {   // lab line <net> <lines.txt> <nodes> <games a line> <ttbits> <ends> [only lines whose name has one of these, comma separated]
    fish::Net* q = loadNet(v[2]); long nodes = atol(v[4]); int games = atoi(v[5]), bits = atoi(v[6]); bool e = loadEnds(v[7]); std::vector<std::string> only; if (n > 8) {std::istringstream is(v[8]); for (std::string w; std::getline(is, w, ',');) only.push_back(w);}
    std::vector<std::pair<std::string, std::vector<FM>>> L; std::ifstream f(v[3]);
    for (std::string l; std::getline(f, l);) {auto bar = l.find('|'); std::string nm = l.substr(0, bar); bool ok = only.empty(); for (auto& w : only) if (nm.find(w) != nm.npos) ok = true; if (!ok) continue; std::istringstream is(l.substr(bar + 1)); std::vector<FM> m; std::string w; while (is >> w) {int a, b, c = 0; sscanf(w.c_str(), "%d-%d-%d", &a, &b, &c); m.push_back({(fish::u8)a, (fish::u8)b, (fish::u8)c, 0});} L.push_back({nm, m});}
    std::vector<double> sum(L.size()), sq(L.size()), dr(L.size());
#pragma omp parallel
    {Player S(q, 3000, e, 16), A(q, nodes, e, bits), B(q, nodes, e, bits);
#pragma omp for schedule(dynamic, 1) collapse(2)
      for (int k = 0; k < games; k++) for (int i = 0; i < (int)L.size(); i++) {Rng g(k * 7919u + i * 104729u + 5); Game G; for (auto m : L[i].second) G.go(m); G.seen.clear(); G.stand(); u64 salt = fish::Tables::mix(k * 1000 + i + 1); A.anew(salt); B.anew(salt + 1); double r = -1;
        for (int ply = 0; ply < 400; ply++) {r = ended(G, e, 0, false); if (r >= 0) break; FM m; int x = 0; bool searched = false;
          if (ply < 4) {std::vector<std::pair<int, FM>> c; int top = -99999; S.f->forget(); S.f->np = 0; for (int j = 0; j < G.L.n; j++) {FB o; fish::play(G.p, G.L.m[j], o); FM rr; int y = -S.f->think(o, 60, 3000, &rr); c.push_back({y, G.L.m[j]}); top = std::max(top, y);} std::vector<FM> near; for (auto& [y, mm] : c) if (y >= top - 25) near.push_back(mm); m = near[g() % near.size()];}
          else {m = (G.p.turn ? B : A).move(G.p, &x); searched = true; r = ended(G, e, x, true); if (r >= 0) break;}
          FB was = G.p; G.go(m); A.stood(was, G.p); B.stood(was, G.p);}
        if (r < 0) r = .5;
#pragma omp critical
        {sum[i] += r; sq[i] += r * r; dr[i] += r == .5;}}}
    for (int i = 0; i < (int)L.size(); i++) {double m = sum[i] / games; printf("%-52s %5.1f +-%.1f  drawn %.0f%%\n", L[i].first.c_str(), 100 * m, 100 * std::sqrt((sq[i] / games - m * m) / games), 100 * dr[i] / games);}
    printf("%ld positions a move, %d games a line, %.0f s\n", nodes, games, nowS());
  } else puts("lab gen|match|labels|deep|line");
}
