// WebGLEngine/physics/learned/nedoF32.mjs -- H120
// ---------------------------------------------------------------------------------------------------------------
// H98'S WGSL FORWARD PASS, EMULATED IN JAVASCRIPT WITH EVERY OPERATION ROUNDED TO FLOAT32.
//
// The port (nedoNet.mjs forward) is float64 throughout. The GPU path (nedoWgsl.mjs) is float32 throughout, and H113
// found the lab's GPU fold drifting up to 4.3 cm from the CPU fold at 5 iterations; H118 showed that rounding only
// the network's OUTPUTS to float32 drifts a quarter of that. This module is the next step: the kernel's own
// arithmetic, line for line, with Math.fround after every add, multiply, divide and function call, in the kernel's
// order --
//   * the inputs packed to float32 exactly as packInput does (the gradient, the history, the log scale);
//   * the RMS as WG = 256 strided partial sums (peak, free count, then sum of squares), then the kernel's tree;
//   * every dot product summed in order then the bias added; LayerNorm's mean, variance and scale as written;
//   * the neighbour mean in the CSR order packTopology writes (the graph's own list order);
//   * the pooled mean summed over vertices in order; the kernel's own tanh (from exp) and erf series.
// exp and sqrt are the float64 functions on float32 inputs, rounded once: correctly rounded, which a GPU's exp need
// not be. No fused multiply-add is assumed (a compiler that fuses would differ in the last bit of those sums).
//
// Contract: forwardF32(W, input, pinned, graph) returns what nedoNet's forward and makeNedoGpu's forward return --
// { update (Float64Array of float32 values), logScale (3), rawGradient (the float64 gradient, pinned zeroed, as the
// GPU path hands the solver), direction }. W is loadWeights' float64 copy of the float32 weights (exact).
// ---------------------------------------------------------------------------------------------------------------

import { NEDO_WIDTH } from "./nedoNet.mjs";

const f = Math.fround;
export const WG = 256;
const C = NEDO_WIDTH;
const TINY = f(1.1754944e-38), EPS = f(1e-5), SERIES_STOP = f(1e-8), TWO_OVER_SQRT_PI = f(1.1283791670955126), INV_SQRT2 = f(0.70710678118654752);
const MIN_LOG_SCALE = f(-20);

// exp on a float32 argument, rounded: the correctly rounded one (the default), or SwiftShader's (expSwiftShader below).
let EXP = (x) => f(Math.exp(x));
export const expCorrect = (x) => f(Math.exp(x));
// SwiftShader's exp, reproduced bit for bit on 65,536 inputs in [-30, 30] against this box's adapter (H122): exp2 of
// 1.44269504 x by a degree-5 polynomial on the fraction, the integer part shifted into the exponent, no fused multiply-add.
const F1 = new Float32Array(1), I1 = new Int32Array(F1.buffer);
const bitsF = (b) => { I1[0] = b; return F1[0]; };
const roundEven = (x) => { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r; };
const SS = [0x3AF61905, 0x3C134806, 0x3D64AA23, 0x3E75EAD4, 0x3F31727B].map(bitsF), SS_HI = bitsF(0x43010000), SS_LO = bitsF(0xC2FDFFFF), LOG2E = f(1.44269504);
export function exp2SwiftShader(x) {
    const x0 = Math.max(Math.min(x, SS_HI), SS_LO);
    const i = roundEven(f(x0 - 0.5));
    I1[0] = (i + 127) << 23; const ii = F1[0];
    const fr = f(x0 - i);
    let ff = SS[0];
    for (let k = 1; k < 5; k++) ff = f(f(ff * fr) + SS[k]);
    ff = f(f(ff * fr) + 1);
    return f(ii * ff);
}
export const expSwiftShader = (x) => exp2SwiftShader(f(LOG2E * x));

