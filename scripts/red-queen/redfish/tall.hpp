// The full Red Queen board (public/kit/red-queen/tall-rules.js), written again in C++ so Red Fish can play itself on it
// thousands of games a minute. 4 files by 9 ranks, square 0 = a9, 35 = d1; white moves up. tall.cpp check proves it the
// same game: random games, every move list and every ending compared with the JavaScript (tall-check.mjs).
#pragma once
#include <algorithm>
#include <array>
#include <cstdint>
#include <cstring>
#include <string>
#include <vector>
namespace tall {
enum : uint8_t {E, P, N, B, R, Q, K};   // black's are + 8
constexpr int SQ = 36; constexpr const char* LET = ".PNBRQK..pnbrqk";
inline int side(uint8_t t) {return t ? t >> 3 : -1;}
inline int kind(uint8_t t) {return t & 7;}
struct Move {uint8_t from, to, promo;   /* a kind, 0 for none */ bool operator==(const Move& o) const {return from == o.from && to == o.to && promo == o.promo;}};
struct Pos {std::array<uint8_t, SQ> b{}; uint8_t turn = 0, quiet = 0; uint8_t eaten[2] = {0, 0};   /* a bit a kind: N B R Q waiting off the board, each side has one of each */
  bool same(const Pos& o) const {return b == o.b && turn == o.turn;}};
struct Lines {uint8_t n[SQ][8]{}, to[SQ][8][8]{}, hn[SQ]{}, hop[SQ][8]{}; constexpr Lines() {const int D[8][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}, {1, 1}, {1, -1}, {-1, 1}, {-1, -1}};
  for (int s = 0; s < SQ; s++) {int x = s % 4, y = s / 4; for (int d = 0; d < 8; d++) for (int k = 1; k < 9; k++) {int c = x + D[d][0] * k, r = y + D[d][1] * k; if (c < 0 || c > 3 || r < 0 || r > 8) break; to[s][d][n[s][d]++] = r * 4 + c;}
    for (int t = 0; t < SQ; t++) {int a = t % 4 - x, b = t / 4 - y; if ((a * a == 1 && b * b == 4) || (a * a == 4 && b * b == 1)) hop[s][hn[s]++] = t;}}}};
