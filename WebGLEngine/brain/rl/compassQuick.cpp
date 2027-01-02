// WebGLEngine/brain/rl/compassQuick.cpp -- UNNUMBERED (the version is chosen at ship time)
//
// THE COMPASS FLY'S TWO LONG LOOPS (brain/rl/compassFly.mjs _see and _learn): 282 ring neurons onto 46 compass neurons. In the same order as the JavaScript, in double precision and never fused
// (-ffp-contract=off), so to the same bit: the JavaScript adds compass neuron by compass neuron and this adds to all of them at once, ring neuron by ring neuron, which is the same order in every sum.
// The connections lie ring neuron by ring neuron, ROW compass neurons to a row, the last two of which are empty. The cosines and exponentials stay JavaScript's. brain/rl/quickLives.mjs carries it built.
#define NR 282
#define ROW 48
typedef double d2 __attribute__((vector_size(16), aligned(8)));
static double now[NR * ROW], first[NR * ROW], seen[NR], sums[ROW], bump[ROW];
extern "C" {
double* nowAt() { return now; } double* firstAt() { return first; } double* seenAt() { return seen; } double* sumsAt() { return sums; } double* bumpAt() { return bump; }
void fresh() { for (int i = 0; i < NR * ROW; i++) now[i] = first[i]; }
void see() {
    d2 s[ROW / 2] = {};
    for (int j = 0; j < NR; j++) { const double x = seen[j]; const d2* w = (const d2*)(now + j * ROW); for (int k = 0; k < ROW / 2; k++) s[k] -= w[k] * x; }
    for (int k = 0; k < ROW / 2; k++) ((d2*)sums)[k] = s[k];
}
void learn(double a, double b) {
    const d2 zero = {}, *B = (const d2*)bump;
    for (int j = 0; j < NR; j++) {
        const double oj = seen[j]; d2* w = (d2*)(now + j * ROW); const d2* w0 = (const d2*)(first + j * ROW);
        for (int k = 0; k < ROW / 2; k++) { const d2 x = w[k], y = x - a * x * oj * B[k] + b * (w0[k] - x); w[k] = (d2)(~(y < zero) & (__typeof__(y < zero))y); }   // below 0: 0
    }
}
}
