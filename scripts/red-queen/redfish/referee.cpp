// The second opinion: every puzzle solved again by rules.hpp, one line each: its number, positions, the best win (points
// short * 1000 + moves) and the quickest one's moves; NEVER where black can hold out.   referee <puzzles.txt>
#include "rules.hpp"
int main(int, char** v) {auto P = load(v[1]); std::vector<std::string> out(P.size());
#pragma omp parallel for schedule(dynamic, 1)
  for (size_t i = 0; i < P.size(); i++) {auto S = solve(P[i]); int f = 0; for (int c : S.cost) f += c == NEVER; std::ostringstream o; o << P[i].id << ' ' << S.pos.size() << ' ' << S.cost[0] << ' ' << S.fast[0] << ' ' << f; out[i] = o.str();}
  for (auto& s : out) puts(s.c_str());}
