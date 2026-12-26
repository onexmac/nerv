// Red Fish on the full Red Queen board, the fast one (Marcos, 24 Dec: "do all the other suggestions as well"): it looks
// further because each move only touches what it changed, the way Stockfish does. One source for the trainer (train.cpp)
// and the phone (wasm.cpp, compiled to WebAssembly), so what is measured here is what plays there. No library is used.
// The rules are tall-rules.js's; train.cpp check compares them with tall.hpp, itself checked against the JavaScript.
#pragma once
#include <stdint.h>
#ifdef __wasm_simd128__
#include <wasm_simd128.h>
#elif defined(__AVX512BW__)
#include <immintrin.h>
#endif
namespace fish {
typedef uint8_t u8; typedef uint64_t u64; typedef int16_t i16;
enum {E, P, N, B, R, Q, K};   // black's are + 8
constexpr int SQ = 36, PLY = 96, WON = 30000, SURE = 28000, LIM = 20000;
#ifndef WIDE
#define WIDE 128
#endif
constexpr int SETS = 8, IN = 432 + 72 * SETS, H = WIDE, OUT = 8, QA = 255, QB = 64, SCALE = 400;
inline int kind(int t) {return t & 7;}
inline int side(int t) {return t >> 3;}
inline int pop(u64 x) {return __builtin_popcountll(x);}
inline int low(u64& x) {int s = __builtin_ctzll(x); x &= x - 1; return s;}
struct Move {u8 from, to, promo, z; bool operator==(const Move& o) const {return from == o.from && to == o.to && promo == o.promo;} bool some() const {return from != to;}};
struct Tables {
  u64 hop[SQ]{}, step[SQ]{}, pawn[2][SQ]{}; u8 n[SQ][8]{}, to[SQ][8][8]{}; u64 z[16][SQ]{}, zt = 0, ray[8][SQ]{}, star[2][SQ]{}; u8 over[SQ]{};   // ray: a direction's squares to the edge (even ones go up in number); star: a rook's four and a bishop's four
  static constexpr u64 mix(u64 x) {x += 0x9e3779b97f4a7c15ull; x = (x ^ x >> 30) * 0xbf58476d1ce4e5b9ull; x = (x ^ x >> 27) * 0x94d049bb133111ebull; return x ^ x >> 31;}
  constexpr Tables() {
    const int D[8][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}, {1, 1}, {1, -1}, {-1, 1}, {-1, -1}};
    for (int s = 0; s < SQ; s++) {int x = s % 4, y = s / 4; over[s] = (8 - y) * 4 + x;
      for (int d = 0; d < 8; d++) for (int k = 1; k < 9; k++) {int c = x + D[d][0] * k, r = y + D[d][1] * k; if (c < 0 || c > 3 || r < 0 || r > 8) break; to[s][d][n[s][d]++] = r * 4 + c; ray[d][s] |= 1ull << (r * 4 + c); star[d > 3][s] |= 1ull << (r * 4 + c); if (k == 1) step[s] |= 1ull << (r * 4 + c);}
      for (int t = 0; t < SQ; t++) {int a = t % 4 - x, b = t / 4 - y; if ((a * a == 1 && b * b == 4) || (a * a == 4 && b * b == 1)) hop[s] |= 1ull << t;}
      for (int w = 0; w < 2; w++) {int r = y + (w ? 1 : -1); if (r >= 0 && r < 9) for (int c = x - 1; c <= x + 1; c += 2) if (c >= 0 && c < 4) pawn[w][s] |= 1ull << (r * 4 + c);}}
    for (int i = 1; i < 16; i++) for (int s = 0; s < SQ; s++) z[i][s] = mix(i * 64 + s); zt = mix(77777);
  }
};
inline constexpr Tables T;
// the first man met going one way, and the squares hit up to him
inline int first(int d, u64 on) {return d & 1 ? 63 - __builtin_clzll(on) : __builtin_ctzll(on);}
inline u64 slide(int d, int s, u64 all) {u64 r = T.ray[d][s], b = r & all; return b ? r ^ T.ray[d][first(d, b)] : r;}
constexpr u64 ALL = (1ull << SQ) - 1, FA = 0x111111111ull, FD = FA << 3;   // the board, and its two edge files
inline u64 sides(u64 x) {return (x & ~FD) << 1 | (x & ~FA) >> 1;}
struct Board {
  u8 b[SQ]; u8 turn, quiet, pawns[2], has[2];   // has: a bit a kind, on the board. What is off it waits to be crowned
  u64 own[2], on[7], key; u8 nc; u8 ch[8][3];          // what the last move changed: piece, square, 1 put or 0 taken off
  void put(int t, int s) {b[s] = t; own[side(t)] |= 1ull << s; on[kind(t)] |= 1ull << s; key ^= T.z[t][s]; if (kind(t) == P) pawns[side(t)]++; else has[side(t)] |= 1 << kind(t); ch[nc][0] = t; ch[nc][1] = s; ch[nc++][2] = 1;}
  void off(int s) {int t = b[s]; b[s] = 0; own[side(t)] &= ~(1ull << s); on[kind(t)] &= ~(1ull << s); key ^= T.z[t][s]; if (kind(t) == P) pawns[side(t)]--; else has[side(t)] &= ~(1 << kind(t)); ch[nc][0] = t; ch[nc][1] = s; ch[nc++][2] = 0;}
  int crowned(int w) const {return ~has[w] & (1 << N | 1 << B | 1 << R | 1 << Q);}
  void crown(int w) {if (pawns[w] == 1 && !(has[w] & (1 << Q | 1 << K))) {u64 o = own[w]; while (o) {int s = low(o); if (kind(b[s]) == P) {off(s); put(K + 8 * w, s); return;}}}}
};
inline void clear(Board& p) {for (int s = 0; s < SQ; s++) p.b[s] = 0; p.turn = p.quiet = p.nc = 0; for (int w = 0; w < 2; w++) p.pawns[w] = p.has[w] = 0, p.own[w] = 0; for (u64& x : p.on) x = 0; p.key = 0;}
inline int code(char c) {const char* L = ".PNBRQK..pnbrqk"; for (int i = 0; L[i]; i++) if (L[i] == c && c != '.') return i; return 0;}
inline void read(Board& p, const char* s, int turn, int quiet = 0) {clear(p); for (int i = 0; i < SQ; i++) if (int t = code(s[i])) {p.nc = 0; p.put(t, i);} p.nc = 0; p.turn = turn; p.quiet = quiet; if (turn) p.key ^= T.zt;}
inline const char* START = "rnqbpppp....................PPPPRNQB";
// is square q hit by side w?
inline bool hit(const Board& p, int q, int w) {
  u64 me = p.own[w]; if ((T.hop[q] & p.on[N] | T.pawn[1 - w][q] & p.on[P] | T.step[q] & p.on[K]) & me) return true;
  u64 all = p.own[0] | p.own[1]; for (int g = 0; g < 2; g++) {u64 m = (p.on[g ? B : R] | p.on[Q]) & me & T.star[g][q]; if (m) for (int d = 4 * g; d < 4 * g + 4; d++) {u64 b = T.ray[d][q] & all; if (b && m >> first(d, b) & 1) return true;}}
  return false;
}
inline int king(const Board& p, int w) {u64 k = p.on[K] & p.own[w]; return k ? __builtin_ctzll(k) : -1;}
inline bool checked(const Board& p, int w) {int k = king(p, w); return k >= 0 && hit(p, k, 1 - w);}
inline void play(const Board& p, Move m, Board& o) {
  o = p; o.nc = 0; int w = p.turn, t = p.b[m.from]; bool c = p.b[m.to]; if (c) o.off(m.to); o.off(m.from); o.put(m.promo ? m.promo + 8 * w : t, m.to);
  o.crown(0); o.crown(1); o.turn = 1 - w; o.key ^= T.zt; o.quiet = c || kind(t) == P ? 0 : p.quiet + 1;
}
struct List {Move m[160]; int v[160]; int n = 0;};
// every move a side may make (takes: only the taking and crowning ones)
inline void moves(const Board& p, List& L, bool takes = false) {
  L.n = 0; int w = p.turn, last = w ? 8 : 0, back = p.crowned(w); u64 all = p.own[0] | p.own[1], me = p.own[w], ks = p.on[K], foe = p.own[1 - w] & ~ks, end = 0xfull << last * 4, to = takes ? foe : ~(me | ks) & ALL;   // a king is never taken
  // only a side with a king, or one a crowning may leave with one, has moves to throw away
  bool kinged = ks & me, near = !kinged && !(p.has[w] & 1 << Q) && p.pawns[w] == 2; Move* m = L.m;
  auto add = [&](int f, int t, int pr) {*m = Move{(u8)f, (u8)t, (u8)pr, 0}; if (kinged || (near && pr)) {Board o; play(p, *m, o); if (checked(o, w)) return;} m++;};
  auto step = [&](int f, int t) {if (end >> t & 1) {for (int k = N; k <= Q; k++) if (back & 1 << k) add(f, t, k);} else add(f, t, 0);};
  u64 o = me; while (o) {int f = low(o), u = kind(p.b[f]);
    if (u == P) {
      int dir = w ? 4 : -4, a = f + dir; if (a >= 0 && a < SQ && !(all >> a & 1)) {if (!takes || end >> a & 1) step(f, a); if (!takes && f / 4 == (w ? 1 : 7) && !(all >> (a + dir) & 1)) add(f, a + dir, 0);}
      u64 h = T.pawn[w][f] & foe; while (h) step(f, low(h)); continue;}
    if (u == N) {u64 h = T.hop[f] & to; while (h) add(f, low(h), 0); continue;}
    if (u == K) {u64 h = T.step[f] & (to | (end & ~(me | ks))); while (h) {int t = low(h); add(f, t, end >> t & 1 ? Q : 0);} continue;}
    int d = u == B ? 4 : 0, z = u == R ? 4 : 8; if (takes && !(((d ? 0 : T.star[0][f]) | (z > 4 ? T.star[1][f] : 0)) & foe)) continue;
    for (; d < z; d++) {u64 h = slide(d, f, all) & to; if (d & 1) while (h) {int t = 63 - __builtin_clzll(h); h ^= 1ull << t; add(f, t, 0);} else while (h) add(f, low(h), 0);}}
  L.n = m - L.m;
}
// what a player of positions sees, a set of squares a side: 0 what it hits, 1 what its pawns hit, 2 what it hits twice, 3 its men
// under fire with nobody behind them, 4 its pawns no pawn can stop, 5 those a pawn guards, 6 those side by side, 7 those alone
// (Marcos, 24 Dec: "learn positional chess ... Pawn structure seems to be important")
inline void eyes(const Board& p, u64 e[SETS][2], bool pawns = true) {   // pawns: whether one moved or went; if none did, what is said of them stands
#ifdef BLIND   // a build that sees pieces on squares and nothing more, for a network taught that way (SEARCH.md): off by default
  for (int k = 0; k < SETS; k++) e[k][0] = e[k][1] = 0; return;
#endif
  u64 all = p.own[0] | p.own[1], pw[2] = {p.on[P] & p.own[0], p.on[P] & p.own[1]};
  for (int w = 0; w < 2; w++) {
    u64 l = w ? (pw[1] & ~FA) << 3 : (pw[0] & ~FA) >> 5, r = w ? (pw[1] & ~FD) << 5 : (pw[0] & ~FD) >> 3; l &= ALL; r &= ALL; u64 one = l | r, two = l & r; if (pawns) e[1][w] = one;
    auto see = [&](u64 a) {two |= one & a; one |= a;}; u64 o = p.on[N] & p.own[w]; while (o) see(T.hop[low(o)]); o = p.on[K] & p.own[w]; while (o) see(T.step[low(o)]);
    o = (p.on[R] | p.on[Q]) & p.own[w]; while (o) {int s = low(o); see(slide(0, s, all) | slide(1, s, all) | slide(2, s, all) | slide(3, s, all));}
    o = (p.on[B] | p.on[Q]) & p.own[w]; while (o) {int s = low(o); see(slide(4, s, all) | slide(5, s, all) | slide(6, s, all) | slide(7, s, all));} e[0][w] = one; e[2][w] = two;}
  for (int w = 0; w < 2; w++) e[3][w] = p.own[w] & e[0][1 - w] & ~e[0][w]; if (!pawns) return;
  for (int w = 0; w < 2; w++) {
    u64 x = pw[1 - w]; if (w) x >>= 4, x |= x >> 4, x |= x >> 8, x |= x >> 16; else x <<= 4, x |= x << 4, x |= x << 8, x |= x << 16, x &= ALL; x |= sides(x);   // where a foe's pawn can stop one
    u64 f = pw[w]; f |= f >> 4; f |= f >> 8; f |= f >> 16; f &= 15; f *= FA;   // the files that have one
    e[4][w] = pw[w] & ~x; e[5][w] = pw[w] & e[1][w]; e[6][w] = pw[w] & sides(pw[w]); e[7][w] = pw[w] & ~sides(f);}
}
// the squares each side hits
inline void hits(const Board& p, u64 h[2]) {u64 e[SETS][2]; eyes(p, e, false); h[0] = e[0][0]; h[1] = e[0][1];}
enum End {ON, WIN_W, WIN_B, DRAW};
// the endings that need no list of moves: a side with no life left, or two against one with the red queen
inline End quick(const Board& p) {
  constexpr int Q1 = 1 << Q, L = 1 << Q | 1 << K; bool l0 = p.pawns[0] || p.has[0] & L, l1 = p.pawns[1] || p.has[1] & L; if (!l0) return WIN_B; if (!l1) return WIN_W;
  if ((p.own[0] & (p.own[0] - 1)) == 0 && p.own[1] & (p.own[1] - 1) && p.has[1] & Q1) return WIN_B; if ((p.own[1] & (p.own[1] - 1)) == 0 && p.own[0] & (p.own[0] - 1) && p.has[0] & Q1) return WIN_W; return ON;
}
// ---------- the network: what stands where and what each side hits, seen from both sides; one of eight last layers, by
// how many pieces are left. Whole numbers only, so the phone and the trainer agree to the last digit ----------
struct Net {i16 w[IN][H], b[H], o[OUT][2 * H]; int32_t ob[OUT];};
struct Acc {alignas(32) i16 v[2][H]; u64 h[SETS][2]; bool ok;};
inline int rel(int w, int s) {return w ? (8 - s / 4) * 4 + s % 4 : s;}
inline int fPiece(int w, int t, int s) {return (kind(t) - 1 + 6 * (side(t) != w)) * 36 + rel(w, s);}
inline int fHit(int w, int set, int by, int s) {return 432 + 72 * set + 36 * (by != w) + rel(w, s);}
#ifdef __wasm_simd128__
typedef i16 V __attribute__((vector_size(16)));
#elif defined(__AVX512BW__)
typedef i16 V __attribute__((vector_size(64)));
#else
typedef i16 V __attribute__((vector_size(32)));
#endif
typedef V VU __attribute__((aligned(2), may_alias)); constexpr int LANE = sizeof(V) / 2, RUN = LANE * 4;   // four registers at a time stay in hand while every change goes over them
// a = from, and some rows in and some out
inline void shift(i16* a, const i16* from, const i16* const* in, int ni, const i16* const* gone, int ng) {
  for (int k = 0; k < H; k += RUN) {
    const VU* f = (const VU*)(from + k); V a0 = f[0], a1 = f[1], a2 = f[2], a3 = f[3];
    for (int i = 0; i < ni; i++) {const VU* w = (const VU*)(in[i] + k); a0 += w[0]; a1 += w[1]; a2 += w[2]; a3 += w[3];}
    for (int i = 0; i < ng; i++) {const VU* w = (const VU*)(gone[i] + k); a0 -= w[0]; a1 -= w[1]; a2 -= w[2]; a3 -= w[3];}
    VU* o = (VU*)(a + k); o[0] = a0; o[1] = a1; o[2] = a2; o[3] = a3;}
}
inline int32_t dot(const i16* __restrict a, const i16* __restrict w) {   // the sum of clamp(a, 0, 255) squared times w
#ifdef __wasm_simd128__
  v128_t s = wasm_i32x4_splat(0), z = wasm_i16x8_splat(0), t = wasm_i16x8_splat(QA);
  for (int k = 0; k < H; k += 8) {v128_t v = wasm_i16x8_min(wasm_i16x8_max(wasm_v128_load(a + k), z), t); s = wasm_i32x4_add(s, wasm_i32x4_dot_i16x8(wasm_i16x8_mul(v, wasm_v128_load(w + k)), v));}
  return wasm_i32x4_extract_lane(s, 0) + wasm_i32x4_extract_lane(s, 1) + wasm_i32x4_extract_lane(s, 2) + wasm_i32x4_extract_lane(s, 3);
#elif defined(__AVX512BW__)
  __m512i s = _mm512_setzero_si512(), r = s, z = s, t = _mm512_set1_epi16(QA); auto one = [&](int k, __m512i s) {__m512i v = _mm512_min_epi16(_mm512_max_epi16(_mm512_loadu_si512(a + k), z), t); return _mm512_add_epi32(s, _mm512_madd_epi16(_mm512_mullo_epi16(v, _mm512_loadu_si512(w + k)), v));};
  for (int k = 0; k < H; k += 64) s = one(k, s), r = one(k + 32, r); return _mm512_reduce_add_epi32(_mm512_add_epi32(s, r));
#else
  int32_t s = 0; for (int k = 0; k < H; k++) {i16 v = a[k] < 0 ? 0 : a[k] > QA ? QA : a[k]; i16 m = v * w[k]; s += (int32_t)m * v;} return s;
#endif
}
inline void fresh(const Net& n, const Board& p, Acc& a) {
  eyes(p, a.h); const i16* in[320];
  for (int w = 0; w < 2; w++) {int c = 0; for (int s = 0; s < SQ; s++) if (p.b[s]) in[c++] = n.w[fPiece(w, p.b[s], s)]; for (int e = 0; e < SETS; e++) for (int by = 0; by < 2; by++) {u64 h = a.h[e][by]; while (h) in[c++] = n.w[fHit(w, e, by, low(h))];} shift(a.v[w], n.b, in, c, nullptr, 0);} a.ok = true;
}
inline void next(const Net& n, const Acc& from, const Board& p, Acc& a) {
  u64 pw = 0; for (int i = 0; i < p.nc; i++) pw |= kind(p.ch[i][0]) == P; if (!pw) for (int e = 1; e < SETS; e += e == 1 ? 3 : 1) a.h[e][0] = from.h[e][0], a.h[e][1] = from.h[e][1]; eyes(p, a.h, pw);
  const i16 *in[2][160], *gone[2][160]; int c = 0, g = 0;   // each change is a row for one side and its mirror for the other: both lists are filled together
  for (int i = 0; i < p.nc; i++) {int t = p.ch[i][0], s = p.ch[i][1]; auto& l = p.ch[i][2] ? in : gone; int& k = p.ch[i][2] ? c : g; l[0][k] = n.w[fPiece(0, t, s)]; l[1][k++] = n.w[fPiece(1, t, s)];}
  auto rows = [&](int e, int by) {
    u64 x = a.h[e][by] ^ from.h[e][by]; if (!x) return; const auto *r0 = n.w + 432 + 72 * e + 36 * by, *r1 = n.w + 432 + 72 * e + 36 * (1 - by); u64 on = a.h[e][by] & x, off = from.h[e][by] & x;
    while (on) {int s = low(on); in[0][c] = r0[s]; in[1][c++] = r1[T.over[s]];} while (off) {int s = low(off); gone[0][g] = r0[s]; gone[1][g++] = r1[T.over[s]];}};
  for (int by = 0; by < 2; by++) {rows(0, by); rows(2, by); rows(3, by); if (pw) {rows(1, by); rows(4, by); rows(5, by); rows(6, by); rows(7, by);}}
  shift(a.v[0], from.v[0], in[0], c, gone[0], g); shift(a.v[1], from.v[1], in[1], c, gone[1], g); a.ok = true;
}
inline int bucket(const Board& p) {int c = pop(p.own[0] | p.own[1]); return c < 3 ? 0 : (c - 1) / 2 > 7 ? 7 : (c - 1) / 2;}
inline int value(const Net& n, const Board& p, const Acc& a) {
  int k = bucket(p), w = p.turn; int64_t s = (int64_t)dot(a.v[w], n.o[k]) + dot(a.v[1 - w], n.o[k] + H); s = (s / QA + n.ob[k]) * SCALE / (QA * QB); return s > LIM ? LIM : s < -LIM ? -LIM : (int)s;
}
// ---------- the solved endings: how a position with few pieces ends, from the side to move: won in n (n > 0), lost in n
// (n < 0, -1000 when it is mate already), 0 drawn; false when it isn't one of them ----------
struct Ends {virtual bool probe(const Board&, int& n) const = 0;};
// ---------- the search ----------
constexpr int WORTH[7] = {0, 100, 300, 300, 550, 1000, 300};
struct Slot {u64 key; uint16_t m; i16 v, e; int8_t d; u8 k;};   // 16 bytes: the best move, what it came to, what the network said of it, how deep and which kind of bound
constexpr i16 UNSAID = -32768;
inline uint16_t tight(Move m) {return m.from | m.to << 6 | m.promo << 12;}
inline Move loose(uint16_t m) {return {(u8)(m & 63), (u8)(m >> 6 & 63), (u8)(m >> 12), 0};}
// late moves cut by depth and by how late (switch 12): the cut grows as log(depth) times log(move number), as the
// engines that look 20 deep do. Built once
// (its own logarithm, worked out when compiled: the phone build has no maths library)
constexpr double ln(double x) {int k = 0; while (x >= 2) x /= 2, k++; double y = (x - 1) / (x + 1), y2 = y * y, t = y, s = 0; for (int j = 1; j < 40; j += 2) {s += t / j; t *= y2;} return 2 * s + k * .6931471805599453;}
struct Late {u8 r[64][64]{}; constexpr Late() {double l[64]{}; for (int i = 1; i < 64; i++) l[i] = ln(i); for (int d = 1; d < 64; d++) for (int i = 1; i < 64; i++) {double x = .75 + l[d] * l[i] / 2.3; r[d][i] = x < 0 ? 0 : (u8)x;}}};
inline constexpr Late LMR;
// the engine that plays: its search's switches. 37 (0, 2, 5) until 24 Dec; then switch 10 too (memory in the capture
// search), the judge's exam: level in play, 10 to 12% faster (SEARCH.md). One line to change; @37 stays reachable in tests
#ifdef PLAY_AS   // the phone's build says which player it is (build.mjs, OPT)
constexpr int PLAYS = PLAY_AS;
#else
constexpr int PLAYS = 1061;
#endif
// switch 31, Red Fish's use of its thinking, on Crimson Fish's 19 (25 Dec, after the night match: "Let's merge the learnings").
// 19 stops early on a move that has not changed and goes on when the move or the judgement just changed. 31 adds where
// the positions go over a game and how each look is entered: TM[0] the game's first half-moves, which get TM[1]% of the
// allowance (longer thought pays almost nothing there, README), the rest TM[2]%; and a deeper look is not begun when it
// would likely end past TM[4]% of what the move is allowed (the next look costs about TM[3]% of the last one).
// TM[5], TM[6]: the allowance when the other side answered as it expected (the reply it remembered for its own move),
// and when it did not: a surprise is where the game turns, and what it had looked at is of less use there.
// TM[7], off at 0: the allowance when its last look had one side 150 to 600 ahead, where the games say the result hangs
// (a third to two thirds of such leads are won), in % of the allowance.
// TQ: how far a look may run by what it finds, in % of the allowance. Switch 19's own numbers, here to be moved: a fall
// of more than TQ[0] gets TQ[1]; the same move five looks running TQ[2], three TQ[3]; a move just changed TQ[4];
// otherwise TQ[5]; and nothing runs past TQ[6]
inline int TM[8] = {20, 40, 100, 200, 150, 100, 100, 0};
inline int TQ[7] = {25, 300, 30, 55, 150, 100, 400};
// PR, a trial under switch 31 (off while PR[1] is 100): the game's clock felt. A game is drawn at 100 half-moves with
// nothing taken and no pawn moved, and a look sees that only when it is a few moves off; until then a lead it cannot turn
// into anything reads the same every move and it shuffles. So past PR[0] such half-moves what a position is worth fades,
// in a straight line, down to PR[1]% at the hundredth: a line that takes or pushes keeps its full worth and wins the choice
inline int PR[2] = {20, 100};
// QN, a trial under switch 31 (off while QN[0] is 0): a lead is worth less without both queens on the board. Over 3,800
// games of the night, the same lead won half as often with a queen gone (200 to 350 ahead: 18% against 36%), so it was
// trading queens while ahead and then could not win. Whoever leads loses QN[0] of the lead when either queen is off, in
// full from QN[1] ahead (less below it, in proportion), fading from QN[2] to nothing at QN[3], where a lead wins anyway
inline int QN[4] = {0, 150, 500, 700};
struct Fish {
  const Net* net = nullptr; const Ends* ends = nullptr; Slot* tt = nullptr; uint32_t mask = 0; u64 salt = 0;
  u64 past[512]; int np = 0;                       // the game's positions since the last capture or pawn move
  Board st[PLY + 2]; Acc ac[PLY + 2]; u64 path[PLY + 2]; Move kill[PLY + 2][2], came[PLY + 2], best; int hist[2][SQ][SQ]; int root = 0, reached = 0;
  int opt = PLAYS, seen_[PLY + 2]; i16 cont[15 * SQ][15 * SQ]; int lean[2][16384]; int skipAt = -1; Move skip{};   // opt: which tricks are on, a bit each, for trying them against one another; these three won 57% of 1,200 games against none
  long nodes = 0, limit = 0; bool out = false; int (*late)() = nullptr;
  void forget() {prev = lastv = goal = held = gply = 0; hope = 0; for (uint32_t i = 0; i <= mask; i++) tt[i] = Slot{}; for (auto& a : hist) for (auto& b : a) for (int& c : b) c = 0; for (auto& a : cont) for (i16& c : a) c = 0; for (auto& a : lean) for (int& c : a) c = 0;}
  bool has(int k) const {return opt >> k & 1;}
  int plain(const Board& p) {int m = 0; for (int s = 0; s < SQ; s++) if (int t = p.b[s]) m += side(t) == p.turn ? WORTH[kind(t)] : -WORTH[kind(t)]; return m + int(T.mix(p.key ^ salt) % 21) - 10;}
  int judge(int y) {if (!net) return plain(st[y]); int k = y; while (!ac[k].ok) k--; while (k < y) {k++; next(*net, ac[k - 1], st[k], ac[k]);} return value(*net, st[y], ac[y]);}
  u64 pawnsOf(const Board& p) const {u64 h = 0; for (int w = 0; w < 2; w++) {u64 o = p.own[w]; while (o) {int s = low(o); if (kind(p.b[s]) == P) h ^= T.z[P + 8 * w][s];}} return (h ^ h >> 20) & 16383;}
  // a plan leaned on: a say of its own in what a position is worth, for the side that follows it (Marcos, 24 Dec: "a queen with
  // 4 extra lives"). 1 two pawns run side by side, 2 all of them go, 3 they go and the red queen is kept like a king, 4 one pawn
  // stays home like a king and the rest play, 5 one stays home and two run
  int plan = 0, planner = 0, push = 0;
  int planned(const Board& p) const {
    int w = planner, up[4], at[4], n = 0, q = -1; u64 o = p.own[w], e[SETS][2]; eyes(p, e); const u64* h = e[0]; while (o) {int s = low(o); if (kind(p.b[s]) == P && n < 4) {at[n] = s; up[n++] = w ? s / 4 - 1 : 7 - s / 4;} if (kind(p.b[s]) == Q) q = s;}
    for (int i = 1; i < n; i++) for (int j = i; j && up[j] > up[j - 1]; j--) {int a = up[j]; up[j] = up[j - 1]; up[j - 1] = a; a = at[j]; at[j] = at[j - 1]; at[j - 1] = a;}
    int v = 0; auto run = [&] {if (n > 0) v += up[0] * 10; if (n > 1) {v += up[1] * 10; int f = at[0] % 4 - at[1] % 4; if ((f == 1 || f == -1) && up[0] - up[1] < 2) v += 15;}};
    auto home = [&] {if (!n) return; int k = n - 1; v += up[k] < 2 ? 30 : 0; if (!(h[1 - w] >> at[k] & 1)) v += 15; if (h[w] >> at[k] & 1) v += 15;};
    if (plan == 1 || plan == 5) run(); if (plan == 4 || plan == 5) home(); if (plan == 2 || plan == 3) for (int i = 0; i < n; i++) v += up[i] * 8;
    if (plan == 3 && q >= 0) {int back = w ? q / 4 : 8 - q / 4; v += back < 2 ? 30 : 0; v -= 8 * pop(T.step[q] & h[1 - w]);}
    v = v * push / 100; return p.turn == w ? v : -v;
  }
  // Crimson Fish's style (Marcos, 24 Dec: "I want it to be agressive and creative, tap into Magnus and Fischer way of playing"), every
  // bit off unless asked for, so the engine that plays is untouched. For the side that thinks (me):
  // 17 no quiet draw (Fischer): a draw is worth less than level to me. 18 the pieces stay on (Magnus): both red queens on the board is worth
  // something to me unless I am well ahead. 19 it thinks where it matters (Marcos: "tries to predict as many moves forward as possible. If I this
  // then that or this then that n times"): think() stops early on a move that has not changed and goes on, up to four times its allowance, when the
  // move has just changed or its judgement has just fallen. The one switch here that wins at equal weight (CRIMSON.md); it was the initiative at first.
  // 20 the crowning race: my far pawns, once something of mine has been eaten. 22 a red queen under fire is looked at one move further, as a check is.
  // 21 worse, it seeks complications (Fischer, as Suetin read him: "in a worse position he seizes any opportunity to cause complications"): the men
  // stay on while I am behind, and a draw is no longer scorned then. 23 technique (Magnus): well ahead, every man traded off is worth something,
  // towards two against one. 24 the red queens' worth to me doubled
  // 28 purpose (Marcos: "he plays with a purpose ... Play with objectives and look what you have"): before each move the position is read and one
  // objective chosen (aim): 1 trade down when well ahead, 4 complicate when well behind, 2 the hunt when their red queen has one pawn or none behind
  // her, 3 the crowning race, 5 the squeeze when level as white; it is held for three of my moves (nine with 30) unless I become clearly ahead or
  // behind. 29 the moves that serve the objective are cut one less in the look (two with 30), so their lines are read further. 30 also complicates
  // only at 150 behind. prev: what my last move's look said
  u64 hope = 0;   // switch 31: the position it expects to move from next (its move, then the reply it remembered)
  int me = 0, lastv = 0, prev = 0, goal = 0, held = 0, gply = 0;   // gply: half-moves of the game so far (stood counts them)
  void aim(const Board& p) {
    int w = me, g = 0, far = 0; u64 o = p.on[P] & p.own[w]; while (o) {int q = low(o), r = w ? q / 4 - 1 : 7 - q / 4; if (r > far) far = r;}
    if (prev > 120) g = 1; else if (prev < (has(30) ? -150 : -80)) g = 4; else if ((p.has[1 - w] >> Q & 1) && p.pawns[1 - w] <= 1) g = 2; else if (far >= 4 && p.crowned(w)) g = 3; else if (w == 0 || prev > 25) g = 5;
    if (g == goal) {if (held > 0) held--; return;} if (held > 0 && g != 1 && g != 4) {held--; return;} goal = g; held = has(30) ? 9 : 3;
  }
  bool serves(const Board& p, Move m, int y) const {
    if (goal == 3 || goal == 5) return kind(p.b[m.from]) == P; if (goal == 2) {u64 q = st[y + 1].on[Q] & st[y + 1].own[1 - me]; return q && hit(st[y + 1], __builtin_ctzll(q), me);} return false;
  }
  int draw(const Board& p) const {if (has(28)) return goal && goal != 4 ? (p.turn == me ? -30 : 30) : 0; return has(17) && !(has(21) && lastv < -40) && !(has(27) && lastv < 20) ? (p.turn == me ? -30 : 30) : 0;}   // 27 (Magnus): press only from the better side: a draw is scorned when the last look had me ahead, taken when level
  int style(const Board& p, int v) const {
    int s = 0, w = me, mv = p.turn == me ? v : -v, men = pop(p.own[0] | p.own[1]); if (has(18) && (p.has[0] & p.has[1] & 1 << Q) && mv < 150) s += has(24) ? 50 : 25;
    if (has(21) && mv < -60) s += 4 * (men - 8); if (has(23) && mv > 150) s += 5 * (16 - men);
    if (has(28) && goal) {bool both = p.has[0] & p.has[1] & 1 << Q;
      if (goal == 1) s += 8 * (16 - men);
      else if (goal == 2) {u64 q = p.on[Q] & p.own[1 - w]; if (!q) s += 60; else {int qs = __builtin_ctzll(q); u64 h[2]; hits(p, h); s += (h[w] >> qs & 1 ? 25 : 0) + 6 * pop(T.step[qs] & h[w]);}}
      else if (goal == 3) {int far = 0; u64 o = p.on[P] & p.own[w]; while (o) {int q = low(o), r = w ? q / 4 - 1 : 7 - q / 4; if (r > far) far = r;} s += 16 * (far - 3);}
      else if (goal == 4) s += 4 * (men - 8) + (both ? 30 : 0);
      else if (goal == 5) {u64 h[2]; hits(p, h); const u64 half[2] = {0xffffull, 0xffffull << 20}; s += 3 * pop(h[w] & half[w]) + (both ? 20 : 0);}}
    if (has(20) && p.crowned(w)) {u64 o = p.on[P] & p.own[w]; while (o) {int q = low(o), r = w ? q / 4 - 1 : 7 - q / 4; if (r >= 5) s += 14 * (r - 4);}}
    return p.turn == me ? s : -s;
  }
  // 25, 26: pawns up the board are worth less than the network says, 5 or 10 hundredths a row (both together 15), for both sides alike: its long look
  // promises about 3 points for a pawn move where play gives none (OPENINGS.md). Not a style: a correction to the eyes both players share
  int rows(const Board& p) const {int r = 0; u64 o = p.on[P]; while (o) {int q = low(o); r += side(p.b[q]) == p.turn ? (p.turn ? q / 4 - 1 : 7 - q / 4) : -(p.turn ? 7 - q / 4 : q / 4 - 1);} return r;}
  int judged(int y, int v) {v = judged0(y, v); int q = st[y].quiet; if (has(31) && PR[1] < 100 && q > PR[0]) v = v * (100 * (100 - PR[0]) - (100 - PR[1]) * (q - PR[0])) / (100 * (100 - PR[0]));
    if (has(31) && QN[0] && !((st[y].has[0] & st[y].has[1]) >> Q & 1)) {int a = v < 0 ? -v : v, pen = QN[0] * (a < QN[1] ? a : QN[1]) / QN[1]; if (a > QN[2]) pen = a >= QN[3] ? 0 : pen * (QN[3] - a) / (QN[3] - QN[2]); v += v < 0 ? pen : -pen;} return v;}
  int judged0(int y, int v) { if (opt >> 25 & 3) v -= (has(25) * 5 + has(26) * 10) * rows(st[y]); if (opt >> 17) {v += style(st[y], v); v = v > LIM ? LIM : v < -LIM ? -LIM : v;} if (has(9)) v += (int)(st[y].key >> 40) % 3 - 1; if (plan) {v += planned(st[y]); v = v > LIM ? LIM : v < -LIM ? -LIM : v;} if (!has(4)) return v; v += lean[st[y].turn][pawnsOf(st[y])] / 256; return v > LIM ? LIM : v < -LIM ? -LIM : v;}
  void down(int y, Move m) {came[y + 1] = m; play(st[y], m, st[y + 1]); __builtin_prefetch(&tt[(st[y + 1].key ^ salt) & mask]); ac[y + 1].ok = false;}
  static int over(End e, int w, int y) {return e == DRAW ? 0 : (e == WIN_W) == (w == 0) ? WON - y : y - WON;}
  bool known(const Board& p, int y, int& v) {int n; if (!ends || !ends->probe(p, n)) return false; v = n == 0 ? 0 : n > 0 ? WON - y - n : n == -1000 ? y - WON : y - WON - n; return true;}
  // what a trade on a square comes to: each side takes back with its least piece for as long as it pays
  static int least(const Board& p, u64 men, int q, int w, int& at) {
    u64 me = p.own[w] & men, h = T.pawn[1 - w][q] & me & p.on[P]; if (h) {at = __builtin_ctzll(h); return P;} h = T.hop[q] & me & p.on[N]; if (h) {at = __builtin_ctzll(h); return N;}
    int best = 0; for (int g = 0; g < 2; g++) {u64 m = me & T.star[g][q] & (p.on[g ? B : R] | p.on[Q]); if (m) for (int d = 4 * g; d < 4 * g + 4; d++) {u64 b = T.ray[d][q] & men; if (!b) continue; int s = first(d, b); if (!(m >> s & 1)) continue; int u = kind(p.b[s]); if (!best || WORTH[u] < WORTH[best]) best = u, at = s;}}
    if (!best && (h = T.step[q] & me & p.on[K])) {at = __builtin_ctzll(h); return K;} return best;
  }
  int trade(const Board& p, Move m) {
    int g[40], n = 0, w = p.turn, at = m.from, on = kind(p.b[m.from]); u64 men = p.own[0] | p.own[1]; g[0] = WORTH[kind(p.b[m.to])] + (m.promo ? WORTH[m.promo] - 100 : 0); if (m.promo) on = m.promo; men &= ~(1ull << at);
    for (w = 1 - w; n < 32; w = 1 - w) {int u = least(p, men & ~(1ull << m.to), m.to, w, at); if (!u) break; n++; g[n] = WORTH[on] - g[n - 1]; on = u; men &= ~(1ull << at);}
    while (n) {g[n - 1] = -(-g[n - 1] > g[n] ? -g[n - 1] : g[n]); n--;} return g[0];
  }
  int slotOf(int y) const {Move m = came[y]; return y > 0 && m.some() ? st[y].b[m.to] * SQ + m.to : -1;}
  void order(const Board& p, List& L, Move first, int y) {
    for (int i = 0; i < L.n; i++) {Move m = L.m[i]; int c = kind(p.b[m.to]), s = hist[p.turn][m.from][m.to]; if (c || m.promo) s = 1000000 + (c ? WORTH[c] * 16 - WORTH[kind(p.b[m.from])] : 0) + (m.promo ? WORTH[m.promo] * 8 : 0) - (has(0) && !m.promo && WORTH[c] < WORTH[kind(p.b[m.from])] && trade(p, m) < 0 ? 1500000 : 0); else if (m == kill[y][0]) s = 900000; else if (m == kill[y][1]) s = 800000; else if (has(1)) {int c1 = slotOf(y), c2 = y > 1 ? slotOf(y - 1) : -1, me = p.b[m.from] * SQ + m.to; if (c1 >= 0) s += cont[c1][me]; if (c2 >= 0) s += cont[c2][me];} if (first.some() && m == first) s = 9000000; L.v[i] = s;}
  }
  static Move pick(List& L, int i) {int b = i; for (int k = i + 1; k < L.n; k++) if (L.v[k] > L.v[b]) b = k; Move m = L.m[b]; int v = L.v[b]; L.m[b] = L.m[i]; L.v[b] = L.v[i]; L.m[i] = m; L.v[i] = v; return m;}
  int calm(int y, int lo, int hi, int d) {
    nodes++; const Board& p = st[y]; if (End e = quick(p); e != ON) return over(e, p.turn, y); int v; if (known(p, y, v)) return v; if (y >= PLY) return judge(y); u64 k = p.key ^ salt; Slot& t = tt[k & mask]; bool known = t.key == k; Move first{}, bm{}; int lo0 = lo, raw = known ? t.e : UNSAID;
    if (known && has(10)) {int tv = t.v > SURE ? t.v - y : t.v < -SURE ? t.v + y : t.v; if (hi - lo == 1 && (t.k == 0 || (t.k == 1 && tv >= hi) || (t.k == 2 && tv <= lo))) return tv; first = loose(t.m);}
    auto say = [&](int b) {if (!has(10) || (t.key == k && t.d > 0) || (has(11) && t.key != k && t.d > 3)) return; t.key = k; t.m = tight(bm); t.v = b > SURE ? b + y : b < -SURE ? b - y : b; t.e = raw; t.d = 0; t.k = b >= hi ? 1 : b <= lo0 ? 2 : 0;};
    bool chk = checked(p, p.turn); int b = -WON, still = 0; if (!chk || d <= -8) {if (raw == UNSAID) raw = judge(y); still = b = judged(y, raw); if (b >= hi) {say(b); return b;} if (d <= -8) return b; if (b > lo) lo = b;}
    List L; moves(p, L, !chk); if (chk && !L.n) return y - WON; order(p, L, first, y);
    for (int i = 0; i < L.n; i++) {Move m = pick(L, i); if (!chk && !m.promo && still + WORTH[kind(p.b[m.to])] + 250 < lo && pop(p.own[1 - p.turn]) > 3) continue; if (has(0) && !chk && !m.promo && L.v[i] < 0) continue; down(y, m); int v = -calm(y + 1, -hi, -lo, d - 1); if (v > b) b = v, bm = m; if (v > lo) lo = v; if (lo >= hi) break;}
    say(b); return b;
  }
  int go(int y, int d, int lo, int hi, bool nul = true) {
    const Board& p = st[y]; if (End e = quick(p); e != ON) return over(e, p.turn, y); int v;
    if (y) {for (int i = y - 2; i >= 0 && i >= y - p.quiet; i -= 2) if (path[i] == p.key) return draw(p); for (int i = np - 1; i >= 0; i--) if (past[i] == p.key) return draw(p); if (known(p, y, v)) return v;}
    if (p.quiet >= 100) return draw(p); bool chk = checked(p, p.turn); if (chk && y < 2 * root) d++; else if (has(22) && y && y < root) {u64 q = p.on[Q] & p.own[p.turn]; if (q && hit(p, __builtin_ctzll(q), 1 - p.turn)) d++;} if (d <= 0) return calm(y, lo, hi, 0); if (y >= PLY) return judge(y);
    nodes++; if (limit ? nodes >= limit : (nodes & 2047) == 0 && late && late()) out = true; if (out) return 0;
    path[y] = p.key; u64 k = p.key ^ salt; Slot& t = tt[k & mask]; Move first{}; bool pv = hi - lo > 1;
    int raw = t.key == k ? t.e : UNSAID; if (t.key == k && skipAt != y) {first = loose(t.m); int tv = t.v > SURE ? t.v - y : t.v < -SURE ? t.v + y : t.v; if (y && !pv && t.d >= d && (t.k == 0 || (t.k == 1 && tv >= hi) || (t.k == 2 && tv <= lo))) return tv;}
    if (!chk && raw == UNSAID) raw = judge(y); int still = chk ? -WON : judged(y, raw), men = pop(p.own[0] | p.own[1]);
    seen_[y] = still; bool better = has(2) && !chk && y > 1 && seen_[y - 2] != -WON && still > seen_[y - 2]; bool apart = skipAt == y; if (has(3) && !first.some() && d >= 4 && !apart) d--;
    if (!pv && !chk && y && !apart && lo > -SURE && hi < SURE && men > 5) {
      if (d <= (has(2) ? 7 : 5) && still - (has(2) ? 85 * (d - better) : 90 * d) >= hi) return still;
      if (nul && d >= 3 && still >= hi && men > 7) {Board& o = st[y + 1]; came[y + 1] = {}; o = p; o.nc = 0; o.turn = 1 - p.turn; o.key ^= T.zt; o.quiet = p.quiet + 1; ac[y + 1].ok = false; int nr = has(15) ? 3 + d / 3 + ((still - hi) / 150 < 3 ? (still - hi) / 150 : 3) : 3 + d / 4; int v = -go(y + 1, d - nr, -hi, 1 - hi, false); if (out) return 0; if (v >= hi) return v > SURE ? hi : v;}
    }
    List L; moves(p, L); if (!L.n) return chk ? y - WON : draw(p); order(p, L, first, y); int b = -WON - 1, lo0 = lo; Move bm = L.m[0], tried[64]; int nt = 0, n1 = 0;
    for (int i = 0; i < L.n; i++) {
      Move m = pick(L, i); if (apart && m == skip) continue; bool dull = !p.b[m.to] && !m.promo; if (!pv && !chk && dull && i && b > -SURE && men > 5 && d <= 3 && !has(13) && (i > (has(2) && !better ? 3 + 3 * d * d : 5 + 5 * d * d) || still + 110 * d + 60 < lo)) continue;
      // switch 13: late quiet moves left out further from the leaves, how many by depth, and quiet moves that cannot reach
      // the bound by a margin that grows with depth
      if (has(13) && !pv && !chk && dull && i && b > -SURE && men > 5 && d <= 8 && (i > (3 + d * d) * (better ? 2 : 1) || (d <= 6 && still + 80 + 100 * d < lo))) continue;
      // switch 14: near the leaves, a move that loses material on its square by more than the depth can win back is left out
      if (has(14) && !pv && !chk && i && b > -SURE && men > 5 && d <= 6 && !m.promo && trade(p, m) < (dull ? -40 * d * d : -110 * d)) continue;
      // a move that stands alone (the others all fall well short of what was remembered of it) is looked at one further
      int more = 0; if (has(5) && y && d >= 6 && m == first && !apart && t.key == k && t.k != 2 && t.d >= d - 3 && t.v < SURE && t.v > -SURE && y < 2 * root) {
        int aim = t.v - 2 * d; Move sk = skip; int sa = skipAt; skip = m; skipAt = y; int v = go(y, (d - 1) / 2, aim - 1, aim, false); skip = sk; skipAt = sa; if (out) return 0; path[y] = p.key; if (v < aim) more = 1; else if (aim >= hi) return aim; }
      down(y, m); int v;
      if (!n1++) v = -go(y + 1, d - 1 + more, -hi, -lo); else {
        int cut = 0; if (!has(12)) {if (d >= 3 && i >= 3 && dull && !chk) {cut = 1 + (i >= 8) + (d >= 7 && i >= 16); if (pv && cut) cut--; if (has(2) && !better && d >= 4) cut++; if (has(6) && d >= 9) cut++; if (hist[p.turn][m.from][m.to] > 4000 && cut) cut--;}}
        else if (d >= 2 && i >= 2 && dull && !chk) {int hh = hist[p.turn][m.from][m.to]; cut = LMR.r[d < 63 ? d : 63][i < 63 ? i : 63] - pv + (has(2) && !better) - hh / 5000 - (m == kill[y][0] || m == kill[y][1]); cut = cut < 0 ? 0 : cut > d - 2 ? d - 2 : cut;}
        if (cut && has(29) && p.turn == me && serves(p, m, y)) {cut -= has(30) ? 2 : 1; if (cut < 0) cut = 0;}
        v = -go(y + 1, d - 1 - cut, -lo - 1, -lo); if (v > lo && cut) v = -go(y + 1, d - 1, -lo - 1, -lo); if (v > lo && v < hi) v = -go(y + 1, d - 1, -hi, -lo);}
      if (out) return 0; if (!y && (v > lo || !i)) best = m; if (v > b) {b = v; bm = m;} if (v > lo) lo = v;
      if (lo >= hi) {if (dull) {if (!(m == kill[y][0])) kill[y][1] = kill[y][0], kill[y][0] = m; auto up = [&](Move q, int g) {int& h = hist[p.turn][q.from][q.to]; h += g - h * (g < 0 ? -g : g) / 16384;}; int g = 32 * d * d; if (g > 1600) g = 1600; up(m, g); for (int j = 0; j < nt; j++) up(tried[j], -g); if (has(1)) for (int back = 0; back < 2; back++) {int c = y - back > 0 ? slotOf(y - back) : -1; if (c < 0) continue; auto uc = [&](Move q, int g) {i16& h = cont[c][p.b[q.from] * SQ + q.to]; h += g - h * (g < 0 ? -g : g) / 16384;}; uc(m, g); for (int j = 0; j < nt; j++) uc(tried[j], -g);}} break;}
      if (dull && nt < 64) tried[nt++] = m;
    }
    if (apart) return b; if (n1 == 0) return still > lo0 ? lo0 : still;
    if (has(4) && !chk && !p.b[bm.to] && !bm.promo && b > -SURE && b < SURE && !(b <= lo0 && b >= still) && !(b >= hi && b <= still)) {int& c = lean[p.turn][pawnsOf(p)]; int e = (b - still) * 256, w = d < 16 ? d + 1 : 16; e = e > 65536 ? 65536 : e < -65536 ? -65536 : e; c += (e - c) * w / 256;}
    t.key = k; t.m = tight(bm); t.e = raw; t.v = b > SURE ? b + y : b < -SURE ? b - y : b; t.d = d; t.k = b <= lo0 ? 2 : b >= hi ? 1 : 0; return b;
  }
  // the best move and what it thinks of it, a move deeper at a time until its depth, its count of positions or its time
  int think(const Board& p, int depth, long most, Move* m) {
    if (has(7)) for (uint32_t i = 0; i <= mask; i++) tt[i] = Slot{}; if (has(8)) for (auto& a : hist) for (auto& b : a) for (int& c : b) c = 0;   // memory cleared between moves, to see what keeping it is worth
    st[0] = p; me = p.turn; prev = lastv; lastv = 0; if (has(28)) aim(p); if (net) fresh(*net, p, ac[0]); nodes = 0; limit = most; out = false; best = {}; for (auto& k : kill) k[0] = k[1] = {}; came[0] = {}; skipAt = -1; int v = 0; reached = 0; Move keep{};
    bool red = has(31) && most > 0, tm = (has(19) || red) && most > 0; long base = most, at = 0; static const int Q19[7] = {25, 300, 30, 55, 150, 100, 400}; const int* q = red ? TQ : Q19; if (red) {base = most * (gply < TM[0] ? TM[1] : TM[2]) / 100; if (hope) base = base * (p.key == hope ? TM[5] : TM[6]) / 100; if (TM[7]) {int a = prev < 0 ? -prev : prev; if (a >= 150 && a < 600) base = base * TM[7] / 100;}} if (tm) limit = base * q[6] / 100; int stable = 0, bef = 0; Move was{};
    List L; moves(p, L); if (!L.n) return 0; keep = L.m[0];
    for (int d = 1; d <= depth && d < PLY - 20; d++) {
      root = d; int a = d >= (has(16) ? 4 : 5) && v > -SURE && v < SURE ? (has(16) ? 20 : 40) : 2 * WON, lo = v - a, hi = v + a, r;
      for (;;) {r = go(0, d, lo < -WON - 2 ? -WON - 2 : lo, hi > WON + 2 ? WON + 2 : hi); if (out) break; if (r <= lo) lo -= a *= has(16) ? 2 : 4; else if (r >= hi) hi += a *= has(16) ? 2 : 4; else break;}
      if (out) {if (best.some() && d > 1) keep = best; break;} v = r; lastv = r; keep = best; reached = d; if (L.n == 1 && d >= 4) break;
      if (tm) {int fell = d >= 6 ? bef - r : 0; stable = keep == was ? stable + 1 : 0; was = keep; bef = r; long due = base * (fell > q[0] ? q[1] : stable >= 5 ? q[2] : stable >= 3 ? q[3] : stable == 0 ? q[4] : q[5]) / 100, cost = nodes - at; at = nodes; if (nodes >= due) break; if (red && TM[3] && nodes + cost * TM[3] / 100 > due * TM[4] / 100) break;} if (v > SURE && WON - v <= d) break; if (v < -SURE && WON + v <= d) break;
    }
    hope = 0; if (red && keep.some()) {play(st[0], keep, st[1]); u64 k = st[1].key ^ salt; const Slot& t = tt[k & mask]; if (t.key == k && t.m) {List R; moves(st[1], R); Move rm = loose(t.m); for (int i = 0; i < R.n; i++) if (R.m[i] == rm) {play(st[1], R.m[i], st[2]); hope = st[2].key; break;}}}
    *m = keep; return v;
  }
  // its easier levels: every move looked at `depth` moves ahead, and how good each seems blurred by up to about `blur`
  // hundredths of a pawn, so it goes wrong where a person might, by a little often and by a lot seldom. The score is the true one
  int human(const Board& p, int depth, int blur, u64 dice, Move* m, int only = 0) {   // only: 1 its pawns, 2 its pieces, when it can
    st[0] = p; me = p.turn; if (net) fresh(*net, p, ac[0]); nodes = 0; limit = 0; out = false; for (auto& k : kill) k[0] = k[1] = {}; came[0] = {}; skipAt = -1; root = depth; reached = depth; path[0] = p.key;
    List L; moves(p, L); if (only) {List K; for (int i = 0; i < L.n; i++) if ((kind(p.b[L.m[i].from]) == P) == (only == 1)) K.m[K.n++] = L.m[i]; if (K.n) L = K;} int b = -99999, v = 0; for (int i = 0; i < L.n; i++) {
      down(0, L.m[i]); int x = -go(1, depth - 1, -WON - 2, WON + 2), n = 0; for (int k = 0; k < 3; k++) {dice = T.mix(dice + i); n += (int)(dice % 2001) - 1000;}   // near a bell
      int y = x + n * blur / 1700; if (x > SURE && WON - x <= 1) y = 90000; if (y > b) {b = y; v = x; *m = L.m[i];}}
    return v;
  }
  // a move of the game itself: what stood before it can be come back to only while nothing is taken and no pawn moves
  void stood(const Board& before, const Board& after) {gply++; if (!after.quiet) np = 0; else if (np < 512) past[np++] = before.key;}
};
}