// The kernel's helpers, each operation rounded.
export function tanhF(x) {
    const e = f(EXP(f(-2 * Math.abs(x))));
    const t = f(f(1 - e) / f(1 + e));
    return x < 0 ? -t : t;
}
export const siluF = (v) => f(v / f(1 + f(EXP(-v))));
export function erfF(x) {
    const a = Math.abs(x);
    if (a >= 3.9) return x < 0 ? -1 : 1;
    const x2 = f(f(2 * a) * a);
    let term = a, sum = a;
    for (let k = 1; k < 60; k++) { term = f(term * f(x2 / f(2 * k + 1))); sum = f(sum + term); if (term < f(sum * SERIES_STOP)) break; }
    const y = Math.min(f(f(TWO_OVER_SQRT_PI * f(EXP(f(-a * a)))) * sum), 1);
    return x < 0 ? -y : y;
}
export const geluF = (v) => f(f(0.5 * v) * f(1 + erfF(f(v * INV_SQRT2))));
// The kernel's divisions by a constant (softClip's 10, LayerNorm's 96): correctly rounded, or -- as SwiftShader's
// compiler emits them -- a multiply by the float32 reciprocal (H122's probe: x / 10.0 matched x * f(0.1) on all inputs).
let DIV10 = (v) => f(v / 10), DIVC = (v) => f(v / C);
export const softClipF = (v) => f(10 * tanhF(DIV10(v)));

// b[o] + sum_i x[xo + i] w[o*I + i], summed in order.
function dot(x, xo, I, w, o, b) {
    let s = 0;
    const wo = o * I;
    for (let i = 0; i < I; i++) s = f(s + f(x[xo + i] * w[wo + i]));
    return f(s + b[o]);
}
function layerNorm(src, dst, v, w, b) {
    const o = v * C;
    let mean = 0; for (let c = 0; c < C; c++) mean = f(mean + src[o + c]); mean = DIVC(mean);
    let va = 0; for (let c = 0; c < C; c++) { const d = f(src[o + c] - mean); va = f(va + f(d * d)); } va = DIVC(va);
    const s = f(1 / f(Math.sqrt(f(va + EPS))));
    for (let c = 0; c < C; c++) dst[o + c] = f(f(f(f(src[o + c] - mean) * s) * w[c]) + b[c]);
}

