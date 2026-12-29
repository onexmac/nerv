// Deeper lessons: positions the network already studied, looked at again far longer.
//   deepen <net> <in.rec> <count> <positions a look> <ends|-> <out.rec> [seed]
// Takes <count> positions at random from a file of kept lessons and replaces what the short look saw with what a
// long one sees. The game's end stays as it was. Written a slice at a time, so it can be stopped at any moment;
// <out.rec>.was keeps what the short look had said, in the same order, to measure how much a long look changes.
#define LEAGUE
#include "train.cpp"
#undef main
static fish::Net* loadNet(const char* f) {Real* r = new Real; take(*r, f); fish::Net* q = new fish::Net; whole(*r, *q); delete r; return q;}
int main(int n, char** v) {
  if (n < 7) {puts("deepen <net> <in.rec> <count> <positions a look> <ends|-> <out.rec> [seed]"); return 1;}
  nowS(); fish::Net* q = loadNet(v[1]); std::ifstream i(v[2], std::ios::binary | std::ios::ate); size_t N = i.tellg() / sizeof(Rec);
  long count = atol(v[3]), nodes = atol(v[4]); bool e = loadEnds(v[5]); unsigned seed = n > 7 ? atoi(v[7]) : 1; Rng g(seed);
  const long SLICE = 8192; std::vector<Rec> in(SLICE), out(SLICE); std::vector<int16_t> was(SLICE); long done = 0; double far = 0, turned = 0;
  std::ofstream o(v[6], std::ios::binary | std::ios::app), ow(std::string(v[6]) + ".was", std::ios::binary | std::ios::app);
  int T = omp_get_max_threads(); std::vector<std::unique_ptr<Player>> P; for (int t = 0; t < T; t++) P.push_back(std::make_unique<Player>(q, nodes, e, 18));
  while (done < count) {
    long m = std::min(SLICE, count - done); for (long k = 0; k < m; k++) {size_t at = ((size_t)g() << 16 ^ g()) % N; i.seekg(at * sizeof(Rec)); i.read((char*)&in[k], sizeof(Rec));}
#pragma omp parallel for schedule(dynamic, 8)
    for (long k = 0; k < m; k++) {auto& f = *P[omp_get_thread_num()]->f; FB p; unpack(in[k], p, false); f.forget(); f.np = 0; FM r; int x = f.think(p, 60, nodes, &r); out[k] = in[k]; was[k] = in[k].v; out[k].v = std::clamp(x, -4000, 4000);}
    for (long k = 0; k < m; k++) {double a = sig(was[k] / 400.f), b = sig(out[k].v / 400.f); far += (a - b) * (a - b); turned += (a - .5) * (b - .5) < 0 && std::abs(a - b) > .1;}
    o.write((char*)out.data(), m * sizeof(Rec)); ow.write((char*)was.data(), m * sizeof(int16_t)); o.flush(); ow.flush(); done += m;
    printf("%6.0f s | %ld positions | a long look differs from the short one by %.4f, changes sides in %.1f%%\n", nowS(), done, far / done, 100 * turned / done); fflush(stdout);
  }
}
