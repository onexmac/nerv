// Red Fish learns the full board, second time round (Marcos, 24 Dec: "do all the other suggestions as well"): it looks
// further (fish.hpp), so what it learns from looked further too; the endings of four pieces are known for certain
// (ends.hpp); and a new version only takes over by beating the one in place over a long match, Stockfish's judge.
//   train check <games>                       this engine against tall.hpp's rules, and its running sums against fresh ones
//   train ends <file>                         solves the endings
//   train boot <old net> <seconds> <out>      (or - <games> <out>) a first network, from games the first Red Fish plays itself
//   train learn <seconds> <ends|-> <net> <out> [positions a move is looked at] [positions to start from] [file its games are added to]   (ONLY=1: only plays)
//   train match <A> <B> <games> <posA> <posB> [ends|-] [seed]   A, B: a net, "-" (counts material), <net>@<switches of its search, bits> or old:<net>, whose number is a depth
//   train opening <net> <positions> <games> <ends|->     every first move, and pawns first against pieces first
//   train pack <net> <out>                    the network for the phone
#define main main0
#undef WIDE
#define WIDE 128
#include "../tall.cpp"
#undef main
#undef WIDE
#ifdef HIDE
#define WIDE HIDE
#else
#define WIDE 128
#endif
#include "ends.hpp"
#include <functional>
#include <sstream>
#include <memory>
using FB = fish::Board; using FM = fish::Move; constexpr int HH = fish::H;
fish::Solved<4> ENDS;
double nowS() {static auto t0 = std::chrono::steady_clock::now(); return std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();}
double busyS() {timespec t; clock_gettime(CLOCK_THREAD_CPUTIME_ID, &t); return t.tv_sec + t.tv_nsec / 1e9;}   // this thread's own work, whatever else the machine is doing
bool loadEnds(const char* f) {if (!strcmp(f, "-")) return false; ENDS.v = new signed char[ENDS.size()]; std::ifstream i(f, std::ios::binary); if (!i.read((char*)ENDS.v, ENDS.size())) {printf("no endings\n"); exit(1);} return true;}
// ---------- the network as it learns, in real numbers ----------
struct Real {float w[fish::IN][HH], b[HH], o[8][2 * HH], ob[8];}; constexpr int RP = sizeof(Real) / 4;
void whole(const Real& r, fish::Net& n) {
  auto q = [](float x, float s, float lim) {return (int)std::lround(std::clamp(x * s, -lim, lim));};
  for (int i = 0; i < fish::IN; i++) for (int k = 0; k < HH; k++) n.w[i][k] = q(r.w[i][k], fish::QA, 600); for (int k = 0; k < HH; k++) n.b[k] = q(r.b[k], fish::QA, 4000);
  for (int j = 0; j < 8; j++) {for (int k = 0; k < 2 * HH; k++) n.o[j][k] = q(r.o[j][k], fish::QB, 127); n.ob[j] = q(r.ob[j], fish::QA * fish::QB, 1e8);}
}
struct Rec {u_char b[18]; int8_t turn, res; int16_t v;};
void packB(const FB& p, Rec& r) {for (int i = 0; i < 18; i++) r.b[i] = p.b[2 * i] | p.b[2 * i + 1] << 4; r.turn = p.turn;}
void unpack(const Rec& r, FB& p, bool mirror) {fish::clear(p); for (int s = 0; s < 36; s++) if (int t = r.b[s / 2] >> (s % 2 * 4) & 15) {p.nc = 0; p.put(t, mirror ? s / 4 * 4 + 3 - s % 4 : s);} p.nc = 0; p.turn = r.turn;}
struct Adam2 {std::vector<float> m = std::vector<float>(RP), v = std::vector<float>(RP); long t = 0;};
float sig(float x) {return 1 / (1 + std::exp(-x));}
int LOOK = getenv("LOOK") ? atoi(getenv("LOOK")) : 255;   // which sets of squares it studies, a bit each: to see what each is worth
float FADE = getenv("FADE") ? atof(getenv("FADE")) : 0;   // how much every weight fades a step, against learning games by heart
float WEIGH = getenv("WEIGH") ? atof(getenv("WEIGH")) : .1f;   // how much of a lesson is the game's end; the rest is what the search saw. At .3, gone over dozens of times, it learned games by heart: better on those, no better on new ones
float RATE = getenv("RATE") ? atof(getenv("RATE")) : 1;   // how big the steps of `study` are: a network that already plays well forgets with big ones
static const bool BLINDF = getenv("BLIND");   // BLIND=1: the weights of every input past the 432 pieces-on-squares stay at zero, so the network can be played without eyes()
double study2(Real& N, Adam2& A, const std::vector<Rec>& book, long batches, float lr, Rng& g) {
  const int B = 8192, T = omp_get_max_threads(); static std::vector<std::vector<float>> G; if (G.empty()) G.assign(T, std::vector<float>(RP)); double loss = 0; std::vector<uint32_t> seeds(T);
  for (long b = 0; b < batches; b++) {
    for (auto& s : seeds) s = g(); double L = 0;
#pragma omp parallel num_threads(T) reduction(+ : L)
    {int me = omp_get_thread_num(); auto& gr = G[me]; std::fill(gr.begin(), gr.end(), 0.f); Real& D = *(Real*)gr.data(); Rng h(seeds[me]); FB p; short f[2][400]; alignas(64) float a[2][HH], c[2][HH], e[2][HH];
      for (int i = 0; i < B / T; i++) {
        const Rec& r = book[h() % book.size()]; unpack(r, p, h() & 1); int n = 0; uint64_t hs[fish::SETS][2]; fish::eyes(p, hs);
        for (int s = 0; s < 36; s++) if (p.b[s]) {for (int w = 0; w < 2; w++) f[w][n] = fish::fPiece(w, p.b[s], s); n++;}
        for (int e = 0; e < fish::SETS; e++) if (LOOK >> e & 1) for (int by = 0; by < 2; by++) {uint64_t x = hs[e][by]; while (x) {int s = fish::low(x); for (int w = 0; w < 2; w++) f[w][n] = fish::fHit(w, e, by, s); n++;}}
        for (int w = 0; w < 2; w++) {memcpy(a[w], N.b, sizeof N.b); for (int q = 0; q < n; q++) {const float* x = N.w[f[w][q]]; for (int k = 0; k < HH; k++) a[w][k] += x[k];}}
        int k8 = fish::bucket(p); float z = N.ob[k8];
        for (int s = 0; s < 2; s++) {int w = s ? 1 - p.turn : p.turn; const float* o = N.o[k8] + s * HH; float t = 0; for (int k = 0; k < HH; k++) {c[w][k] = std::min(1.f, std::max(0.f, a[w][k])); t += c[w][k] * c[w][k] * o[k];} z += t;}
        float y = sig(z), want = (1 - WEIGH) * sig(r.v / 400.f) + WEIGH * (r.res + 1) / 2.f, d = y - want; L += d * d; float gz = d; D.ob[k8] += gz;
        for (int s = 0; s < 2; s++) {int w = s ? 1 - p.turn : p.turn; const float* o = N.o[k8] + s * HH; float* go = D.o[k8] + s * HH;
          for (int k = 0; k < HH; k++) {go[k] += gz * c[w][k] * c[w][k]; e[w][k] = a[w][k] > 0 && a[w][k] < 1 ? gz * 2 * c[w][k] * o[k] : 0;} for (int k = 0; k < HH; k++) D.b[k] += e[w][k]; for (int q = 0; q < n; q++) {float* x = D.w[f[w][q]]; for (int k = 0; k < HH; k++) x[k] += e[w][k];}}
      }}
    loss += L / B; A.t++; float* w = (float*)&N; float c1 = 1 - std::pow(.9f, (float)A.t), c2 = 1 - std::pow(.999f, (float)A.t);
#pragma omp parallel for schedule(static)
    for (int i = 0; i < RP; i++) {float s = 0; for (auto& gr : G) s += gr[i]; s /= B; A.m[i] = .9f * A.m[i] + .1f * s; A.v[i] = .999f * A.v[i] + .001f * s * s; w[i] = (BLINDF && i >= 432 * HH && i < fish::IN * HH) ? 0.f : std::clamp(w[i] * (1 - lr * FADE) - lr * (A.m[i] / c1 / (std::sqrt(A.v[i] / c2) + 1e-8f)), -1.98f, 1.98f);}
  }
  return loss / std::max(1l, batches);
}
void begin(Real& N, Rng& g) {std::normal_distribution<float> z; float* w = (float*)&N; for (int i = 0; i < RP; i++) w[i] = 0; for (auto& r : N.w) for (float& x : r) x = z(g) * .06f; for (float& x : N.b) x = .3f; for (int k = 0; k < 2 * HH; k++) {float x = z(g) * .06f; for (auto& r : N.o) r[k] = x;}}
// ---------- a player: this engine with a network, or counting material, or the first Red Fish ----------
struct Player {
  std::unique_ptr<fish::Fish> f; std::vector<fish::Slot> tt; std::unique_ptr<Search> old; long n; FB last;
  Player(const fish::Net* net, long pos, bool ends, int bits = 16) : n(pos) {f = std::make_unique<fish::Fish>(); tt.resize(1 << bits); f->tt = tt.data(); f->mask = tt.size() - 1; f->net = net; if (ends) f->ends = &ENDS; f->forget();}
  Player(const Net* o, int depth) : n(depth) {old = std::make_unique<Search>(o);}
  FM move(const FB& p, int* v = nullptr) {
    if (old) {Pos q; for (int i = 0; i < 36; i++) q.b[i] = p.b[i]; q.turn = p.turn; q.quiet = p.quiet; for (int w = 0; w < 2; w++) q.eaten[w] = p.crowned(w); ::Move m; old->think(q, n, &m); return {m.from, m.to, m.promo, 0};}
    FM m; int x = f->think(p, 60, n, &m); if (v) *v = x; return m;
  }
  void stood(const FB& a, const FB& b) {if (old) {Pos q; for (int i = 0; i < 36; i++) q.b[i] = a.b[i]; q.turn = a.turn; if (!b.quiet) old->path.clear(); else old->path.push_back(boardKey(q));} else f->stood(a, b);}
  void anew(uint64_t salt) {if (old) {old->forget(); old->path.clear(); old->salt = salt;} else {f->forget(); f->np = 0; f->salt = salt;}}
};
// a game's state, with its repeats: how it ends
struct Game {
  FB p; std::unordered_map<uint64_t, int> seen; fish::List L; fish::End end = fish::ON;
  Game() {fish::read(p, fish::START, 0); stand();}
  void stand() {int n = ++seen[p.key]; end = fish::quick(p); if (end != fish::ON) return; fish::moves(p, L); if (!L.n) {end = fish::checked(p, p.turn) ? (p.turn ? fish::WIN_W : fish::WIN_B) : fish::DRAW; return;} if (n >= 3 || p.quiet >= 100) end = fish::DRAW;}
  void go(FM m) {FB o; fish::play(p, m, o); p = o; if (!p.quiet) seen.clear(); stand();}
};
struct Net2 {fish::Net q; Real r;};
void keep(const Real& r, const std::string& f) {std::ofstream o(f, std::ios::binary); o.write((const char*)&r, sizeof r);}
void take(Real& r, const char* f) {std::ifstream i(f, std::ios::binary | std::ios::ate); size_t n = i.tellg(), was = 504 * HH * 4, rest = sizeof(Real) - sizeof r.w; i.seekg(0);
  if (n == was + rest) {memset(&r, 0, sizeof r); i.read((char*)r.w, was); i.read((char*)r.b, rest); return;}   // one from before it saw more than what is hit: the rest starts at nothing, so it plays just the same
  if (!i.read((char*)&r, sizeof r)) {printf("no net %s\n", f); exit(1);}}
