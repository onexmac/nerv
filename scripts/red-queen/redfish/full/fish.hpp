// Red Fish on the full Red Queen board, the fast one (Marcos, 24 Dec: "do all the other suggestions as well"): it looks
// further because each move only touches what it changed, the way Stockfish does. One source for the trainer (train.cpp)
// and the phone (wasm.cpp, compiled to WebAssembly), so what is measured here is what plays there. No library is used.
// The rules are tall-rules.js's; train.cpp check compares them with tall.hpp, itself checked against the JavaScript.
#pragma once
#include <stdint.h>
#ifdef __wasm_simd128__
#include <wasm_simd128.h>
#endif
namespace fish {
typedef uint8_t u8; typedef uint64_t u64; typedef int16_t i16;
enum {E, P, N, B, R, Q, K};   // black's are + 8
constexpr int SQ = 36, PLY = 96, WON = 30000, SURE = 28000, LIM = 20000;
#ifndef WIDE
#define WIDE 128
#endif
constexpr int IN = 504, H = WIDE, OUT = 8, QA = 255, QB = 64, SCALE = 400;
inline int kind(int t) {return t & 7;}
inline int side(int t) {return t >> 3;}
inline int pop(u64 x) {return __builtin_popcountll(x);}
inline int low(u64& x) {int s = __builtin_ctzll(x); x &= x - 1; return s;}
struct Move {u8 from, to, promo, z; bool operator==(const Move& o) const {return from == o.from && to == o.to && promo == o.promo;} bool some() const {return from != to;}};
struct Tables {
  u64 hop[SQ]{}, step[SQ]{}, pawn[2][SQ]{}; u8 n[SQ][8]{}, to[SQ][8][8]{}; u64 z[16][SQ]{}, zt = 0;
  static constexpr u64 mix(u64 x) {x += 0x9e3779b97f4a7c15ull; x = (x ^ x >> 30) * 0xbf58476d1ce4e5b9ull; x = (x ^ x >> 27) * 0x94d049bb133111ebull; return x ^ x >> 31;}
  constexpr Tables() {
    const int D[8][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}, {1, 1}, {1, -1}, {-1, 1}, {-1, -1}};
    for (int s = 0; s < SQ; s++) {int x = s % 4, y = s / 4;
      for (int d = 0; d < 8; d++) for (int k = 1; k < 9; k++) {int c = x + D[d][0] * k, r = y + D[d][1] * k; if (c < 0 || c > 3 || r < 0 || r > 8) break; to[s][d][n[s][d]++] = r * 4 + c; if (k == 1) step[s] |= 1ull << (r * 4 + c);}
      for (int t = 0; t < SQ; t++) {int a = t % 4 - x, b = t / 4 - y; if ((a * a == 1 && b * b == 4) || (a * a == 4 && b * b == 1)) hop[s] |= 1ull << t;}
      for (int w = 0; w < 2; w++) {int r = y + (w ? 1 : -1); if (r >= 0 && r < 9) for (int c = x - 1; c <= x + 1; c += 2) if (c >= 0 && c < 4) pawn[w][s] |= 1ull << (r * 4 + c);}}
    for (int i = 1; i < 16; i++) for (int s = 0; s < SQ; s++) z[i][s] = mix(i * 64 + s); zt = mix(77777);
  }
};
inline constexpr Tables T;
struct Board {
  u8 b[SQ]; u8 turn, quiet, pawns[2], has[2];   // has: a bit a kind, on the board. What is off it waits to be crowned
  u64 own[2], key; u8 nc; u8 ch[8][3];          // what the last move changed: piece, square, 1 put or 0 taken off
  void put(int t, int s) {b[s] = t; own[side(t)] |= 1ull << s; key ^= T.z[t][s]; if (kind(t) == P) pawns[side(t)]++; else has[side(t)] |= 1 << kind(t); ch[nc][0] = t; ch[nc][1] = s; ch[nc++][2] = 1;}
  void off(int s) {int t = b[s]; b[s] = 0; own[side(t)] &= ~(1ull << s); key ^= T.z[t][s]; if (kind(t) == P) pawns[side(t)]--; else has[side(t)] &= ~(1 << kind(t)); ch[nc][0] = t; ch[nc][1] = s; ch[nc++][2] = 0;}
  int crowned(int w) const {return ~has[w] & (1 << N | 1 << B | 1 << R | 1 << Q);}
  void crown(int w) {if (pawns[w] == 1 && !(has[w] & (1 << Q | 1 << K))) {u64 o = own[w]; while (o) {int s = low(o); if (kind(b[s]) == P) {off(s); put(K + 8 * w, s); return;}}}}
};
inline void clear(Board& p) {for (int s = 0; s < SQ; s++) p.b[s] = 0; p.turn = p.quiet = p.nc = 0; for (int w = 0; w < 2; w++) p.pawns[w] = p.has[w] = 0, p.own[w] = 0; p.key = 0;}
inline int code(char c) {const char* L = ".PNBRQK..pnbrqk"; for (int i = 0; L[i]; i++) if (L[i] == c && c != '.') return i; return 0;}
inline void read(Board& p, const char* s, int turn, int quiet = 0) {clear(p); for (int i = 0; i < SQ; i++) if (int t = code(s[i])) {p.nc = 0; p.put(t, i);} p.nc = 0; p.turn = turn; p.quiet = quiet; if (turn) p.key ^= T.zt;}
inline const char* START = "rnqbpppp....................PPPPRNQB";
// is square q hit by side w?
inline bool hit(const Board& p, int q, int w) {
  if (p.has[w] & 1 << N) {u64 h = T.hop[q] & p.own[w]; while (h) if (kind(p.b[low(h)]) == N) return true;}
  u64 h = T.pawn[1 - w][q] & p.own[w]; while (h) if (kind(p.b[low(h)]) == P) return true;
  h = T.step[q] & p.own[w]; if (p.has[w] & 1 << K) {u64 a = h; while (a) if (kind(p.b[low(a)]) == K) return true;}
  if (!(p.has[w] & (1 << B | 1 << R | 1 << Q))) return false;
  for (int d = 0; d < 8; d++) for (int k = 0; k < T.n[q][d]; k++) {int t = p.b[T.to[q][d][k]]; if (!t) continue; if (side(t) == w) {int u = kind(t); if (u == Q || u == (d < 4 ? R : B)) return true;} break;}
  return false;
}
inline int king(const Board& p, int w) {if (!(p.has[w] & 1 << K)) return -1; u64 o = p.own[w]; while (o) {int s = low(o); if (kind(p.b[s]) == K) return s;} return -1;}
inline bool checked(const Board& p, int w) {int k = king(p, w); return k >= 0 && hit(p, k, 1 - w);}
inline void play(const Board& p, Move m, Board& o) {
  o = p; o.nc = 0; int w = p.turn, t = p.b[m.from]; bool c = p.b[m.to]; if (c) o.off(m.to); o.off(m.from); o.put(m.promo ? m.promo + 8 * w : t, m.to);
  o.crown(0); o.crown(1); o.turn = 1 - w; o.key ^= T.zt; o.quiet = c || kind(t) == P ? 0 : p.quiet + 1;
}
struct List {Move m[160]; int v[160]; int n = 0;};
// every move a side may make (takes: only the taking and crowning ones)
inline void moves(const Board& p, List& L, bool takes = false) {
  L.n = 0; int w = p.turn, last = w ? 8 : 0, home = w ? 1 : 7, dir = w ? 4 : -4, back = p.crowned(w); u64 all = p.own[0] | p.own[1], foe = p.own[1 - w], me = p.own[w];
  // only a side with a king, or one a crowning may leave with one, has moves to throw away
  bool kinged = p.has[w] & 1 << K, near = !kinged && !(p.has[w] & 1 << Q) && p.pawns[w] == 2;
  auto add = [&](int f, int t, int pr) {
    if (kind(p.b[t]) == K) return; Move m{(u8)f, (u8)t, (u8)pr, 0}; if (kinged || (near && pr)) {Board o; play(p, m, o); if (checked(o, w)) return;} L.m[L.n++] = m;};
  u64 o = me; while (o) {int f = low(o), u = kind(p.b[f]);
    if (u == P) {
      auto step = [&](int t) {if (t / 4 == last) {for (int k = N; k <= Q; k++) if (back & 1 << k) add(f, t, k);} else add(f, t, 0);};
      int a = f + dir; if (a >= 0 && a < SQ && !p.b[a]) {if (!takes || a / 4 == last) step(a); if (f / 4 == home && !takes && !p.b[a + dir]) add(f, a + dir, 0);}
      u64 h = T.pawn[w][f] & foe; while (h) step(low(h)); continue;}
    if (u == N || u == K) {u64 h = (u == N ? T.hop[f] : T.step[f]) & ~me; if (takes) h &= foe | (u == K ? 0xfull << last * 4 : 0); while (h) {int t = low(h); add(f, t, u == K && t / 4 == last ? Q : 0);} continue;}
    for (int d = u == B ? 4 : 0; d < (u == R ? 4 : 8); d++) for (int k = 0; k < T.n[f][d]; k++) {int t = T.to[f][d][k], v = p.b[t]; if (v ? side(v) != w : !takes) add(f, t, 0); if (v) break;}}
  (void)all;
}
// the squares each side hits
inline void hits(const Board& p, u64 h[2]) {
  for (int w = 0; w < 2; w++) {u64 o = p.own[w], a = 0; while (o) {int s = low(o), u = kind(p.b[s]); if (u == P) a |= T.pawn[w][s]; else if (u == N) a |= T.hop[s]; else if (u == K) a |= T.step[s];
      else for (int d = u == B ? 4 : 0; d < (u == R ? 4 : 8); d++) for (int k = 0; k < T.n[s][d]; k++) {int q = T.to[s][d][k]; a |= 1ull << q; if (p.b[q]) break;}} h[w] = a;}
}
enum End {ON, WIN_W, WIN_B, DRAW};
// the endings that need no list of moves: a side with no life left, or two against one with the red queen
inline End quick(const Board& p) {
  constexpr int Q1 = 1 << Q, L = 1 << Q | 1 << K; bool l0 = p.pawns[0] || p.has[0] & L, l1 = p.pawns[1] || p.has[1] & L; if (!l0) return WIN_B; if (!l1) return WIN_W;
  if ((p.own[0] & (p.own[0] - 1)) == 0 && p.own[1] & (p.own[1] - 1) && p.has[1] & Q1) return WIN_B; if ((p.own[1] & (p.own[1] - 1)) == 0 && p.own[0] & (p.own[0] - 1) && p.has[0] & Q1) return WIN_W; return ON;
}
// ---------- the network: what stands where and what each side hits, seen from both sides; one of eight last layers, by
// how many pieces are left. Whole numbers only, so the phone and the trainer agree to the last digit ----------
struct Net {i16 w[IN][H], b[H], o[OUT][2 * H]; int32_t ob[OUT];};
struct Acc {alignas(32) i16 v[2][H]; u64 h[2]; bool ok;};
inline int rel(int w, int s) {return w ? (8 - s / 4) * 4 + s % 4 : s;}
inline int fPiece(int w, int t, int s) {return (kind(t) - 1 + 6 * (side(t) != w)) * 36 + rel(w, s);}
inline int fHit(int w, int by, int s) {return 432 + 36 * (by != w) + rel(w, s);}
inline void add(i16* __restrict a, const i16* __restrict w) {
#ifdef __wasm_simd128__
  for (int k = 0; k < H; k += 8) wasm_v128_store(a + k, wasm_i16x8_add(wasm_v128_load(a + k), wasm_v128_load(w + k)));
#else
  for (int k = 0; k < H; k++) a[k] += w[k];
#endif
}
inline void sub(i16* __restrict a, const i16* __restrict w) {
#ifdef __wasm_simd128__
  for (int k = 0; k < H; k += 8) wasm_v128_store(a + k, wasm_i16x8_sub(wasm_v128_load(a + k), wasm_v128_load(w + k)));
#else
  for (int k = 0; k < H; k++) a[k] -= w[k];
#endif
}
inline int32_t dot(const i16* __restrict a, const i16* __restrict w) {   // the sum of clamp(a, 0, 255) squared times w
#ifdef __wasm_simd128__
  v128_t s = wasm_i32x4_splat(0), z = wasm_i16x8_splat(0), t = wasm_i16x8_splat(QA);
  for (int k = 0; k < H; k += 8) {v128_t v = wasm_i16x8_min(wasm_i16x8_max(wasm_v128_load(a + k), z), t); s = wasm_i32x4_add(s, wasm_i32x4_dot_i16x8(wasm_i16x8_mul(v, wasm_v128_load(w + k)), v));}
  return wasm_i32x4_extract_lane(s, 0) + wasm_i32x4_extract_lane(s, 1) + wasm_i32x4_extract_lane(s, 2) + wasm_i32x4_extract_lane(s, 3);
#else
  int32_t s = 0; for (int k = 0; k < H; k++) {i16 v = a[k] < 0 ? 0 : a[k] > QA ? QA : a[k]; i16 m = v * w[k]; s += (int32_t)m * v;} return s;
#endif
}
inline void fresh(const Net& n, const Board& p, Acc& a) {
  for (int w = 0; w < 2; w++) for (int k = 0; k < H; k++) a.v[w][k] = n.b[k]; hits(p, a.h);
  for (int w = 0; w < 2; w++) {for (int s = 0; s < SQ; s++) if (p.b[s]) add(a.v[w], n.w[fPiece(w, p.b[s], s)]); for (int by = 0; by < 2; by++) {u64 h = a.h[by]; while (h) add(a.v[w], n.w[fHit(w, by, low(h))]);}} a.ok = true;
}
inline void next(const Net& n, const Acc& from, const Board& p, Acc& a) {
  a = from; hits(p, a.h);
  for (int w = 0; w < 2; w++) {i16* v = a.v[w];
    for (int i = 0; i < p.nc; i++) p.ch[i][2] ? add(v, n.w[fPiece(w, p.ch[i][0], p.ch[i][1])]) : sub(v, n.w[fPiece(w, p.ch[i][0], p.ch[i][1])]);
    for (int by = 0; by < 2; by++) {u64 on = a.h[by] & ~from.h[by], gone = from.h[by] & ~a.h[by]; while (on) add(v, n.w[fHit(w, by, low(on))]); while (gone) sub(v, n.w[fHit(w, by, low(gone))]);}} a.ok = true;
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
struct Slot {u64 key; Move m; i16 v; int8_t d; u8 k;};
struct Fish {
  const Net* net = nullptr; const Ends* ends = nullptr; Slot* tt = nullptr; uint32_t mask = 0; u64 salt = 0;
  u64 past[512]; int np = 0;                       // the game's positions since the last capture or pawn move
  Board st[PLY + 2]; Acc ac[PLY + 2]; u64 path[PLY + 2]; Move kill[PLY + 2][2], best; int hist[2][SQ][SQ]; int root = 0, reached = 0;
  long nodes = 0, limit = 0; bool out = false; int (*late)() = nullptr;
  void forget() {for (uint32_t i = 0; i <= mask; i++) tt[i] = Slot{}; for (auto& a : hist) for (auto& b : a) for (int& c : b) c = 0;}
  int plain(const Board& p) {int m = 0; for (int s = 0; s < SQ; s++) if (int t = p.b[s]) m += side(t) == p.turn ? WORTH[kind(t)] : -WORTH[kind(t)]; return m + int(T.mix(p.key ^ salt) % 21) - 10;}
  int judge(int y) {if (!net) return plain(st[y]); int k = y; while (!ac[k].ok) k--; while (k < y) {k++; next(*net, ac[k - 1], st[k], ac[k]);} return value(*net, st[y], ac[y]);}
  void down(int y, Move m) {play(st[y], m, st[y + 1]); ac[y + 1].ok = false;}
  static int over(End e, int w, int y) {return e == DRAW ? 0 : (e == WIN_W) == (w == 0) ? WON - y : y - WON;}
  bool known(const Board& p, int y, int& v) {int n; if (!ends || !ends->probe(p, n)) return false; v = n == 0 ? 0 : n > 0 ? WON - y - n : n == -1000 ? y - WON : y - WON - n; return true;}
  void order(const Board& p, List& L, Move first, int y) {
    for (int i = 0; i < L.n; i++) {Move m = L.m[i]; int c = kind(p.b[m.to]), s = hist[p.turn][m.from][m.to]; if (c || m.promo) s = 1000000 + (c ? WORTH[c] * 16 - WORTH[kind(p.b[m.from])] : 0) + (m.promo ? WORTH[m.promo] * 8 : 0); else if (m == kill[y][0]) s = 900000; else if (m == kill[y][1]) s = 800000; if (first.some() && m == first) s = 9000000; L.v[i] = s;}
  }
  static Move pick(List& L, int i) {int b = i; for (int k = i + 1; k < L.n; k++) if (L.v[k] > L.v[b]) b = k; Move m = L.m[b]; int v = L.v[b]; L.m[b] = L.m[i]; L.v[b] = L.v[i]; L.m[i] = m; L.v[i] = v; return m;}
  int calm(int y, int lo, int hi, int d) {
    nodes++; const Board& p = st[y]; if (End e = quick(p); e != ON) return over(e, p.turn, y); int v; if (known(p, y, v)) return v; if (y >= PLY) return judge(y);
    bool chk = checked(p, p.turn); int b = -WON, still = 0; if (!chk || d <= -8) {still = b = judge(y); if (b >= hi || d <= -8) return b; if (b > lo) lo = b;}
    List L; moves(p, L, !chk); if (chk && !L.n) return y - WON; order(p, L, {}, y);
    for (int i = 0; i < L.n; i++) {Move m = pick(L, i); if (!chk && !m.promo && still + WORTH[kind(p.b[m.to])] + 250 < lo && pop(p.own[1 - p.turn]) > 3) continue; down(y, m); int v = -calm(y + 1, -hi, -lo, d - 1); if (v > b) b = v; if (v > lo) lo = v; if (lo >= hi) break;}
    return b;
  }
  int go(int y, int d, int lo, int hi, bool nul = true) {
    const Board& p = st[y]; if (End e = quick(p); e != ON) return over(e, p.turn, y); int v;
    if (y) {for (int i = y - 2; i >= 0 && i >= y - p.quiet; i -= 2) if (path[i] == p.key) return 0; for (int i = np - 1; i >= 0; i--) if (past[i] == p.key) return 0; if (known(p, y, v)) return v;}
    if (p.quiet >= 100) return 0; bool chk = checked(p, p.turn); if (chk && y < 2 * root) d++; if (d <= 0) return calm(y, lo, hi, 0); if (y >= PLY) return judge(y);
    nodes++; if (limit ? nodes >= limit : (nodes & 2047) == 0 && late && late()) out = true; if (out) return 0;
    path[y] = p.key; u64 k = p.key ^ salt; Slot& t = tt[k & mask]; Move first{}; bool pv = hi - lo > 1;
    if (t.key == k) {first = t.m; int tv = t.v > SURE ? t.v - y : t.v < -SURE ? t.v + y : t.v; if (y && !pv && t.d >= d && (t.k == 0 || (t.k == 1 && tv >= hi) || (t.k == 2 && tv <= lo))) return tv;}
    int still = chk ? -WON : judge(y), men = pop(p.own[0] | p.own[1]);
    if (!pv && !chk && y && lo > -SURE && hi < SURE && men > 5) {
      if (d <= 5 && still - 90 * d >= hi) return still;
      if (nul && d >= 3 && still >= hi && men > 7) {Board& o = st[y + 1]; o = p; o.nc = 0; o.turn = 1 - p.turn; o.key ^= T.zt; o.quiet = p.quiet + 1; ac[y + 1].ok = false; int v = -go(y + 1, d - 3 - d / 4, -hi, 1 - hi, false); if (out) return 0; if (v >= hi) return v > SURE ? hi : v;}
    }
    List L; moves(p, L); if (!L.n) return chk ? y - WON : 0; order(p, L, first, y); int b = -WON - 1, lo0 = lo; Move bm = L.m[0], tried[64]; int nt = 0;
    for (int i = 0; i < L.n; i++) {
      Move m = pick(L, i); bool dull = !p.b[m.to] && !m.promo; if (!pv && !chk && dull && i && b > -SURE && men > 5 && d <= 3 && (i > 5 + 5 * d * d || still + 110 * d + 60 < lo)) continue;
      down(y, m); int v;
      if (!i) v = -go(y + 1, d - 1, -hi, -lo); else {
        int cut = 0; if (d >= 3 && i >= 3 && dull && !chk) {cut = 1 + (i >= 8) + (d >= 7 && i >= 16); if (pv && cut) cut--; if (hist[p.turn][m.from][m.to] > 4000 && cut) cut--;}
        v = -go(y + 1, d - 1 - cut, -lo - 1, -lo); if (v > lo && cut) v = -go(y + 1, d - 1, -lo - 1, -lo); if (v > lo && v < hi) v = -go(y + 1, d - 1, -hi, -lo);}
      if (out) return 0; if (!y && (v > lo || !i)) best = m; if (v > b) {b = v; bm = m;} if (v > lo) lo = v;
      if (lo >= hi) {if (dull) {if (!(m == kill[y][0])) kill[y][1] = kill[y][0], kill[y][0] = m; auto up = [&](Move q, int g) {int& h = hist[p.turn][q.from][q.to]; h += g - h * (g < 0 ? -g : g) / 16384;}; int g = 32 * d * d; if (g > 1600) g = 1600; up(m, g); for (int j = 0; j < nt; j++) up(tried[j], -g);} break;}
      if (dull && nt < 64) tried[nt++] = m;
    }
    t.key = k; t.m = bm; t.v = b > SURE ? b + y : b < -SURE ? b - y : b; t.d = d; t.k = b <= lo0 ? 2 : b >= hi ? 1 : 0; return b;
  }
  // the best move and what it thinks of it, a move deeper at a time until its depth, its count of positions or its time
  int think(const Board& p, int depth, long most, Move* m) {
    st[0] = p; if (net) fresh(*net, p, ac[0]); nodes = 0; limit = most; out = false; best = {}; for (auto& k : kill) k[0] = k[1] = {}; int v = 0; reached = 0; Move keep{};
    List L; moves(p, L); if (!L.n) return 0; keep = L.m[0];
    for (int d = 1; d <= depth && d < PLY - 20; d++) {
      root = d; int a = d >= 5 && v > -SURE && v < SURE ? 40 : 2 * WON, lo = v - a, hi = v + a, r;
      for (;;) {r = go(0, d, lo < -WON - 2 ? -WON - 2 : lo, hi > WON + 2 ? WON + 2 : hi); if (out) break; if (r <= lo) lo -= a *= 4; else if (r >= hi) hi += a *= 4; else break;}
      if (out) {if (best.some() && d > 1) keep = best; break;} v = r; keep = best; reached = d; if (L.n == 1 && d >= 4) break; if (v > SURE && WON - v <= d) break; if (v < -SURE && WON + v <= d) break;
    }
    *m = keep; return v;
  }
  // its easier levels: every move looked at `depth` moves ahead, and how good each seems blurred by up to about `blur`
  // hundredths of a pawn, so it goes wrong where a person might, by a little often and by a lot seldom. The score is the true one
  int human(const Board& p, int depth, int blur, u64 dice, Move* m) {
    st[0] = p; if (net) fresh(*net, p, ac[0]); nodes = 0; limit = 0; out = false; for (auto& k : kill) k[0] = k[1] = {}; root = depth; reached = depth; path[0] = p.key;
    List L; moves(p, L); int b = -99999, v = 0; for (int i = 0; i < L.n; i++) {
      down(0, L.m[i]); int x = -go(1, depth - 1, -WON - 2, WON + 2), n = 0; for (int k = 0; k < 3; k++) {dice = T.mix(dice + i); n += (int)(dice % 2001) - 1000;}   // near a bell
      int y = x + n * blur / 1700; if (x > SURE && WON - x <= 1) y = 90000; if (y > b) {b = y; v = x; *m = L.m[i];}}
    return v;
  }
  // a move of the game itself: what stood before it can be come back to only while nothing is taken and no pawn moves
  void stood(const Board& before, const Board& after) {if (!after.quiet) np = 0; else if (np < 512) past[np++] = before.key;}
};
}
