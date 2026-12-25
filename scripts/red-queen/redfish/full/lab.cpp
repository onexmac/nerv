// Crimson Fish's bench: small measurements on Red Fish, outside the repo. Built on train.cpp as league.cpp is.
//   lab gen <net> <count> <ends> <out> [seed] [lo hi]        fair, varied starting positions (a new seed, starts nobody else has);
//                                                            lo hi: kept only if the long look's score is that far from level (default 0 45),
//                                                            slightly uneven starts, so equals at depth stop drawing nearly every game
//   lab match <netA> <nodesA> <optA> <netB> <nodesB> <optB> <openings> <pairs> <ttbits> <ends> [seed]
//   lab duel <netA> <nodesA> <optA> <bookA|-> <netB> <nodesB> <optB> <bookB|-> <pairs> <ttbits> <ends> <seed> <out>
//                                                            the board: real games from the first move, each side with its own switches and opening book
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
// RQ_LOOSE=<half-moves>,<margin>: on the duel board, how many half-moves out of the books are loose near-best moves, and how near
// (within <margin> of the best by a short look). Unset, it is as it was: the game's first four half-moves, within 25. Since both sides
// stop their looks early (switch 19), a few percent more or less thinking seldom changes a move, and games repeat: of 1,600 games
// about 800 differ. More loose half-moves, counted from where the books end, give each pair its own game again
static int LOOSE[2] = {-1, 25};
int main(int n, char** v) {
  std::string how = n > 1 ? v[1] : ""; nowS();
  if (const char* t = getenv("RQ_TM")) sscanf(t, "%d,%d,%d,%d,%d,%d,%d,%d", &fish::TM[0], &fish::TM[1], &fish::TM[2], &fish::TM[3], &fish::TM[4], &fish::TM[5], &fish::TM[6], &fish::TM[7]); if (const char* t = getenv("RQ_LOOSE")) sscanf(t, "%d,%d", &LOOSE[0], &LOOSE[1]); if (const char* t = getenv("RQ_QN")) sscanf(t, "%d,%d,%d,%d", &fish::QN[0], &fish::QN[1], &fish::QN[2], &fish::QN[3]); if (const char* t = getenv("RQ_PR")) sscanf(t, "%d,%d", &fish::PR[0], &fish::PR[1]); if (const char* t = getenv("RQ_TQ")) sscanf(t, "%d,%d,%d,%d,%d,%d,%d", &fish::TQ[0], &fish::TQ[1], &fish::TQ[2], &fish::TQ[3], &fish::TQ[4], &fish::TQ[5], &fish::TQ[6]);   // trying switch 31's numbers without building again
  if (how == "gen") {
    fish::Net* q = loadNet(v[2]); int count = atoi(v[3]); bool e = loadEnds(v[4]); unsigned seed = n > 6 ? atoi(v[6]) : 1234; int lo = n > 7 ? (int)atoll(v[7]) : 0, hi = n > 8 ? (int)atoll(v[8]) : 45; std::map<u64, Start> got; std::mutex mu; int tries = 0;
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
    fish::Net *qa = loadNet(v[2]), *qb = strcmp(v[5], v[2]) ? loadNet(v[5]) : qa; long na = atol(v[3]), nb = atol(v[6]); int oa = (int)atoll(v[4]), ob = (int)atoll(v[7]); auto S = readStarts(v[8]); int pairs = atoi(v[9]), bits = atoi(v[10]); bool e = loadEnds(v[11]); unsigned seed = n > 12 ? atoi(v[12]) : 1;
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
    printf("A %s %ld@%d vs B %s %ld@%d | %d pairs | A won %d drawn %d lost %d | %.1f%% +-%.1f (%+.0f elo) | drawn %.0f%% | pairs 0..2: %d %d %d %d %d | %.0f plies | depth A %.1f B %.1f | knps A %.0f B %.0f | %.0f s | positions a move A %.0f B %.0f\n", v[2], na, oa, v[5], nb, ob, pairs, w, d, l, 100 * mean, 100 * se, elo, 100. * d / (2 * pairs), pen[0], pen[1], pen[2], pen[3], pen[4], (double)plies / (2 * pairs), (double)da / ma, (double)db / mb, nda / ta / 1000, ndb / tb / 1000, nowS(), (double)nda / ma, (double)ndb / mb);
  } else if (how == "labels") {
    fish::Net* q = loadNet(v[2]); auto S = readStarts(v[3]); int samples = (int)atoll(v[4]); bool e = loadEnds(v[5]); long playN = atol(v[6]); const long LV[5] = {1000, 3000, 30000, 300000, 2000000}; const long JUDGE = 1000000; std::vector<std::string> out(samples);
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
          if (ply < 4) {std::vector<std::pair<int, FM>> c; int top = -99999; S.f->forget(); S.f->np = 0; for (int j = 0; j < G.L.n; j++) {FB o; fish::play(G.p, G.L.m[j], o); FM rr; int y = -S.f->think(o, 60, 3000, &rr); c.push_back({y, G.L.m[j]}); top = std::max(top, y);} std::vector<FM> near; for (auto& [y, mm] : c) if (y >= top - LOOSE[1]) near.push_back(mm); m = near[g() % near.size()];}
          else {m = (G.p.turn ? B : A).move(G.p, &x); searched = true; r = ended(G, e, x, true); if (r >= 0) break;}
          FB was = G.p; G.go(m); A.stood(was, G.p); B.stood(was, G.p);}
        if (r < 0) r = .5;
#pragma omp critical
        {sum[i] += r; sq[i] += r * r; dr[i] += r == .5;}}}
    for (int i = 0; i < (int)L.size(); i++) {double m = sum[i] / games; printf("%-52s %5.1f +-%.1f  drawn %.0f%%\n", L[i].first.c_str(), 100 * m, 100 * std::sqrt((sq[i] / games - m * m) / games), 100 * dr[i] / games);}
    printf("%ld positions a move, %d games a line, %.0f s\n", nodes, games, nowS());
  } else if (how == "tree") {   // lab tree <net> <seconds> <file> <ends> <long look> [lines.txt]: the opening tree. Goes on from <file> if it is there
    fish::Net* q = loadNet(v[2]); double secs = atof(v[3]); std::string file = v[4]; bool e = loadEnds(v[5]); long LONG = atol(v[6]); const long QUICK = 20000; const int MAXPLY = 22;
    struct Kid {FM m; int qv; u64 key; bool in;}; struct TN {std::string b; int turn = 0, ply = 0, v = 0, bv = 0; uint32_t n = 0; bool open = false, busy = false, dead = false; std::vector<Kid> kids;};
    std::unordered_map<u64, TN> at; std::mutex mu; long looks = 0;
    {std::ifstream i(file); std::string l; while (std::getline(i, l)) {std::istringstream is(l); u64 k; TN x; int op, de, nk; is >> std::hex >> k >> std::dec >> x.b >> x.turn >> x.ply >> x.v >> x.bv >> x.n >> op >> de >> nk; x.open = op; x.dead = de; for (int j = 0; j < nk; j++) {int a, b, c, qv, in; u64 ck; is >> a >> b >> c >> qv >> in >> std::hex >> ck >> std::dec; x.kids.push_back({FM{(fish::u8)a, (fish::u8)b, (fish::u8)c, 0}, qv, ck, (bool)in});} at[k] = x;} if (at.size()) printf("went on from %zu positions\n", at.size());}
    auto save = [&] {std::ofstream o(file + ".part"); for (auto& [k, x] : at) {o << std::hex << k << std::dec << " " << x.b << " " << x.turn << " " << x.ply << " " << x.v << " " << x.bv << " " << x.n << " " << x.open << " " << x.dead << " " << x.kids.size(); for (auto& c : x.kids) o << " " << (int)c.m.from << " " << (int)c.m.to << " " << (int)c.m.promo << " " << c.qv << " " << c.in << " " << std::hex << c.key << std::dec; o << "\n";} o.close(); rename((file + ".part").c_str(), file.c_str());};
    // what a position is worth to the side to move: over, or a look of n positions
    auto look = [&](Player& T, const FB& p, long n, bool& dead) {fish::List L; auto x = stands(p, L); dead = x != fish::ON; if (dead) return x == fish::DRAW ? 0 : (x == fish::WIN_W) == (p.turn == 0) ? 29000 : -29000; T.f->forget(); T.f->np = 0; FM r; return std::clamp(T.f->think(p, 60, n, &r), -29000, 29000);};
    auto node = [&](Player& T, const FB& p, int ply) {{std::lock_guard l(mu); if (at.count(p.key)) return;} bool dead; int x = look(T, p, LONG, dead); std::lock_guard l(mu); if (at.count(p.key)) return; TN t; t.b = str(p); t.turn = p.turn; t.ply = ply; t.v = t.bv = x; t.dead = dead; at[p.key] = t; looks++;};
    auto backup = [&] {std::vector<TN*> all; for (auto& [k, x] : at) all.push_back(&x); std::sort(all.begin(), all.end(), [](TN* a, TN* b) {return a->ply > b->ply;}); for (int pass = 0; pass < 3; pass++) for (TN* x : all) if (x->open) {int b = -99999; for (auto& c : x->kids) if (c.in) {auto it = at.find(c.key); if (it != at.end()) b = std::max(b, -it->second.bv);} if (b > -99999) x->bv = b;}};
    // a position opened: every move gets a quick look, the best few a long one. force: a move that gets a long look whatever the quick one said
    auto expand = [&](Player& S, Player& T, u64 key, const FM* force) {
      FB p; int ply; {std::lock_guard l(mu); TN& x = at[key]; fish::read(p, x.b.c_str(), x.turn); ply = x.ply; if (x.open) {if (!force) return; for (auto& c : x.kids) if (c.m == *force && c.in) return;}}
      fish::List L; fish::moves(p, L); std::vector<Kid> kids; for (int i = 0; i < L.n; i++) {FB o; fish::play(p, L.m[i], o); bool dead; int x = -look(S, o, QUICK, dead); kids.push_back({L.m[i], x, o.key, false});}
      std::sort(kids.begin(), kids.end(), [](auto& a, auto& b) {return a.qv > b.qv;}); int margin = ply < 2 ? 100000 : 60, width = ply < 2 ? 99 : 5;
      for (int i = 0; i < (int)kids.size(); i++) if ((i < width && kids[i].qv >= kids[0].qv - margin) || i < 2 || (force && kids[i].m == *force)) kids[i].in = true;
      {std::lock_guard l(mu); TN& x = at[key]; if (x.open) for (auto& c : x.kids) if (c.in) for (auto& k : kids) if (k.m == c.m) k.in = true;}
      for (auto& k : kids) if (k.in) {FB o; fish::play(p, k.m, o); node(T, o, ply + 1);}
      std::lock_guard l(mu); TN& x = at[key]; x.kids = kids; x.open = true; x.busy = false;};
    FB start; fish::read(start, fish::START, 0);
    {Player T(q, LONG, e, 20); node(T, start, 0);}
    std::vector<u64> bookEnds; int share = getenv("BOOKSHARE") ? atoi(getenv("BOOKSHARE")) : 0;   // BOOKSHARE: of a hundred walks, how many begin at the end of a book line, so each line's own middle game is looked into
    if (n > 7) {   // the book's lines go in first, each of their moves with a long look
      std::vector<std::vector<FM>> L; std::ifstream f(v[7]); for (std::string l; std::getline(f, l);) {auto bar = l.find('|'); std::istringstream is(l.substr(bar + 1)); std::vector<FM> m; std::string w; while (is >> w) {int a, b, c = 0; sscanf(w.c_str(), "%d-%d-%d", &a, &b, &c); m.push_back({(fish::u8)a, (fish::u8)b, (fish::u8)c, 0});} L.push_back(m);}
      int longest = 0; for (auto& m : L) longest = std::max(longest, (int)m.size()); for (auto& m : L) {FB p = start; for (auto x : m) {FB o; fish::play(p, x, o); p = o;} bookEnds.push_back(p.key);}
      for (int ply = 0; ply <= longest; ply++) {
#pragma omp parallel
        {Player S(q, QUICK, e, 18), T(q, LONG, e, 20);
#pragma omp for schedule(dynamic, 1)
          for (int i = 0; i < (int)L.size(); i++) {if (ply > (int)L[i].size()) continue; FB p = start; for (int k = 0; k < ply; k++) {FB o; fish::play(p, L[i][k], o); p = o;} {std::lock_guard l(mu); if (!at.count(p.key)) continue; TN& x = at[p.key]; if (x.dead || x.busy) continue; if (x.open && ply == (int)L[i].size()) continue; x.busy = true;} expand(S, T, p.key, ply < (int)L[i].size() ? &L[i][ply] : nullptr);}}}
      {std::lock_guard l(mu); for (auto& [k, x] : at) x.busy = false; backup(); save();} printf("the book is in: %zu positions, %.0f s\n", at.size(), nowS()); fflush(stdout);}
    double saved = nowS();
#pragma omp parallel
    {Player S(q, QUICK, e, 18), T(q, LONG, e, 20); Rng g(4242 + omp_get_thread_num() * 911 + (unsigned)time(0)); int me = omp_get_thread_num();
      while (nowS() < secs) {
        u64 leaf = 0; {std::lock_guard l(mu); u64 k = start.key; std::vector<u64> path; if (share && bookEnds.size() && (int)(g() % 100) < share) {u64 b = bookEnds[g() % bookEnds.size()]; if (at.count(b)) k = b;}
          for (int depth = 0; depth < MAXPLY + 1; depth++) {TN& x = at[k]; path.push_back(k); if (!x.open) {if (!x.busy && !x.dead && depth < MAXPLY) {x.busy = true; leaf = k;} break;}
            double best = -1e18; u64 to = 0; for (auto& c : x.kids) if (c.in) {auto it = at.find(c.key); if (it == at.end()) continue; double u = (g() + .5) / 4294967296., gum = -std::log(-std::log(u)); double s = -it->second.bv + 12 * gum - 8 * std::log2(1. + it->second.n); if (s > best) best = s, to = c.key;} if (!to) break; k = to;}
          for (u64 pk : path) at[pk].n++;}
        if (leaf) expand(S, T, leaf, nullptr);
        if (me == 0 && nowS() - saved > 240) {std::lock_guard l(mu); backup(); save(); saved = nowS(); printf("%.0f s: %zu positions\n", nowS(), at.size()); fflush(stdout);}}}
    backup(); save(); printf("%zu positions, %.0f s\n", at.size(), nowS());
  } else if (how == "mid") {   // lab mid <net> <starts: name|moves> <positions> <games a start> <ttbits> <ends> <out>: the middle games each start leads to, a row a game and a row every other move
    fish::Net* q = loadNet(v[2]); long nodes = atol(v[4]); int games = atoi(v[5]), bits = atoi(v[6]); bool e = loadEnds(v[7]); std::ofstream out(v[8]); std::mutex mu;
    std::vector<std::pair<std::string, std::vector<FM>>> L; std::ifstream f(v[3]);
    for (std::string l; std::getline(f, l);) {auto bar = l.find('|'); std::istringstream is(l.substr(bar + 1)); std::vector<FM> m; std::string w; while (is >> w) {int a, b, c = 0; sscanf(w.c_str(), "%d-%d-%d", &a, &b, &c); m.push_back({(fish::u8)a, (fish::u8)b, (fish::u8)c, 0});} L.push_back({l.substr(0, bar), m});}
#pragma omp parallel
    {Player S(q, 3000, e, 16), A(q, nodes, e, bits), B(q, nodes, e, bits);
#pragma omp for schedule(dynamic, 1) collapse(2)
      for (int k = 0; k < games; k++) for (int i = 0; i < (int)L.size(); i++) {Rng g(k * 7919u + i * 104729u + 11); Game G; for (auto m : L[i].second) G.go(m); G.seen.clear(); G.stand(); u64 salt = fish::Tables::mix(k * 1000 + i + 1); A.anew(salt); B.anew(salt + 1); A.n = nodes * (90 + g() % 21) / 100; B.n = nodes * (90 + g() % 21) / 100; double r = -1; std::ostringstream o; const char* why = "rule"; int ply = 0;   // each side's thinking a little different every game, or the same game is played thirty times
        for (; ply < 400; ply++) {r = ended(G, e, 0, false); if (r >= 0) {if (G.end == fish::ON) why = "ends"; break;} FM m; int x = 0;
          if (ply < 4) {std::vector<std::pair<int, FM>> c; int top = -99999; S.f->forget(); S.f->np = 0; for (int j = 0; j < G.L.n; j++) {FB o2; fish::play(G.p, G.L.m[j], o2); FM rr; int y = -S.f->think(o2, 60, 3000, &rr); c.push_back({y, G.L.m[j]}); top = std::max(top, y);} std::vector<FM> near; for (auto& [y, mm] : c) if (y >= top - LOOSE[1]) near.push_back(mm); m = near[g() % near.size()];}
          else {m = (G.p.turn ? B : A).move(G.p, &x); r = ended(G, e, x, true); if (r >= 0) {why = "seen"; break;} o << "P " << i << " " << k << " " << ply << " " << str(G.p) << " " << (int)G.p.turn << " " << (G.p.turn ? -x : x) << " " << (int)m.from << " " << (int)m.to << " " << (int)m.promo << "\n";}
          FB was = G.p; G.go(m); A.stood(was, G.p); B.stood(was, G.p);}
        if (r < 0) r = .5; o << "G " << i << " " << k << " " << L[i].first << "|" << r << "|" << ply << "|" << why << "|" << str(G.p) << "\n"; std::lock_guard l(mu); out << o.str(); out.flush();}}
    printf("%.0f s\n", nowS());
  } else if (how == "duel") {   // lab duel <netA> <nodesA> <optA> <bookA|-> <netB> <nodesB> <optB> <bookB|-> <pairs> <ttbits> <ends> <seed> <out>: the board. Real games from the first move, A against B, each pair played with both colours. A player plays its own book (lines as in book-lines.txt) wherever the position is in it; out of it, the first four plies are loose near-best moves, the same in both games of a pair, and each side thinks a little more or less every pair, so no two pairs are the same game. A row a game in <out>: pair, who A was, A's result, plies, how it ended, how many moves each took from its book, the moves
    fish::Net *qa = loadNet(v[2]), *qb = strcmp(v[6], v[2]) ? loadNet(v[6]) : qa; long na = atol(v[3]), nb = atol(v[7]); int oa = (int)atoll(v[4]), ob = (int)atoll(v[8]), pairs = atoi(v[10]), bits = atoi(v[11]); bool e = loadEnds(v[12]); unsigned seed = atoi(v[13]); std::ofstream out(v[14]); std::mutex mu;
    auto book = [](const char* f) {std::map<u64, std::vector<FM>> B; if (!strcmp(f, "-")) return B; std::ifstream i(f); for (std::string l; std::getline(i, l);) {auto bar = l.find('|'); std::istringstream is(bar == l.npos ? l : l.substr(bar + 1)); Game G; std::string w;
        while (is >> w && G.end == fish::ON) {int a, b, c = 0; if (sscanf(w.c_str(), "%d-%d-%d", &a, &b, &c) < 2) break; int at = -1; for (int j = 0; j < G.L.n; j++) if (G.L.m[j].from == a && G.L.m[j].to == b && G.L.m[j].promo == c) at = j; if (at < 0) break; FM m = G.L.m[at]; auto& t = B[G.p.key]; bool has = false; for (auto& x : t) if (x.from == m.from && x.to == m.to && x.promo == m.promo) has = true; if (!has) t.push_back(m); G.go(m);}} return B;};
    auto ba = book(v[5]), bb = book(v[9]); std::vector<double> res(pairs * 2); long plies = 0, fa = 0, fb = 0;
    long nda = 0, ndb = 0, ma = 0, mb = 0;   // the positions each side really used, and over how many moves
#pragma omp parallel reduction(+ : plies, fa, fb, nda, ndb, ma, mb)
    {Player S(qa, 3000, e, 16), A(qa, na, e, bits), B(qb, nb, e, bits); A.f->opt = oa; B.f->opt = ob;
#pragma omp for schedule(dynamic, 1)
      for (int i = 0; i < pairs * 2; i++) {int k = i / 2; bool aw = i % 2 == 0; Rng g(k * 7919u + seed * 104729u + 17); Game G; u64 salt = fish::Tables::mix(k + 1 + seed * 1000003ull); A.anew(salt); B.anew(salt + 1); A.n = na * (90 + g() % 21) / 100; B.n = nb * (90 + g() % 21) / 100;
        double r = -1; std::ostringstream o; const char* why = "rule"; int ply = 0, ua = 0, ub = 0; int outp = 0;   // half-moves played out of the books so far
        for (; ply < 400; ply++) {r = ended(G, e, 0, false); if (r >= 0) {if (G.end == fish::ON) why = "ends"; break;} bool mine = (G.p.turn == 0) == aw; auto& bk = mine ? ba : bb; FM m; int x = 0; unsigned pick = g(); auto it = bk.find(G.p.key);
          if (it != bk.end()) {m = it->second[pick % it->second.size()]; (mine ? ua : ub)++;}
          else if (LOOSE[0] < 0 ? ply < 4 : outp < LOOSE[0]) {outp++; std::vector<std::pair<int, FM>> c; int top = -99999; S.f->forget(); S.f->np = 0; for (int j = 0; j < G.L.n; j++) {FB o2; fish::play(G.p, G.L.m[j], o2); FM rr; int y = -S.f->think(o2, 60, 3000, &rr); c.push_back({y, G.L.m[j]}); top = std::max(top, y);} std::vector<FM> near; for (auto& [y, mm] : c) if (y >= top - LOOSE[1]) near.push_back(mm); m = near[pick % near.size()];}
          else {outp++; m = (mine ? A : B).move(G.p, &x); (mine ? nda : ndb) += (mine ? A : B).f->nodes; (mine ? ma : mb)++; r = ended(G, e, x, true); if (r >= 0) {why = "seen"; break;}}
          o << " " << (int)m.from << "-" << (int)m.to; if (m.promo) o << "-" << (int)m.promo; FB was = G.p; G.go(m); A.stood(was, G.p); B.stood(was, G.p);}
        if (r < 0) r = .5; plies += ply; fa += ua; fb += ub; res[i] = aw ? r : 1 - r; std::lock_guard l(mu); out << "G " << k << " " << (aw ? "white" : "black") << " " << res[i] << " " << ply << " " << why << " " << ua << " " << ub << " |" << o.str() << "\n"; out.flush();}}
    int w = 0, d = 0, l = 0, ww = 0, wb = 0; double s = 0, s2 = 0; for (int k = 0; k < pairs; k++) {double a = res[2 * k], b = res[2 * k + 1]; for (double x : {a, b}) (x == 1 ? w : x == 0 ? l : d)++; ww += a == 1; wb += b == 1; double m = (a + b) / 2; s += m; s2 += m * m;}
    double mean = s / pairs, se = std::sqrt((s2 / pairs - mean * mean) / pairs);
    printf("A %s %ld@%d book %s vs B %s %ld@%d book %s | %d games | A won %d (%d as white, %d as black) drawn %d lost %d | %.1f%% +-%.1f | drawn %.0f%% | %.0f plies | book moves a game A %.1f B %.1f | positions a move A %.0f B %.0f | %.0f s\n", v[2], na, oa, v[5], v[6], nb, ob, v[9], pairs * 2, w, ww, wb, d, l, 100 * mean, 100 * se, 100. * d / (2 * pairs), (double)plies / (2 * pairs), (double)fa / (2 * pairs), (double)fb / (2 * pairs), (double)nda / std::max(1l, ma), (double)ndb / std::max(1l, mb), nowS());
  } else puts("lab gen|match|labels|deep|line|tree|mid|duel");
}