struct Score {int w = 0, d = 0, l = 0; long plies = 0; int white = 0, black = 0; double rate() const {return (w + d / 2.) / (w + d + l);} double elo() const {double s = std::clamp(rate(), .001, .999); return -400 * std::log10(1 / s - 1);}};
using Maker = std::function<std::unique_ptr<Player>()>;
Score play2(const Maker& a, const Maker& b, int games, unsigned seed) {
  int w = 0, d = 0, l = 0, ww = 0, bb = 0; long pl = 0;
#pragma omp parallel reduction(+ : w, d, l, ww, bb, pl)
  {auto A = a(), B = b();
#pragma omp for schedule(dynamic, 2)
    for (int i = 0; i < games; i++) {Rng g(seed * 7919 + i / 2); Game G; A->anew(fish::Tables::mix(i / 2 + 1)); B->anew(fish::Tables::mix(i / 2 + 1)); int first = 3 + g() % 5, ply = 0;
      for (; ply < 300 && G.end == fish::ON; ply++) {bool mine = (G.p.turn == 0) == (i % 2 == 0); FM m = ply < first ? G.L.m[g() % G.L.n] : (mine ? A : B)->move(G.p); FB was = G.p; G.go(m); A->stood(was, G.p); B->stood(was, G.p);}
      pl += ply; if (G.end == fish::WIN_W) ww++; if (G.end == fish::WIN_B) bb++; if (G.end == fish::ON || G.end == fish::DRAW) d++; else if ((G.end == fish::WIN_W) == (i % 2 == 0)) w++; else l++;}}
  Score s; s.w = w; s.d = d; s.l = l; s.plies = pl; s.white = ww; s.black = bb; return s;
}
#ifdef LEAGUE   // league.cpp brings its own
#define main main1
#endif
int main(int argc, char** v) {
  std::string how = argc > 1 ? v[1] : ""; nowS();
  if (how == "check") {
    long pos = 0; Rng g(8); static Real R; begin(R, g); static fish::Net Q; whole(R, Q); auto same = [&](bool x, const char* what) {if (!x) {printf("differ: %s at %ld\n", what, pos); exit(1);}};
    for (int i = 0; i < atoi(v[2]); i++) {Game G; Pos p = initial(); std::vector<::Move> ms; fish::Acc a, b, c; fish::fresh(Q, G.p, a); std::unordered_map<uint64_t, int> seen;
      for (int ply = 0; ply < 300; ply++) {pos++; moves(p, ms); End e = whole(p, ++seen[boardKey(p)], ms); same((int)e == (int)G.end, "ending"); if (e != ON) break; std::vector<std::string> x, y; for (auto m : ms) x.push_back(name(m)); for (int k = 0; k < G.L.n; k++) {auto m = G.L.m[k]; y.push_back(name(::Move{m.from, m.to, m.promo}));}
        std::sort(x.begin(), x.end()); std::sort(y.begin(), y.end()); same(x == y, "moves"); std::vector<::Move> c1; moves(p, c1, true); fish::List c2; fish::moves(G.p, c2, true); same((int)c1.size() == c2.n, "takes"); for (int w = 0; w < 2; w++) same(p.eaten[w] == G.p.crowned(w), "eaten"); same(inCheck(p, p.turn) == fish::checked(G.p, G.p.turn), "check");
        FM m = c2.n && g() % 4 == 0 ? c2.m[g() % c2.n] : G.L.m[g() % G.L.n]; p = play(p, {m.from, m.to, m.promo}); G.go(m); for (int s = 0; s < 36; s++) same(p.b[s] == G.p.b[s], "board"); fish::next(Q, a, G.p, b); fish::fresh(Q, G.p, c); same(!memcmp(b.v, c.v, sizeof b.v), "sums"); a = b;
        FB again; std::string t; for (int s = 0; s < 36; s++) t += ".PNBRQK..pnbrqk"[G.p.b[s]]; fish::read(again, t.c_str(), G.p.turn); same(again.key == G.p.key, "key");}}
    printf("%ld positions, none differ\n", pos);
  } else if (how == "ends") {
    ENDS.v = new signed char[ENDS.size()]();
    for (int s = 0; s < ENDS.sets;) {int e = s, n = ENDS.set[s].n, l = ENDS.lives(ENDS.set[s].a) + ENDS.lives(ENDS.set[s].b); while (e < ENDS.sets && ENDS.set[e].n == n && ENDS.lives(ENDS.set[e].a) + ENDS.lives(ENDS.set[e].b) == l) e++;
#pragma omp parallel
      {std::vector<fish::u8> due(2 * ENDS.pw(n));
#pragma omp for schedule(dynamic, 1)
        for (int k = s; k < e; k++) ENDS.unit(k, due.data());}
      s = e;}
    printf("solved in %.0f s\n", nowS()); long w = 0, l = 0, d = 0, bad = 0; int longest = 0; Rng g(4);
#pragma omp parallel for schedule(dynamic, 1) reduction(+ : w, l, d, bad) reduction(max : longest)
    for (int s = 0; s < ENDS.sets; s++) for (long i = 0; i < ENDS.pw(ENDS.set[s].n); i++) {FB p; if (!ENDS.board(s, i, p) || fish::checked(p, 1 - p.turn)) continue; int x = ENDS.v[ENDS.base[s] + i]; (x > 0 ? w : x < 0 ? l : d)++; longest = std::max(longest, std::abs(x)); if (i % 23 == 0) {bool u; if (ENDS.weigh(p, u) != x) bad++;}}
    printf("won %ld lost %ld drawn %ld, longest %d, contradictions %ld, %.0f s\n", w, l, d, longest, bad, nowS()); std::ofstream(v[2], std::ios::binary).write((char*)ENDS.v, ENDS.size());
  } else if (how == "boot") {
    std::vector<std::vector<Rec>> got(omp_get_max_threads()); if (!strcmp(v[2], "-")) {std::ifstream i(v[3], std::ios::binary | std::ios::ate); got[0].resize(i.tellg() / sizeof(Rec)); i.seekg(0); i.read((char*)got[0].data(), got[0].size() * sizeof(Rec));} else {
    const Net* old = load(v[2]); double secs = atof(v[3]);
#pragma omp parallel
    {int me = omp_get_thread_num(); Rng g(500 + me); Search s(old); while (nowS() < secs) {Pos p = initial(); std::unordered_map<uint64_t, int> seen; std::vector<::Move> ms; s.path.clear(); s.forget(); End e = ON; size_t from = got[me].size(); int wild = g() % 10;
        for (int ply = 0; ply < 240; ply++) {moves(p, ms); e = whole(p, ++seen[boardKey(p)], ms); if (e != ON) break; ::Move m = ms[g() % ms.size()]; if (ply >= wild) {::Move b; float x = s.think(p, 2, &b); if (g() % 12) m = b; if (!p.b[b.to] && !inCheck(p, p.turn)) {FB f; std::string t; for (int k = 0; k < 36; k++) t += LET[p.b[k]] == 0 ? '.' : p.b[k] ? LET[p.b[k]] : '.'; fish::read(f, t.c_str(), p.turn); Rec r; packB(f, r); r.v = std::clamp(400 * 2 * std::atanh(std::clamp(x, -.97f, .97f)), -3000.f, 3000.f); r.res = 0; got[me].push_back(r);}}
          s.path.push_back(boardKey(p)); p = play(p, m); if (!p.quiet) s.path.clear();}
        for (size_t i = from; i < got[me].size(); i++) got[me][i].res = e == WIN_W ? (got[me][i].turn ? -1 : 1) : e == WIN_B ? (got[me][i].turn ? 1 : -1) : 0;}}
    }
    std::vector<Rec> book; for (auto& x : got) book.insert(book.end(), x.begin(), x.end()); printf("%zu positions, %.0f s\n", book.size(), nowS()); std::ofstream(std::string(v[4]) + ".rec", std::ios::binary).write((char*)book.data(), book.size() * sizeof(Rec));
    static Real R; Rng g(1); begin(R, g); Adam2 A; for (int k = 0; k < 10; k++) {double l = study2(R, A, book, 400, k < 5 ? 1e-3f : k < 8 ? 3e-4f : 1e-4f, g); printf("%.0f s error %.5f\n", nowS(), l); fflush(stdout);} keep(R, v[4]);
  } else if (how == "match") {
    bool e = argc > 7 && loadEnds(v[7]); auto who = [&](const char* s, long n) -> Maker {if (!strcmp(s, "-")) return [=] {return std::make_unique<Player>((const fish::Net*)nullptr, n, false);}; if (!strncmp(s, "old:", 4)) {const Net* o = load(s + 4); return [=] {return std::make_unique<Player>(o, (int)n);};} std::string nm = s; int opt = ~0; if (auto a = nm.find('@'); a != nm.npos) opt = atoi(nm.c_str() + a + 1), nm = nm.substr(0, a); Real* r = new Real; take(*r, nm.c_str()); fish::Net* q = new fish::Net; whole(*r, *q); return [=] {auto p = std::make_unique<Player>(q, n, e); p->f->opt = opt; return p;};};
    Score s = play2(who(v[2], atol(v[5])), who(v[3], atol(v[6])), atoi(v[4]), argc > 8 ? atoi(v[8]) : 1); printf("won %d drawn %d lost %d: %.1f%%, %+.0f elo | white %d black %d, %.0f plies | %.0f s\n", s.w, s.d, s.l, 100 * s.rate(), s.elo(), s.white, s.black, (double)s.plies / (s.w + s.d + s.l), nowS());
  } else if (how == "bench") {
    static Real R; take(R, v[2]); static fish::Net Q; whole(R, Q); Player A(&Q, atol(v[3]), false, 20); FB p; const char* L[3] = {fish::START, "r..b.p.pp.q...n...P..N...P.PR...Q.B", "....p.k....r........N..PP..R........"}; for (auto s : L) {fish::read(p, s, 0); double t = busyS(); int x; FM m = A.move(p, &x); printf("%s: %+d %s, %d deep, %ld positions, %.0f thousand a second\n", s, x, name(::Move{m.from, m.to, m.promo}).c_str(), A.f->reached, A.f->nodes, A.f->nodes / (busyS() - t) / 1000);}
  } else if (how == "opening") {
    static Real R; take(R, v[2]); static fish::Net Q; whole(R, Q); long pos = atol(v[3]); int games = atoi(v[4]); bool e = loadEnds(v[5]); Game G; auto nm = [&](const FB& p, FM m) {char c = ".PNBRQK"[fish::kind(p.b[m.from])]; std::string n = name(::Move{m.from, m.to, m.promo}); return std::string(c == 'P' ? "" : std::string(1, c)) + n.substr(2);};
    if (argc > 6) {   // the grid: every first move against every reply, from white's side; then the likely line from the best few
      std::vector<std::array<int, 2>> at; std::vector<int> val; std::vector<std::vector<FB>> B(G.L.n); std::vector<std::vector<std::string>> N(G.L.n); for (int i = 0; i < G.L.n; i++) {FB o; fish::play(G.p, G.L.m[i], o); fish::List R; fish::moves(o, R); for (int j = 0; j < R.n; j++) {FB q; fish::play(o, R.m[j], q); B[i].push_back(q); N[i].push_back(nm(o, R.m[j])); at.push_back({i, j});}} val.resize(at.size());
#pragma omp parallel for schedule(dynamic, 1)
      for (int k = 0; k < (int)at.size(); k++) {Player A(&Q, pos, e, 19); int x; A.move(B[at[k][0]][at[k][1]], &x); val[k] = x;}
      for (int i = 0, k = 0; i < G.L.n; i++) {std::vector<std::pair<int, std::string>> r; for (auto& n : N[i]) r.push_back({val[k++], n}); std::sort(r.begin(), r.end()); printf("%-4s %+5.2f |", nm(G.p, G.L.m[i]).c_str(), r[0].first / 100.); for (auto& [x, n] : r) printf(" %s %+.2f", n.c_str(), x / 100.); printf("\n");} return 0;
    }
    const char* WHAT[3] = {"as it likes", "pawns first", "pieces first"};
    for (int n : {3, 5}) for (auto [a, b] : {std::pair{0, 0}, {1, 2}, {2, 1}, {1, 0}, {2, 0}, {0, 1}, {0, 2}}) {int w = 0, d = 0, l = 0;
#pragma omp parallel reduction(+ : w, d, l)
      {Player A(&Q, 3000, e, 16);
#pragma omp for schedule(dynamic, 2)
        for (int i = 0; i < games; i++) {Game g; A.anew(fish::Tables::mix(i + 1)); for (int ply = 0; ply < 300 && g.end == fish::ON; ply++) {FM m; if (ply < 2 * n) A.f->human(g.p, 5, 60, fish::Tables::mix(i * 1000 + ply), &m, ply % 2 ? b : a); else m = A.move(g.p); FB was = g.p; g.go(m); A.stood(was, g.p);} (g.end == fish::WIN_W ? w : g.end == fish::WIN_B ? l : d)++;}}
      printf("first %d moves: white %s, black %s: white %.1f%% (won %d drawn %d lost %d)\n", n, WHAT[a], WHAT[b], 100 * (w + d / 2.) / games, w, d, l); fflush(stdout);}
  } else if (how == "found") {   // from every first move, the best reply and the next one, and what it expects to follow
    static Real R; take(R, v[2]); static fish::Net Q; whole(R, Q); long pos = atol(v[3]); bool e = loadEnds(v[4]); Game G; std::vector<std::string> out(G.L.n);
#pragma omp parallel for schedule(dynamic, 1)
    for (int i = 0; i < G.L.n; i++) {Player A(&Q, pos, e, 20); auto nm = [&](const FB& p, FM m) {bool x = p.b[m.to]; char c = ".PNBRQK"[fish::kind(p.b[m.from])]; std::string n = name(::Move{m.from, m.to, m.promo}); return (c == 'P' ? x ? n.substr(0, 1) : "" : std::string(1, c)) + (x ? "x" : "") + n.substr(2);};
      FB p; fish::play(G.p, G.L.m[i], p); std::string s = nm(G.p, G.L.m[i]); int first = 0; for (int k = 0; k < 11; k++) {int x; FM m = A.move(p, &x); if (!k) first = -x; s += " " + nm(p, m); FB q; fish::play(p, m, q); p = q; if (fish::quick(p) != fish::ON) break;} char b[32]; snprintf(b, sizeof b, "%+.2f  ", first / 100.); out[i] = b + s;}
    std::sort(out.begin(), out.end()); for (auto& s : out) puts(s.c_str());
  } else if (how == "middle") {   // train middle <net> <games a line> <positions> <ends|-> <file of lines|-> <plies left loose>: one row a game: what each opening's middle game looks like, and how it ends
    static Real R; take(R, v[2]); static fish::Net Q; whole(R, Q); int games = atoi(v[3]); long pos = atol(v[4]); bool e = loadEnds(v[5]); int loose = atoi(v[7]); std::vector<std::pair<std::string, std::vector<FM>>> from;
    if (std::string(v[6]) == "-") {Game G; for (int i = 0; i < G.L.n; i++) from.push_back({name(::Move{G.L.m[i].from, G.L.m[i].to, 0}), {G.L.m[i]}});}
    else {std::ifstream f(v[6]); for (std::string l; std::getline(f, l);) {auto bar = l.find('|'); std::istringstream is(l.substr(bar + 1)); std::vector<FM> m; std::string w; while (is >> w) {int a, b, c = 0; sscanf(w.c_str(), "%d-%d-%d", &a, &b, &c); m.push_back({(fish::u8)a, (fish::u8)b, (fish::u8)c, 0});} from.push_back({l.substr(0, bar), m});}}
    const int VAL[7] = {0, 1, 3, 2, 5, 9, 0};
#pragma omp parallel
    {Player A(&Q, pos, e, 16);
#pragma omp for schedule(dynamic, 4)
      for (int i = 0; i < games * (int)from.size(); i++) {auto& [nm, line] = from[i % from.size()]; Game g; A.anew(fish::Tables::mix(i + 77)); std::string row = nm; int force = 0, ply = 0, n = line.size();
        auto look = [&](const FB& p) {uint64_t h[2]; fish::hits(p, h); int s[6] = {}; const uint64_t mid = 0xfffull << 12, half[2] = {0xffffull, 0xffffull << 20};
          for (int w = 0; w < 2; w++) {int g1 = w ? -1 : 1; s[1] += g1 * fish::pop(h[w]); s[2] += g1 * fish::pop(h[w] & mid); s[3] += g1 * fish::pop(h[w] & half[w]); FB o = p; if (o.turn != w) o.turn = w, o.key ^= fish::T.zt; fish::List L; fish::moves(o, L); s[4] += g1 * L.n;
            for (int q = 0; q < 36; q++) if (p.b[q] && fish::side(p.b[q]) == w) {s[0] += g1 * VAL[fish::kind(p.b[q])]; if (fish::kind(p.b[q]) == fish::P) s[5] += g1 * (w ? q / 4 - 1 : 7 - q / 4);}}
          char b[96]; snprintf(b, sizeof b, ",%d,%d,%d,%d,%d,%d,%d", s[0], s[1], s[2], s[3], s[4], s[5], force); row += b;};
        for (; ply < 300 && g.end == fish::ON; ply++) {if (ply == 12 || ply == 20 || ply == 30) look(g.p); FM m; if (ply < n) m = line[ply]; else if (ply < n + loose) A.f->human(g.p, 5, 45, fish::Tables::mix(i * 1000 + ply), &m); else m = A.move(g.p);
          FB was = g.p; int sg = was.turn ? -1 : 1; g.go(m); A.stood(was, g.p); uint64_t h[2]; fish::hits(g.p, h); bool hot = was.b[m.to] || (g.p.own[1 - was.turn] & h[was.turn] & ~h[1 - was.turn]); force += sg * hot; }
        row += std::string("|") + (g.end == fish::WIN_W ? "1" : g.end == fish::WIN_B ? "0" : "0.5") + "|" + std::to_string(ply);
#pragma omp critical
        puts(row.c_str());}}
  } else if (how == "plans") {   // train plans <net> <games> <positions> <ends|-> <push %> [until ply] [seed] [one plan]: each plan against the same player without one
    static Real R; take(R, v[2]); static fish::Net Q; whole(R, Q); int games = atoi(v[3]); long pos = atol(v[4]); bool e = loadEnds(v[5]); int push = atoi(v[6]), until = argc > 7 ? atoi(v[7]) : 999, seed = argc > 8 ? atoi(v[8]) : 0, just = argc > 9 ? atoi(v[9]) : -1; const char* W[6] = {"no plan", "two pawns run", "all pawns go", "pawns go, queen kept safe", "one pawn home as king", "one home, two run"};
    for (int k = 0; k < 6; k++) {if (just >= 0 && k != just) continue; int w = 0, d = 0, l = 0, asW = 0, asB = 0, crown = 0, theirs = 0; long pl = 0;
#pragma omp parallel reduction(+ : w, d, l, asW, asB, crown, theirs, pl)
      {Player A(&Q, pos, e, 16), B(&Q, pos, e, 16); A.f->plan = k; A.f->push = push; if (!k) A.f->opt |= 512;   // the control: no plan, only a hair of noise
#pragma omp for schedule(dynamic, 2)
        for (int i = 0; i < games; i++) {Rng g(4441 + i / 2 + seed * 100003); Game G; int me = i % 2; A.f->planner = me; A.f->plan = k; A.anew(fish::Tables::mix(i / 2 + 1)); B.anew(fish::Tables::mix(i / 2 + 9)); int ply = 0, loose = 3 + g() % 5;   // fewer loose moves and the same few games come again and again: 1,000 games that say no more than 100
         
          for (; ply < 300 && G.end == fish::ON; ply++) {if (ply == until) A.f->plan = 0, A.f->forget(); bool mine = G.p.turn == me; FM m; if (ply < loose) m = G.L.m[g() % G.L.n]; else m = (mine ? A : B).move(G.p); if (m.promo) (mine ? crown : theirs)++; FB was = G.p; G.go(m); A.stood(was, G.p); B.stood(was, G.p);}
          pl += ply; if (G.end == fish::ON || G.end == fish::DRAW) d++; else if ((G.end == fish::WIN_W) == (me == 0)) {w++; (me ? asB : asW)++;} else l++;}}
      printf("push %d%% until %d | %-26s %.1f%% (won %d drawn %d lost %d) | wins as white %d, as black %d | pawns crowned a game: %.2f, theirs %.2f | %ld plies\n", push, until, W[k], 100 * (w + d / 2.) / games, w, d, l, asW, asB, (double)crown / games, (double)theirs / games, pl / games); fflush(stdout);}
  } else if (how == "momentum") {   // train momentum <net> <pairs> <positions> <ends|->: the same position played on twice, once from its best pawn move and once from its best piece move, by whether that side's last moves were with pawns
    static Real R; take(R, v[2]); static fish::Net Q; whole(R, Q); int pairs = atoi(v[3]); long pos = atol(v[4]); bool e = loadEnds(v[5]); std::vector<std::string> out(pairs);
#pragma omp parallel
    {Player A(&Q, pos, e, 16); Player S(&Q, 500, e, 14);
#pragma omp for schedule(dynamic, 4)
      for (int i = 0; i < pairs; i++) {Rng h(777 + i); for (int tries = 0; tries < 60 && out[i].empty(); tries++) {Game G; A.anew(h()); int at = 6 + h() % 22, run[2] = {}, wild = 3 + h() % 5; for (int ply = 0; ply < at && G.end == fish::ON; ply++) {FM m; if (ply < wild) m = G.L.m[h() % G.L.n]; else S.f->human(G.p, 4, 40, h() * 77ull + ply, &m); int w = G.p.turn; run[w] = fish::kind(G.p.b[m.from]) == fish::P ? run[w] + 1 : 0; G.go(m);}
          if (G.end != fish::ON || fish::checked(G.p, G.p.turn)) continue; int me = G.p.turn, bv[2] = {-99999, -99999}; FM bm[2]; bool take = false;
          for (int k = 0; k < G.L.n; k++) {FM m = G.L.m[k]; if (G.p.b[m.to] || m.promo) continue; FB o; fish::play(G.p, m, o); int x; FM r; x = -S.f->think(o, 60, 500, &r); int c = fish::kind(G.p.b[m.from]) != fish::P; if (x > bv[c]) bv[c] = x, bm[c] = m;}
          if (bv[0] < -300 || bv[1] < -300 || bv[0] > 300 || bv[1] > 300 || std::abs(bv[0] - bv[1]) > 40) continue;   // judged about the same, and nothing decided
          double r[2]; for (int c = 0; c < 2; c++) {Game B = G; A.anew(i + 5); B.go(bm[c]); for (int ply = 0; ply < 300 && B.end == fish::ON; ply++) {FM m = A.move(B.p); FB was = B.p; B.go(m); A.stood(was, B.p);} r[c] = B.end == fish::WIN_W ? (me == 0) : B.end == fish::WIN_B ? (me == 1) : .5;}
          char b[80]; snprintf(b, sizeof b, "%d %d %d %.1f %.1f %d %d", std::min(run[me], 4), std::min(run[1 - me], 4), at, r[0], r[1], bv[0], bv[1]); out[i] = b;}}}
    for (auto& s : out) if (!s.empty()) puts(s.c_str());
  } else if (how == "exam") {   // train exam <games> <net> ...: how far each is from what the search saw and how the game ended, on games it hasn't studied
    std::ifstream i(v[2], std::ios::binary | std::ios::ate); std::vector<Rec> book(i.tellg() / sizeof(Rec)); i.seekg(0); i.read((char*)book.data(), book.size() * sizeof(Rec));
    for (int k = 3; k < argc; k++) {static Real R; take(R, v[k]); static fish::Net Q; whole(R, Q); double a = 0, b = 0, c = 0;
#pragma omp parallel for reduction(+ : a, b, c)
      for (size_t j = 0; j < book.size(); j++) {FB p; unpack(book[j], p, false); fish::Acc x; fish::fresh(Q, p, x); double y = sig(fish::value(Q, p, x) / 400.f), s = sig(book[j].v / 400.f), r = (book[j].res + 1) / 2., w = .7 * s + .3 * r; a += (y - w) * (y - w); b += (y - s) * (y - s); c += (y - r) * (y - r);}
      printf("%-10s lesson %.5f | search %.5f | result %.5f\n", v[k], a / book.size(), b / book.size(), c / book.size());}
  } else if (how == "study") {   // train study <net> <games> <batches> <out>: studies kept games, half the batches quick, half slow
    static Real R; take(R, v[2]); std::ifstream i(v[3], std::ios::binary | std::ios::ate); std::vector<Rec> book(i.tellg() / sizeof(Rec)); i.seekg(0); i.read((char*)book.data(), book.size() * sizeof(Rec)); long n = atol(v[4]); Adam2 A; Rng g(5); double a = 0; for (int k = 0; k < 10; k++) {a = study2(R, A, book, n / 10, RATE * (k < 5 ? 5e-4f : k < 8 ? 2e-4f : 5e-5f), g); if (k % 3 == 0) printf("%.0f s error %.5f\n", nowS(), a), fflush(stdout);} printf("%zu positions, %.0f s, error %.5f\n", book.size(), nowS(), a); keep(R, v[5]);
  } else if (how == "lines") {   // each line of a file (a name, then its moves as from-to[-promo] numbers): what every move gave away
    static Real R; take(R, v[2]); static fish::Net Q; whole(R, Q); long pos = atol(v[4]); bool e = loadEnds(v[5]); std::vector<std::string> in, out; std::ifstream f(v[3]); for (std::string l; std::getline(f, l);) in.push_back(l); out.resize(in.size());
#pragma omp parallel for schedule(dynamic, 1)
    for (int i = 0; i < (int)in.size(); i++) {auto bar = in[i].find('|'); std::istringstream is(in[i].substr(bar + 1)); Player A(&Q, pos, e, 18); FB p; fish::read(p, fish::START, 0); std::string s = in[i].substr(0, bar) + "|"; std::string w; char buf[80]; int x; A.move(p, &x); int before = x;
      while (is >> w) {int a, b, c = 0; sscanf(w.c_str(), "%d-%d-%d", &a, &b, &c); int sg = p.turn ? -1 : 1; FM best = A.move(p, &before); FB o; fish::play(p, FM{(fish::u8)a, (fish::u8)b, (fish::u8)c, 0}, o); int after; A.move(o, &after); after = -after; std::string bn = std::string(1, ".PNBRQK"[fish::kind(p.b[best.from])]) + name(::Move{best.from, best.to, best.promo}).substr(2); snprintf(buf, sizeof buf, " %d,%d,%s", sg * after, best.from == a && best.to == b ? 0 : std::max(0, before - after), bn.c_str()); s += buf; p = o;}
      out[i] = s;}
    for (auto& s : out) puts(s.c_str());
  } else if (how == "pack") {
    static Real R; take(R, v[2]); static fish::Net Q; whole(R, Q); std::ofstream(v[3], std::ios::binary).write((char*)&Q, sizeof Q); printf("%zu bytes\n", sizeof Q);
  } else if (how == "learn") {
    double secs = atof(v[2]); bool e = loadEnds(v[3]); static Real R, best; take(R, v[4]); best = R; static fish::Net champ, cand; whole(best, champ); std::string out = v[5]; long pos = argc > 6 ? atol(v[6]) : 3000; int T = omp_get_max_threads(); Adam2 A; std::vector<Rec> book; const size_t CAP = 9000000; size_t at = 0; long games = 0, white = 0, black = 0, total = 0, fed = 0; int won = 0, sat = 0; Rng g(77);
    std::vector<Rng> gs; for (int i = 0; i < T; i++) gs.emplace_back(9000 + i + std::random_device{}() % 1000);
    if (argc > 7 && strcmp(v[7], "-")) {std::ifstream i(v[7], std::ios::binary | std::ios::ate); size_t n = i.tellg() / sizeof(Rec); i.seekg(0); book.resize(n); i.read((char*)book.data(), n * sizeof(Rec));}
    for (int gen = 1; nowS() < secs; gen++) {
      std::vector<std::vector<Rec>> got(T); long gm = 0, wh = 0, bl = 0, deep = 0, looked = 0; double t1 = nowS();
#pragma omp parallel reduction(+ : gm, wh, bl, deep, looked)
      {int me = omp_get_thread_num(); Rng& h = gs[me]; Player two[2] = {Player(&champ, pos, e, 15), Player(&champ, pos, e, 15)}; while (got[me].size() < (getenv("ONLY") ? 80000u : 320000u) / T) {
          Game G; bool styled = h() % 2; for (int w = 0; w < 2; w++) {auto& f = *two[w].f; two[w].anew(h()); f.plan = styled ? h() % 6 : 0; f.planner = w; f.push = 25 + h() % 50;}   // half the games, each side with a plan of its own: it learns only what it meets
          size_t from = got[me].size(); int wild = 2 + h() % 9, res = 9, bored = 0; float eps = h() % 3 ? .02f : .1f;
          for (int ply = 0; ply < 260 && G.end == fish::ON; ply++) {FM m = G.L.m[h() % G.L.n]; if (ply >= wild) {int x; Player& P = two[G.p.turn]; FM b = P.move(G.p, &x); deep += P.f->reached; looked++;
              if (std::abs(x) > fish::SURE) {res = (x > 0) == (G.p.turn == 0) ? 1 : -1; break;} int n; if (e && fish::pop(G.p.own[0] | G.p.own[1]) <= 4 && ENDS.probe(G.p, n)) {res = 0; break;}   // known from here on
              if (h() / 4294967296.f >= eps) m = b; if (!G.p.b[b.to] && !b.promo && !fish::checked(G.p, G.p.turn)) {if (P.f->plan) x -= P.f->planned(G.p); Rec r; packB(G.p, r); r.v = std::clamp(x, -4000, 4000); got[me].push_back(r);}}
            FB was = G.p; G.go(m); for (auto& q : two) q.stood(was, G.p);}
          if (res == 9) res = G.end == fish::WIN_W ? 1 : G.end == fish::WIN_B ? -1 : 0; gm++; wh += res > 0; bl += res < 0; for (size_t i = from; i < got[me].size(); i++) got[me][i].res = got[me][i].turn ? -res : res;}}
      games += gm; white += wh; black += bl; for (auto& x : got) for (auto& r : x) {total++; if (book.size() < CAP) book.push_back(r); else {book[at] = r; at = (at + 1) % CAP;}}
      if (argc > 8) {std::ofstream o(v[8], std::ios::binary | std::ios::app); for (auto& x : got) o.write((const char*)x.data(), x.size() * sizeof(Rec));}   // on disk as they come: memory goes with the program
      if (getenv("ONLY")) {printf("%5.0f s | %ld games, %ldk positions kept\n", nowS(), games, total / 1000); fflush(stdout); continue;}
      double t2 = nowS(), f = t2 / secs; long fresh = 0; double unseen = 0; for (auto& x : got) {for (size_t j = 0; j < x.size(); j += 7) {FB p; unpack(x[j], p, false); fish::Acc c; fish::fresh(champ, p, c); double y = sig(fish::value(champ, p, c) / 400.f) - (1 - WEIGH) * sig(x[j].v / 400.f) - WEIGH * (x[j].res + 1) / 2.; unseen += y * y; fresh++;}} for (auto& x : got) fed += x.size(); long many = fed / 8192 * 8; fed = 0;   // each position is gone over some 8 times in all, no more
      double loss = study2(R, A, book, many, RATE * (f < .5 ? 5e-4f : f < .8 ? 2e-4f : 7e-5f), g); whole(R, cand); double t3 = nowS();
      auto mk = [&](const fish::Net* n) -> Maker {return [=] {return std::make_unique<Player>(n, pos, e, 15);};}; Score s = play2(mk(&cand), mk(&champ), 400, gen); bool up = s.rate() >= .52; if (up) {best = R; champ = cand; won++; keep(best, out); sat = 0;} else if (++sat >= 6) {R = best; A = Adam2(); sat = 0;}
      printf("%5.0f s gen %d | %ld games, %ldk positions, %.1f deep, white %.0f%% black %.0f%% | error %.5f, on unseen %.5f | new against old %.1f%% %s | play %.0f study %.0f match %.0f s\n", nowS(), gen, games, total / 1000, (double)deep / looked, 100. * wh / gm, 100. * bl / gm, loss, unseen / fresh, 100 * s.rate(), up ? "TAKES OVER" : "stays out", t2 - t1, t3 - t2, nowS() - t3); fflush(stdout);
      if (up && won % 5 == 0) keep(best, out + "-" + std::to_string(won));
    }
    keep(best, out);
  }
}
