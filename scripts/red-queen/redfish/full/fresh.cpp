// A network taught from nothing on lessons already kept: to try another width without playing its games again.
//   fresh <in.rec> [<more.rec> ...] <times each lesson is gone over> <out.raw>
// Build it at the width wanted (-DHIDE=64, 128, 256, 512). The steps are those of `train boot`: large, then smaller.
#define LEAGUE
#include "train.cpp"
#undef main
int main(int n, char** v) {
  if (n < 4) {puts("fresh <in.rec> [<more.rec> ...] <times each lesson is gone over> <out.raw>"); return 1;}
  nowS(); std::vector<Rec> book;
  for (int k = 1; k < n - 2; k++) {std::ifstream i(v[k], std::ios::binary | std::ios::ate); size_t m = i.tellg() / sizeof(Rec), at = book.size(); i.seekg(0); book.resize(at + m); i.read((char*)(book.data() + at), m * sizeof(Rec));}
  long batches = (long)(book.size() * atof(v[n - 2]) / 8192); static Real R; Rng g(1); begin(R, g); Adam2 A;
  printf("%zu lessons, %ld batches, %d wide\n", book.size(), batches, HH); fflush(stdout);
  for (int k = 0; k < 10; k++) {double l = study2(R, A, book, batches / 10, k < 5 ? 1e-3f : k < 8 ? 3e-4f : 1e-4f, g); printf("%.0f s error %.5f\n", nowS(), l); fflush(stdout);}
  keep(R, v[n - 1]);
}