// opts.mode: "correct" (default: H120's arm, every operation correctly rounded) or "swiftshader" (H122's: SwiftShader's
// exp and its reciprocal multiply for divisions by a constant). opts.exp overrides the exp alone (a gate's probe).
export const MODES = Object.freeze(["correct", "swiftshader"]);
const R10 = f(1 / 10), RC = f(1 / C);
export function forwardF32(W, input, pinned, graph, opts = {}) {
    const mode = opts.mode || "correct";
    if (!MODES.includes(mode)) throw new Error("nedoF32: no mode " + mode);
    const ss = mode === "swiftshader";
    EXP = opts.exp || (ss ? expSwiftShader : expCorrect);
    DIV10 = ss ? (v) => f(v * R10) : (v) => f(v / 10);
    DIVC = ss ? (v) => f(v * RC) : (v) => f(v / C);
    const n = pinned.length;
    const grad = Float32Array.from(input.gradient), lastG = Float32Array.from(input.lastGradient), lastU = Float32Array.from(input.lastUpdate);
    const lsIn = Array.from(input.logScale, f);
    const raw = (i) => (pinned[(i / 3) | 0] ? 0 : grad[i]);
    // 1. free_rms: WG strided partials, then the kernel's tree.
    const red = new Float32Array(WG), redB = new Float32Array(WG);
    for (let lid = 0; lid < WG; lid++) {
        let peak = 0, free = 0;
        for (let v = lid; v < n; v += WG) { if (!pinned[v]) free = f(free + 1); for (let q = 0; q < 3; q++) peak = Math.max(peak, Math.abs(raw(3 * v + q))); }
        red[lid] = peak; redB[lid] = free;
    }
    for (let s = WG / 2; s > 0; s >>= 1) for (let lid = 0; lid < s; lid++) { red[lid] = Math.max(red[lid], red[lid + s]); redB[lid] = f(redB[lid] + redB[lid + s]); }
    const P = red[0], F = redB[0], div = P > 0 ? P : 1;
    for (let lid = 0; lid < WG; lid++) { let sq = 0; for (let i = lid; i < 3 * n; i += WG) { const s = f(raw(i) / div); sq = f(sq + f(s * s)); } red[lid] = sq; }
    for (let s = WG / 2; s > 0; s >>= 1) for (let lid = 0; lid < s; lid++) red[lid] = f(red[lid] + red[lid + s]);
    const ms = f(red[0] / Math.max(f(F * 3), 1));
    const rms = Math.max(f(P * f(Math.sqrt(Math.max(ms, TINY)))), TINY);
    // 2. The nine features.
    const feat = new Float32Array(9 * n);
    for (let v = 0; v < n; v++) {
        const p = pinned[v];
        for (let q = 0; q < 3; q++) {
            const sc = Math.max(f(EXP(lsIn[q])), TINY);
            feat[9 * v + q] = softClipF(f(raw(3 * v + q) / rms));
            feat[9 * v + 3 + q] = softClipF(f((p ? 0 : lastG[3 * v + q]) / rms));
            feat[9 * v + 6 + q] = softClipF(f((p ? 0 : lastU[3 * v + q]) / sc));
        }
    }
    // 3. The encoder.
    const b = new Float32Array(4 * C * n), h = new Float32Array(C * n), a = new Float32Array(C * n);
    for (let v = 0; v < n; v++) for (let o = 0; o < C; o++) b[v * C + o] = siluF(dot(feat, 9 * v, 9, W["input_encoder.0.weight"], o, W["input_encoder.0.bias"]));
    for (let v = 0; v < n; v++) for (let o = 0; o < C; o++) h[v * C + o] = dot(b, C * v, C, W["input_encoder.2.weight"], o, W["input_encoder.2.bias"]);
    // 4. The graph block.
    for (let v = 0; v < n; v++) layerNorm(h, a, v, W["blocks.0.norm1.weight"], W["blocks.0.norm1.bias"]);
    for (let v = 0; v < n; v++) {
        const list = graph[v];
        for (let c = 0; c < C; c++) { let s = 0; for (const u of list) s = f(s + a[u * C + c]); b[v * C + c] = f(s / list.length); }
    }
    for (let v = 0; v < n; v++) for (let o = 0; o < C; o++) h[v * C + o] = f(h[v * C + o] + dot(b, C * v, C, W["blocks.0.projection.weight"], o, W["blocks.0.projection.bias"]));
    for (let v = 0; v < n; v++) layerNorm(h, a, v, W["blocks.0.norm2.weight"], W["blocks.0.norm2.bias"]);
    for (let v = 0; v < n; v++) for (let o = 0; o < 4 * C; o++) b[v * 4 * C + o] = geluF(dot(a, C * v, C, W["blocks.0.mlp.0.weight"], o, W["blocks.0.mlp.0.bias"]));
    for (let v = 0; v < n; v++) for (let o = 0; o < C; o++) h[v * C + o] = f(h[v * C + o] + dot(b, 4 * C * v, 4 * C, W["blocks.0.mlp.2.weight"], o, W["blocks.0.mlp.2.bias"]));
    // 5. The output norm; the direction head's first layer.
    for (let v = 0; v < n; v++) layerNorm(h, a, v, W["output_norm.weight"], W["output_norm.bias"]);
    for (let v = 0; v < n; v++) for (let o = 0; o < C; o++) b[v * C + o] = siluF(dot(a, C * v, C, W["direction_head.0.weight"], o, W["direction_head.0.bias"]));
    // 6. Pooled (every vertex, in order), the direction, the scale head.
    const pooled = new Float32Array(C);
    for (let c = 0; c < C; c++) { let s = 0; for (let v = 0; v < n; v++) s = f(s + a[v * C + c]); pooled[c] = f(s / n); }
    const direction = new Float64Array(3 * n);
    for (let v = 0; v < n; v++) for (let o = 0; o < 3; o++) direction[3 * v + o] = tanhF(dot(b, C * v, C, W["direction_head.2.weight"], o, W["direction_head.2.bias"]));
    const s1 = new Float32Array(C);
    for (let o = 0; o < C; o++) s1[o] = siluF(dot(pooled, 0, C, W["scale_head.0.weight"], o, W["scale_head.0.bias"]));
    const logScale = [0, 1, 2].map((q) => { const s2 = dot(s1, 0, C, W["scale_head.2.weight"], q, W["scale_head.2.bias"]); return Math.max(f(lsIn[q] + f(f(2 * tanhF(f(s2 / 2))) - 1)), MIN_LOG_SCALE); });
    // 7. update = exp(logScale) * direction.
    const update = new Float64Array(3 * n);
    for (let i = 0; i < 3 * n; i++) update[i] = f(f(EXP(logScale[i % 3])) * direction[i]);
    const rawGradient = new Float64Array(3 * n);
    for (let v = 0; v < n; v++) if (!pinned[v]) for (let q = 0; q < 3; q++) rawGradient[3 * v + q] = input.gradient[3 * v + q];
    if (opts.debug) opts.debug({ rms, feat, h, a, b, pooled, s1 });
    return { update, logScale, rawGradient, direction };
}
