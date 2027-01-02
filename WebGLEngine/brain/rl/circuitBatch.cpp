// WebGLEngine/brain/rl/circuitBatch.cpp -- UNNUMBERED (the version is chosen at ship time)
//
// EIGHT LIVES OF ONE CIRCUIT AT ONCE: brain/rl/maskedCircuitPolicy.mjs's activity(), for eight observations and one set of weights, to the same bit. One source, built two ways:
//   WebAssembly, carried as text in brain/rl/circuitBatch.mjs (which says how to build it), and
//   a Node addon for the machine it is built on (tools/native/circuitNative.mjs; -DCIRCUIT_NODE), for long trainings.
// The JavaScript adds in double precision and keeps each running sum in a Float32Array, so here too: every sum is widened, added to and rounded back, in the order of the lists, and never fused
// (-ffp-contract=off). The lists come sorted by the unit they add to, which keeps each unit's own order.
// `base` is one block the JavaScript lays out. It begins with ten whole numbers: the units, then where in the block (in bytes) each of these begins:
//   inAt, inObs, wIn (unit u's inputs are [inAt[u], inAt[u + 1])), bias, eAt, eFrom, wRec (its connections, the same way), obs (rows of eight doubles), and room for two sets of activity (rows of eight floats, one after
//   the other). eight() answers which of the two holds the result, 0 or 1.
#define LIVES 8
typedef float f8 __attribute__((vector_size(32), aligned(4)));
typedef double d8 __attribute__((vector_size(64), aligned(8)));
static inline d8 wide(f8 x) { return __builtin_convertvector(x, d8); }
static inline f8 narrow(d8 x) { return __builtin_convertvector(x, f8); }
static inline f8 rect(f8 x) { const f8 zero = {}; return (f8)((x > zero) & (__typeof__(x > zero))x); }   // not above 0, and not a number: 0

static int eight(unsigned char* base, int steps) {
    const int* L = (const int*)base; const int U = L[0];
    const int *inAt = (const int*)(base + L[1]), *inObs = (const int*)(base + L[2]), *eAt = (const int*)(base + L[5]), *eFrom = (const int*)(base + L[6]);
    const double *wIn = (const double*)(base + L[3]), *wRec = (const double*)(base + L[7]); const float* bias = (const float*)(base + L[4]); const d8* x = (const d8*)(base + L[8]);
    f8 *first = (f8*)(base + L[9]), *a = first, *b = first + U;
    for (int u = 0; u < U; u++) { const float s0 = bias[u]; f8 s = {s0, s0, s0, s0, s0, s0, s0, s0}; for (int k = inAt[u]; k < inAt[u + 1]; k++) s = narrow(wide(s) + wIn[k] * x[inObs[k]]); a[u] = rect(s); }
    if (eAt[U]) for (int n = 0; n < steps; n++) {
        for (int u = 0; u < U; u++) { f8 s = a[u]; for (int k = eAt[u]; k < eAt[u + 1]; k++) s = narrow(wide(s) + wRec[k] * wide(a[eFrom[k]])); b[u] = rect(s); }
        f8* t = a; a = b; b = t;
    }
    return a == first ? 0 : 1;
}

#ifdef CIRCUIT_NODE
#include <node_api.h>
// run(block: ArrayBuffer, steps) -> 0 or 1; the JavaScript lays the block out and has checked every list
static napi_value run(napi_env env, napi_callback_info info) {
    size_t n = 2, bytes = 0; napi_value v[2], out; void* base = 0; int32_t steps = 0;
    if (napi_get_cb_info(env, info, &n, v, 0, 0) != napi_ok || n < 2 || napi_get_arraybuffer_info(env, v[0], &base, &bytes) != napi_ok || napi_get_value_int32(env, v[1], &steps) != napi_ok || bytes < 40) {
        napi_throw_type_error(env, 0, "circuitBatch.run: (block, steps)"); return 0;
    }
    napi_create_int32(env, eight((unsigned char*)base, steps), &out); return out;
}
NAPI_MODULE_INIT() { napi_value f; napi_create_function(env, "run", NAPI_AUTO_LENGTH, run, 0, &f); napi_set_named_property(env, exports, "run", f); return exports; }
#else
extern "C" unsigned char __heap_base;
extern "C" int blockAt() { return (int)(((unsigned long)&__heap_base + 63) & ~63ul); }
extern "C" int run(int base, int steps) { return eight((unsigned char*)(unsigned long)base, steps); }
#endif