inline constexpr Lines LN;
inline uint64_t mix(uint64_t x) {x += 0x9e3779b97f4a7c15ull; x = (x ^ x >> 30) * 0xbf58476d1ce4e5b9ull; x = (x ^ x >> 27) * 0x94d049bb133111ebull; return x ^ x >> 31;}
struct Zob {uint64_t p[16][SQ], e[2][256], turn; Zob() {for (int i = 0; i < 16; i++) for (int s = 0; s < SQ; s++) p[i][s] = i ? mix(i * 64 + s) : 0; for (int a = 0; a < 2; a++) for (int i = 0; i < 256; i++) e[a][i] = mix(9999 + a * 256 + i); turn = mix(77777);}};
inline const Zob ZB;
// the board and who moves: what a repeat is counted by; with the eaten pieces, what a search remembers by
inline uint64_t boardKey(const Pos& p) {uint64_t h = p.turn ? ZB.turn : 0; for (int s = 0; s < SQ; s++) h ^= ZB.p[p.b[s]][s]; return h;}
inline uint64_t fullKey(const Pos& p) {return boardKey(p) ^ ZB.e[0][p.eaten[0]] ^ ZB.e[1][p.eaten[1]];}
inline Pos initial() {Pos p; const char* s = "rnqbpppp....................PPPPRNQB"; for (int i = 0; i < SQ; i++) p.b[i] = std::strchr(LET, s[i]) - LET; for (int i = 0; i < SQ; i++) if (s[i] == '.') p.b[i] = 0; return p;}
// is square q hit by side w?
inline bool hit(const std::array<uint8_t, SQ>& b, int q, int w) {
  for (int d = 0; d < 8; d++) for (int k = 0; k < LN.n[q][d]; k++) {uint8_t t = b[LN.to[q][d][k]]; if (!t) continue; if (side(t) == w) {int u = kind(t); if (u == Q || u == (d < 4 ? R : B) || (u == K && k == 0)) return true;} break;}
  for (int k = 0; k < LN.hn[q]; k++) if (b[LN.hop[q][k]] == N + 8 * w) return true;
  int y = q / 4 + (w ? -1 : 1), x = q % 4; if (y >= 0 && y < 9) for (int c : {x - 1, x + 1}) if (c >= 0 && c < 4 && b[y * 4 + c] == P + 8 * w) return true;
  return false;
}
inline int find(const std::array<uint8_t, SQ>& b, uint8_t t) {for (int s = 0; s < SQ; s++) if (b[s] == t) return s; return -1;}
// a side with no red queen and one pawn left: the pawn is a king
inline void crown(std::array<uint8_t, SQ>& b) {for (int w = 0; w < 2; w++) {int n = 0, at = -1; bool has = false; for (int s = 0; s < SQ; s++) {if (b[s] == Q + 8 * w || b[s] == K + 8 * w) has = true; if (b[s] == P + 8 * w) n++, at = s;} if (!has && n == 1) b[at] = K + 8 * w;}}
inline Pos play(const Pos& p, Move m) {
  Pos o = p; uint8_t t = p.b[m.from], c = p.b[m.to]; int w = p.turn; if (c) {int u = kind(c); if (u >= N && u <= Q) o.eaten[1 - w] |= 1 << u;}
  if (m.promo) {o.eaten[w] &= ~(1 << m.promo); o.b[m.to] = m.promo + 8 * w;} else o.b[m.to] = t; o.b[m.from] = 0; crown(o.b); o.turn = 1 - w; o.quiet = c || kind(t) == P ? 0 : p.quiet + 1; return o;
}
inline bool inCheck(const Pos& p, int w) {int k = find(p.b, K + 8 * w); return k >= 0 && hit(p.b, k, 1 - w);}
// every move a side may make (takes: only the taking and crowning ones)
inline void moves(const Pos& p, std::vector<Move>& out, bool takes = false) {
  out.clear(); int w = p.turn, dir = w ? 1 : -1, last = w ? 8 : 0, home = w ? 1 : 7; const auto& b = p.b; static thread_local std::vector<Move> all; all.clear();
  for (int f = 0; f < SQ; f++) {uint8_t t = b[f]; if (!t || side(t) != w) continue; int u = kind(t), x = f % 4, y = f / 4;
    if (u == P) {auto add = [&](int to) {if (to / 4 == last) {for (uint8_t k = N; k <= Q; k++) if (p.eaten[w] & 1 << k) all.push_back({(uint8_t)f, (uint8_t)to, k});} else all.push_back({(uint8_t)f, (uint8_t)to, 0});};
      int y1 = y + dir; if (y1 < 0 || y1 > 8) continue; int a = y1 * 4 + x; if (!b[a]) {if (!takes || y1 == last) add(a); if (y == home && !takes && !b[a + 4 * dir]) add(a + 4 * dir);}
      for (int c : {x - 1, x + 1}) if (c >= 0 && c < 4) {uint8_t v = b[y1 * 4 + c]; if (v && side(v) != w) add(y1 * 4 + c);} continue;}
    auto put = [&](int to) {uint8_t v = b[to]; bool cr = u == K && to / 4 == last; if (v ? side(v) == w : takes && !cr) return; all.push_back({(uint8_t)f, (uint8_t)to, (uint8_t)(cr ? Q : 0)});};
    if (u == N) {for (int k = 0; k < LN.hn[f]; k++) put(LN.hop[f][k]); continue;}
    for (int d = u == B ? 4 : 0; d < (u == R ? 4 : 8); d++) for (int k = 0; k < (u == K ? std::min<int>(1, LN.n[f][d]) : LN.n[f][d]); k++) {int to = LN.to[f][d][k]; put(to); if (b[to]) break;}}
  for (Move m : all) {if (kind(b[m.to]) == K) continue; Pos q = play(p, m); if (!inCheck(q, w)) out.push_back(m);}
}
enum End {ON, WIN_W, WIN_B, DRAW};
// the endings that need no list of moves: a side with no life left, or two against one with the red queen
inline End quick(const Pos& p) {
  int n[2] = {0, 0}; bool q[2] = {false, false}, live[2] = {false, false}; for (uint8_t t : p.b) if (t) {int w = side(t), u = kind(t); n[w]++; if (u == Q) q[w] = true; if (u == Q || u == P || u == K) live[w] = true;}
  if (!live[0]) return WIN_B; if (!live[1]) return WIN_W; if (n[0] == 1 && n[1] >= 2 && q[1]) return WIN_B; if (n[1] == 1 && n[0] >= 2 && q[0]) return WIN_W; return ON;
}
inline std::string name(Move m) {std::string s; for (int q : {(int)m.from, (int)m.to}) {s += "abcd"[q % 4]; s += '9' - q / 4;} if (m.promo) s += LET[m.promo]; return s;}
}
