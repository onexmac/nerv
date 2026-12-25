// Red Queen's rules a second time, in C++ and written apart from engine.js, so that one can catch the other out
// (Marcos, 23 Dec: "I'm almost sure some of the later puzzles may be unsolvable by a really good red fish"). The puzzles'
// board only: four files, five ranks, the bottom one a ledge with pockets; the pawn walks up the board.
#pragma once
#include <algorithm>
#include <array>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>
enum : uint8_t {E, STONE, LEDGE, PAWN, RED, WQ, WR, WB, WN, BQ, BR, BB, BN, BK};
using Board = std::array<uint8_t, 20>;
constexpr int PTS[14] = {0, 0, 0, 1, 1, 9, 5, 3, 3, 9, 5, 3, 3, 0};
inline bool white(int t) {return t >= PAWN && t <= WN;}
inline bool black(int t) {return t >= BQ;}
struct Puzzle {int id = 0, goal = -1, set = 0; bool king = false; Board start{}; std::vector<std::array<int, 2>> rise; int last = 0, full = 0, all = 0;};   // full: white's points at the start; all: both sides', the most a win can cost
struct Move {uint8_t from, to;};
struct Rays {   // 0-3 straight, 4-7 slanted: the squares from each one out, nearest first
  int len[20][8]{}, at[20][8][4]{}, nl[20]{}, nat[20][8]{};
  Rays() {
    const int d[8][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}, {1, 1}, {1, -1}, {-1, 1}, {-1, -1}};
    for (int s = 0; s < 20; s++) {
      for (int k = 0; k < 8; k++) for (int x = s % 4 + d[k][0], y = s / 4 + d[k][1]; x >= 0 && x < 4 && y >= 0 && y < 5; x += d[k][0], y += d[k][1]) at[s][k][len[s][k]++] = y * 4 + x;
      for (int t = 0; t < 20; t++) {int a = abs(s % 4 - t % 4), b = abs(s / 4 - t / 4); if (a * b == 2) nat[s][nl[s]++] = t;}
    }
  }
};
inline const Rays R;
inline bool heroAlive(const Board& b) {for (auto t : b) if (t == PAWN || t == RED) return true; return false;}
template <class F> inline void reach(const Board& b, int s, int kind, F f) {   // kind: 0 queen, 1 rook, 2 bishop, 3 knight, 4 king; f(square), a blocked one last
  if (kind == 3) {for (int i = 0; i < R.nl[s]; i++) f(R.nat[s][i]); return;}
  for (int k = kind == 2 ? 4 : 0; k < (kind == 1 ? 4 : 8); k++) for (int i = 0; i < R.len[s][k]; i++) {int q = R.at[s][k][i]; f(q); if (b[q] != E || kind == 4) break;}
}
inline int kindOf(int t) {switch (t) {case RED: case WQ: case BQ: return 0; case WR: case BR: return 1; case WB: case BB: return 2; case WN: case BN: return 3; case BK: return 4;} return -1;}
inline void whiteMoves(const Board& b, std::vector<Move>& out) {
  out.clear();
  for (int s = 0; s < 20; s++) {
    if (!white(b[s])) continue;
    if (b[s] == PAWN) {
      if (s >= 4 && b[s - 4] == E) {out.push_back({(uint8_t)s, (uint8_t)(s - 4)}); if (s >= 16 && b[s - 8] == E) out.push_back({(uint8_t)s, (uint8_t)(s - 8)});}
      if (s >= 4) for (int dx : {-1, 1}) {int x = s % 4 + dx; if (x < 0 || x > 3) continue; int q = s - 4 + dx; if (black(b[q]) && b[q] != BK) out.push_back({(uint8_t)s, (uint8_t)q});}
    } else reach(b, s, kindOf(b[s]), [&](int q) {if (b[q] == E || (black(b[q]) && b[q] != BK)) out.push_back({(uint8_t)s, (uint8_t)q});});
  }
}
inline Board play(Board b, Move m) {uint8_t t = b[m.from]; b[m.from] = E; b[m.to] = t == PAWN && m.to < 4 ? RED : t; return b;}
inline bool checked(const Board& b) {   // black's king attacked
  int k = -1; for (int i = 0; i < 20; i++) if (b[i] == BK) k = i; if (k < 0) return false;
  for (int s = 0; s < 20; s++) {
    if (!white(b[s])) continue; bool hit = false;
    if (b[s] == PAWN) hit = s >= 4 && k / 4 == s / 4 - 1 && abs(k % 4 - s % 4) == 1; else reach(b, s, kindOf(b[s]), [&](int q) {if (q == k) hit = true;});
    if (hit) return true;
  }
  return false;
}
inline bool guarded(const Board& b, int g) {for (int s = 0; s < 20; s++) if (black(b[s])) {bool hit = false; reach(b, s, kindOf(b[s]), [&](int q) {if (q == g) hit = true;}); if (hit) return true;} return false;}   // a black piece could take there
inline void blackAnswers(const Board& b, bool king, std::vector<Board>& out) {
  out.clear(); if (!king) out.push_back(b);   // it may stand still, but not in a king hunt
  for (int s = 0; s < 20; s++) if (black(b[s])) reach(b, s, kindOf(b[s]), [&](int q) {
    if (b[q] != E && !white(b[q])) return; Board n = b; n[q] = b[s]; n[s] = E; if (king && checked(n)) return; out.push_back(n);});
}
inline bool raiseBlocks(Board& b, const Puzzle& p, int n) {bool any = false; for (auto& r : p.rise) if (r[1] == n) {b[r[0]] = STONE; any = true;} return any;}
inline int shortfall(const Board& b, const Puzzle& p) {int v = p.full; for (auto t : b) v += white(t) ? -PTS[t] : black(t) ? PTS[t] : 0; return v;}   // white's lost and black's left, in points
inline bool won(const Board& b, const Puzzle& p, std::vector<Board>& tmp) {if (!p.king) return b[p.goal] == RED && !guarded(b, p.goal); if (!checked(b)) return false; blackAnswers(b, true, tmp); return tmp.empty();}
inline std::vector<Puzzle> load(const char* f) {   // id set goal king board rises...
  std::ifstream in(f); std::string l; std::vector<Puzzle> v; const std::string L = ".#_*@QRBNqrbnk";
  while (std::getline(in, l)) {std::istringstream s(l); Puzzle p; std::string b; s >> p.id >> p.set >> p.goal >> p.king >> b; for (int i = 0; i < 20; i++) {p.start[i] = L.find(b[i]); if (white(p.start[i])) p.full += PTS[p.start[i]]; if (white(p.start[i]) || black(p.start[i])) p.all += PTS[p.start[i]];}
    int a, n; while (s >> a >> n) {p.rise.push_back({a, n}); p.last = std::max(p.last, n);} v.push_back(p);}
  return v;
}
struct Key {uint64_t a, b; bool operator==(const Key& o) const {return a == o.a && b == o.b;}};
inline Key keyOf(const Board& b, int lvl) {uint64_t x = 0, y = lvl + 1; for (int i = 0; i < 10; i++) {x = x << 4 | b[i]; y = y << 4 | b[i + 10];} return {x, y};}
struct Table {   // position → number
  std::vector<Key> k; std::vector<int> v; size_t n = 0, mask; Table(size_t c = 1 << 12) : k(c, {0, 0}), v(c, -1), mask(c - 1) {}
  static size_t h(Key q) {uint64_t x = q.a * 0x9E3779B97F4A7C15ull ^ (q.b + 0x517cc1b727220a95ull) * 0xBF58476D1CE4E5B9ull; return x ^ x >> 31;}
  int find(Key q) const {for (size_t i = h(q) & mask;; i = (i + 1) & mask) {if (v[i] < 0) return -1; if (k[i] == q) return v[i];}}
  void add(Key q, int x) {if (n * 2 >= v.size()) {Table t(v.size() * 2); for (size_t i = 0; i < v.size(); i++) if (v[i] >= 0) t.add(k[i], v[i]); *this = std::move(t);} size_t i = h(q) & mask; while (v[i] >= 0) i = (i + 1) & mask; k[i] = q; v[i] = x; n++;}
};
constexpr int NEVER = 1000000000;
// the whole game: for every position with white to move, the least it can be held to, short * 1000 + moves, and its quickest win
struct Solved {
  std::vector<Board> pos; std::vector<int> cost, fast; Table t; int last = 0;
  int id(const Board& b, int c) const {return t.find(keyOf(b, std::min(c, last)));}
};
inline Solved solve(const Puzzle& p, size_t most = SIZE_MAX) {   // most: give up on a board with more positions than this, and say so with no costs
  Solved S; S.last = p.last; std::vector<int> cnt{0}, moveAt{0}, owner, win, kid; std::vector<uint8_t> dead; std::vector<Move> ms; std::vector<Board> as, tmp;
  S.pos.push_back(p.start); S.t.add(keyOf(p.start, 0), 0);
  for (size_t i = 0; i < S.pos.size(); i++) {
    if (S.pos.size() > most) return S; Board b = S.pos[i]; int c = cnt[i]; whiteMoves(b, ms);
    for (Move m : ms) {
      Board a = play(b, m); owner.push_back(i); win.push_back(0); dead.push_back(0);
      if (won(a, p, tmp)) win.back() = shortfall(a, p) * 1000 + 1;
      else {raiseBlocks(a, p, c + 1); blackAnswers(a, p.king, as);
        if (!heroAlive(a) || as.empty()) dead.back() = 1;
        for (auto& r : as) if (!heroAlive(r)) dead.back() = 1;
        if (!dead.back()) for (auto& r : as) {Key k = keyOf(r, std::min(c + 1, p.last)); int j = S.t.find(k); if (j < 0) {j = S.pos.size(); S.t.add(k, j); S.pos.push_back(r); cnt.push_back(c + 1);} kid.push_back(j);}}
      moveAt.push_back(kid.size());
    }
  }
  int N = S.pos.size(), M = owner.size(); std::vector<int> ra(N + 1, 0), rev(kid.size()); for (int k : kid) ra[k + 1]++; for (int i = 0; i < N; i++) ra[i + 1] += ra[i];
  {auto w = ra; for (int m = 0; m < M; m++) for (int q = moveAt[m]; q < moveAt[m + 1]; q++) rev[w[kid[q]]++] = m;}
  for (int pass = 0; pass < 2; pass++) {
    std::vector<int> val(N, NEVER), left(M); std::vector<std::vector<int>> q; auto put = [&](int v, int i) {if ((int)q.size() <= v) q.resize(v + 1); q[v].push_back(i);};
    for (int m = 0; m < M; m++) {left[m] = moveAt[m + 1] - moveAt[m]; if (win[m]) put(pass ? 1 : win[m], owner[m]);}
    for (size_t v = 0; v < q.size(); v++) for (size_t z = 0; z < q[v].size(); z++) {int i = q[v][z]; if (val[i] < NEVER) continue; val[i] = v; for (int r = ra[i]; r < ra[i + 1]; r++) if (--left[rev[r]] == 0 && val[owner[rev[r]]] == NEVER) put(v + 1, owner[rev[r]]);}
    (pass ? S.fast : S.cost) = val;
  }
  return S;
}
