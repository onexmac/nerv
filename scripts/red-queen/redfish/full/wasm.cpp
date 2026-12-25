// Red Fish for the phone: fish.hpp and the three-piece endings, no library. build.mjs compiles it to
// public/kit/red-queen/fish/full.wasm; fish-worker.js runs it.
#include "ends.hpp"
extern "C" {
__attribute__((import_module("env"), import_name("now"))) double now();
// the compiler may call these; there is no library to bring them
__attribute__((no_builtin("memcpy"))) void* memcpy(void* d, const void* s, unsigned long n) {auto a = (char*)d; auto b = (const char*)s; for (; n >= 16; n -= 16, a += 16, b += 16) wasm_v128_store(a, wasm_v128_load(b)); while (n--) *a++ = *b++; return d;}
__attribute__((no_builtin("memset"))) void* memset(void* d, int c, unsigned long n) {auto a = (char*)d; while (n--) *a++ = c; return d;}
int __cxa_atexit(void*, void*, void*) {return 0;}
void __cxa_pure_virtual() {__builtin_trap();}
}
using namespace fish;
static Net net; static Solved<3> ends; static signed char table[800000]; static u8 due[2 * SQ * SQ * SQ]; static Slot tt[1 << 20]; static Fish F; static Board board; static char text[64]; static Move said; static double until;
static int late() {return now() > until;}
#define OUT __attribute__((visibility("default"), used)) extern "C"
OUT char* words() {return text;}
OUT void* netAt() {return &net;}
OUT int netSize() {return sizeof net;}
OUT void ready() {F.net = &net; F.tt = tt; F.mask = (1 << 20) - 1; F.late = late; F.forget();}
// the endings a set at a time, so the worker can answer in between; how many are left
OUT int solve(int k) {if (k < ends.sets) {ends.v = table; ends.unit(k, due); if (k + 1 == ends.sets) F.ends = &ends;} return ends.sets - k - 1;}
OUT void fresh_() {F.forget(); F.np = 0;}
// the game so far: each position that can still come back, then the one to move from
OUT void past(int turn) {Board p; read(p, text, turn); if (F.np < 512) F.past[F.np++] = p.key;}
OUT void unpast() {F.np = 0;}
OUT void set(int turn, int quiet) {read(board, text, turn, quiet);}
OUT int think(int depth, double ms, int most) {until = now() + ms; return F.think(board, depth, most, &said);}
OUT int human(int depth, int blur, unsigned dice) {return F.human(board, depth, blur, dice, &said);}
OUT int move() {return said.from | said.to << 8 | said.promo << 16;}
OUT int depth() {return F.reached;}
OUT int looked() {return F.nodes;}
