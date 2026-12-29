// The endings, solved: every position of the full board with up to N pieces on it, worked back from the mates and the
// lost queens, as the puzzles' answers were. One byte a position, always from the side to move, its board turned so it
// moves up: 0 drawn, n won in n moves of either side, -(n + 1) lost in n. Endings longer than 100 moves are draws here, as they
// are on the board (fifty moves each). No library: the phone solves the three-piece ones itself (wasm.cpp).
#pragma once
#include "fish.hpp"
namespace fish {
template <int N> struct Solved : Ends {
  static constexpr int LONG = 100; static constexpr long pw(int n) {long r = 1; while (n--) r *= SQ; return r;}
  struct Set {u8 a, b, n;}; Set set[256]; int sets = 0; int16_t at[128][128]; long base[257]; signed char* v = nullptr;
  // a side: a bit each for N B R Q K, and its pawns. It has a life: a red queen, a king alone of pawns, or two pawns and more
  static int men(int c) {return pop(c & 31) + (c >> 5);}
  static bool fine(int c) {bool q = c & 8, k = c & 16; int p = c >> 5; return k ? !q && !p : q || p >= 2;}
  static int codeOf(const Board& p, int w) {return (p.has[w] >> 2 & 31) | p.pawns[w] << 5;}
  static bool ends1(int a, int b) {return (men(a) == 1 && men(b) > 1 && b & 8) || (men(b) == 1 && men(a) > 1 && a & 8);}
  static int lives(int c) {return (c >> 5) + (c >> 4 & 1);}
  // the sets in the order they lean on one another: fewer pieces first, then fewer pawns and kings still to be crowned
  Solved() {
    for (auto& r : at) for (auto& x : r) x = -1; long z = 0;
    for (int n = 2; n <= N; n++) for (int l = 0; l <= N; l++) for (int a = 0; a < 128; a++) for (int b = 0; b < 128; b++) if (fine(a) && fine(b) && men(a) + men(b) == n && lives(a) + lives(b) == l && !ends1(a, b)) {at[a][b] = sets; base[sets] = z; set[sets++] = {(u8)a, (u8)b, (u8)n}; z += pw(n);} base[sets] = z;
  }
  long size() const {return base[sets];}
  static constexpr int KIND[5] = {K, Q, R, B, fish::N};
  long index(const Board& p) const {
    int w = p.turn, s = at[codeOf(p, w)][codeOf(p, 1 - w)]; if (s < 0) return -1; long i = 0;
    for (int turn = 0; turn < 2; turn++) {int o = turn ? 1 - w : w; int by[8], pw[8], np = 0; u64 m = p.own[o]; while (m) {int q = low(m), u = kind(p.b[q]), r = rel(w, q); if (u == P) {int k = np++; while (k && pw[k - 1] > r) pw[k] = pw[k - 1], k--; pw[k] = r;} else by[u] = r;}
      for (int u : KIND) if (p.has[o] & 1 << u) i = i * SQ + by[u]; for (int k = 0; k < np; k++) i = i * SQ + pw[k];}
    return base[s] + i;
  }
  // a set's i-th position as a board, the side to move going up; false when it can't stand
  bool board(int s, long i, Board& p) const {
    int q[N]; for (int k = set[s].n - 1; k >= 0; k--) q[k] = i % SQ, i /= SQ; clear(p); int at = 0;
    for (int w = 0; w < 2; w++) {int c = w ? set[s].b : set[s].a, last = -1; for (int u : KIND) if (c >> (u - 2) & 1) {int x = q[at++]; if (p.b[x] || (u == K && x / 4 == (w ? 8 : 0))) return false; p.nc = 0; p.put(u + 8 * w, x);}
      for (int k = 0; k < c >> 5; k++) {int x = q[at++]; if (p.b[x] || x <= last || x / 4 == 0 || x / 4 == 8) return false; last = x; p.nc = 0; p.put(P + 8 * w, x);}}
    p.nc = 0; return true;
  }
  int look(const Board& p, bool& known) const {End e = quick(p); known = true; if (e != ON) return (e == WIN_W) == (p.turn == 0) ? 1 : -1; long i = index(p); known = i >= 0; return known ? v[i] : 0;}
  bool probe(const Board& p, int& n) const override {if (!v || pop(p.own[0] | p.own[1]) > N) return false; long i = index(p); if (i < 0) return false; int x = v[i]; n = x >= 0 ? x : x == -1 ? -1000 : x + 1; return true;}
  // how a position stands by the ones it leads to: a win in the fewest, a loss in the most; unk when one of them isn't known
  int weigh(const Board& p, bool& unk) const {
    unk = false; if (checked(p, 1 - p.turn)) return 0; List L; moves(p, L); if (!L.n) return checked(p, p.turn) ? -1 : 0; int win = 999, lose = 0; bool all = true; Board o;
    for (int i = 0; i < L.n; i++) {play(p, L.m[i], o); bool k; int x = look(o, k); if (x < 0) {if (-x < win) win = -x;} else if (x > 0) {if (x > lose) lose = x;} else all = false;}
    // a game that is over the moment it is played counts as won in one
    if (win < 999) return win > LONG ? 0 : win; if (all) return lose + 2 > LONG ? 0 : -(lose + 2); unk = true; return 0;
  }
  // what the side that has just moved could have moved from
  template <class F> void back(const Board& p, F f) const {
    int w = 1 - p.turn; u64 o = p.own[w], all = p.own[0] | p.own[1]; Board q = p; q.turn = w;
    while (o) {int t = low(o), u = kind(p.b[t]); auto from = [&](int s) {q.b[s] = p.b[t]; q.b[t] = 0; q.own[w] = (p.own[w] & ~(1ull << t)) | 1ull << s; f(q); q.b[s] = 0; q.b[t] = p.b[t]; q.own[w] = p.own[w];};
      if (u == P) {int d = w ? -4 : 4, a = t + d; if (a >= 0 && a < SQ && !p.b[a] && a / 4 != (w ? 0 : 8)) {from(a); if (t / 4 == (w ? 3 : 5) && !p.b[a + d]) from(a + d);} continue;}
      if (u == fish::N || u == K) {u64 h = (u == fish::N ? T.hop[t] : T.step[t]) & ~all; while (h) {int s = low(h); if (u == K && s / 4 == (w ? 8 : 0)) continue; from(s);} continue;}
      for (int d = u == B ? 4 : 0; d < (u == R ? 4 : 8); d++) for (int k = 0; k < T.n[t][d]; k++) {int s = T.to[t][d][k]; if (p.b[s]) break; from(s);}}
  }
  // one set and the same set with the other side to move, solved together. due: when each position is to be weighed again
  void unit(int s, u8* due) {
    int s2 = at[set[s].b][set[s].a]; long n = pw(set[s].n); if (s2 < s) return; int two = s2 == s ? 1 : 2, id[2] = {s, s2}; int top = 1; for (long i = 0; i < n * two; i++) due[i] = 0;
    for (int t = 0; t < two; t++) for (long i = 0; i < n; i++) {Board p; v[base[id[t]] + i] = 0; if (board(id[t], i, p)) due[t * n + i] = 1;}
    for (int turn = 1; turn <= top && turn <= LONG + 1; turn++) for (int t = 0; t < two; t++) for (long i = 0; i < n; i++) {
      if (due[t * n + i] != turn) continue; due[t * n + i] = 0; Board p; board(id[t], i, p); if (v[base[id[t]] + i]) continue; bool unk; int x = weigh(p, unk); if (!x) continue;
      int d = x > 0 ? x : -x; if (d > turn) {due[t * n + i] = d; if (d > top) top = d; continue;}
      v[base[id[t]] + i] = x; if (top < turn + 1) top = turn + 1;
      back(p, [&](const Board& q) {long j = index(q); int c = j >= base[id[0]] && j < base[id[0]] + n ? 0 : 1; long k = c * n + j - base[id[c]]; if (!v[j] && (!due[k] || due[k] > turn + 1)) due[k] = turn + 1;});}
  }
};
}
