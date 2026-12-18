// WebGLEngine/physics/learned/nedoNetFast.mjs -- H126 (brain/HEAD_TO_HEAD.md)
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S FORWARD PASS, RESTRUCTURED FOR SPEED, BIT-IDENTICAL TO nedoNet.forward.
//
// Same arithmetic, operation by operation and in the same order; only the bookkeeping changes:
//   - every buffer is allocated once per mesh (makeFastForward) and reused on every call;
//   - the dense layers are register-blocked: two rows by four outputs at a time, eight accumulators, each of which
//     still starts at 0, adds x[i] * w[i] for i = 0, 1, ..., I-1 in that order, then adds the bias -- exactly
//     nedoNet's linear(), so every output rounds the same way (JavaScript has no fused multiply-add to change that);
//   - activations are applied in place, the graph's neighbour lists flattened to typed arrays.
// erf, silu, gelu, softClip, LayerNorm and freeRms are nedoNet's own, called the same way.
// ---------------------------------------------------------------------------------------------------------------
import { NEDO_WIDTH, MIN_LOG_SCALE, F64_TINY, erf, freeRms } from "./nedoNet.mjs";

const silu = (v) => v / (1 + Math.exp(-v));
const gelu = (v) => 0.5 * v * (1 + erf(v * Math.SQRT1_2));
const softClip = (v) => 10 * Math.tanh(v / 10);

// y[r*O + o] = b[o] + sum_i x[r*I + i] W[o*I + i], i in order -- nedoNet's linear(), blocked 2 rows x 4 outputs.
export function linearInto(y, x, R, I, W, b, O) {
    let r = 0;
    for (; r + 1 < R; r += 2) {
        const x0 = r * I, x1 = x0 + I, y0 = r * O, y1 = y0 + O;
        let o = 0;
        for (; o + 3 < O; o += 4) {
            const w0 = o * I, w1 = w0 + I, w2 = w1 + I, w3 = w2 + I;
            let a0 = 0, a1 = 0, a2 = 0, a3 = 0, c0 = 0, c1 = 0, c2 = 0, c3 = 0;
            for (let i = 0; i < I; i++) {
                const p = x[x0 + i], q = x[x1 + i];
                const u0 = W[w0 + i], u1 = W[w1 + i], u2 = W[w2 + i], u3 = W[w3 + i];
                a0 += p * u0; a1 += p * u1; a2 += p * u2; a3 += p * u3;
                c0 += q * u0; c1 += q * u1; c2 += q * u2; c3 += q * u3;
            }
            y[y0 + o] = a0 + b[o]; y[y0 + o + 1] = a1 + b[o + 1]; y[y0 + o + 2] = a2 + b[o + 2]; y[y0 + o + 3] = a3 + b[o + 3];
            y[y1 + o] = c0 + b[o]; y[y1 + o + 1] = c1 + b[o + 1]; y[y1 + o + 2] = c2 + b[o + 2]; y[y1 + o + 3] = c3 + b[o + 3];
        }
        for (; o < O; o++) {
            const w0 = o * I; let a = 0, c = 0;
            for (let i = 0; i < I; i++) { const u = W[w0 + i]; a += x[x0 + i] * u; c += x[x1 + i] * u; }
            y[y0 + o] = a + b[o]; y[y1 + o] = c + b[o];
        }
    }
    for (; r < R; r++) {
        const x0 = r * I, y0 = r * O;
        for (let o = 0; o < O; o++) {
            const w0 = o * I; let a = 0;
            for (let i = 0; i < I; i++) a += x[x0 + i] * W[w0 + i];
            y[y0 + o] = a + b[o];
        }
    }
    return y;
}

function layerNormInto(y, x, R, C, w, b) {
    for (let r = 0; r < R; r++) {
        const o = r * C;
        let mean = 0; for (let c = 0; c < C; c++) mean += x[o + c]; mean /= C;
        let v = 0; for (let c = 0; c < C; c++) { const d = x[o + c] - mean; v += d * d; } v /= C;
        const s = 1 / Math.sqrt(v + 1e-5);
        for (let c = 0; c < C; c++) y[o + c] = (x[o + c] - mean) * s * w[c] + b[c];
    }
    return y;
}

// A forward pass for one mesh: buffers sized for n vertices and the graph flattened once.
// Returns forward(input, pinned) -> { update, logScale, rawGradient, direction }, as nedoNet.forward(W, input, pinned, graph).
// The returned arrays are fresh copies, so a caller may keep them across calls.
export function makeFastForward(W, n, graph) {
    const C = NEDO_WIDTH;
    if (graph.length !== n) throw new Error("nedoNetFast: graph has " + graph.length + " lists for " + n + " vertices");
    const start = new Int32Array(n + 1);
    for (let v = 0; v < n; v++) start[v + 1] = start[v] + graph[v].length;
    const nbr = new Int32Array(start[n]);
    for (let v = 0; v < n; v++) graph[v].forEach((u, k) => { nbr[start[v] + k] = u; });
    const raw = new Float64Array(3 * n), feat = new Float64Array(9 * n);
    const h = new Float64Array(n * C), t = new Float64Array(n * C), nrm = new Float64Array(n * C), mean = new Float64Array(n * C);
    const wide = new Float64Array(n * 4 * C), d1 = new Float64Array(n * C), dir = new Float64Array(3 * n);
    const pooled = new Float64Array(C), s1 = new Float64Array(C), s2 = new Float64Array(3);
    const w = (k) => { if (!W[k]) throw new Error("nedoNetFast: no tensor " + k); return W[k]; };
    const T = {
        e0w: w("input_encoder.0.weight"), e0b: w("input_encoder.0.bias"), e2w: w("input_encoder.2.weight"), e2b: w("input_encoder.2.bias"),
        n1w: w("blocks.0.norm1.weight"), n1b: w("blocks.0.norm1.bias"), pw: w("blocks.0.projection.weight"), pb: w("blocks.0.projection.bias"),
        n2w: w("blocks.0.norm2.weight"), n2b: w("blocks.0.norm2.bias"), m0w: w("blocks.0.mlp.0.weight"), m0b: w("blocks.0.mlp.0.bias"),
        m2w: w("blocks.0.mlp.2.weight"), m2b: w("blocks.0.mlp.2.bias"), onw: w("output_norm.weight"), onb: w("output_norm.bias"),
        d0w: w("direction_head.0.weight"), d0b: w("direction_head.0.bias"), d2w: w("direction_head.2.weight"), d2b: w("direction_head.2.bias"),
        s0w: w("scale_head.0.weight"), s0b: w("scale_head.0.bias"), s2w: w("scale_head.2.weight"), s2b: w("scale_head.2.bias"),
    };
    return function forward(input, pinned) {
        if (pinned.length !== n) throw new Error("nedoNetFast: built for " + n + " vertices, called with " + pinned.length);
        raw.fill(0);
        for (let v = 0; v < n; v++) if (!pinned[v]) for (let q = 0; q < 3; q++) raw[3 * v + q] = input.gradient[3 * v + q];
        const rms = freeRms(raw, pinned);
        const sc0 = Math.max(Math.exp(input.logScale[0]), F64_TINY), sc1 = Math.max(Math.exp(input.logScale[1]), F64_TINY), sc2 = Math.max(Math.exp(input.logScale[2]), F64_TINY);
        const sc = [sc0, sc1, sc2];
        for (let v = 0; v < n; v++) {
            const p = pinned[v];
            for (let q = 0; q < 3; q++) {
                feat[9 * v + q] = softClip(raw[3 * v + q] / rms);
                feat[9 * v + 3 + q] = softClip((p ? 0 : input.lastGradient[3 * v + q]) / rms);
                feat[9 * v + 6 + q] = softClip((p ? 0 : input.lastUpdate[3 * v + q]) / sc[q]);
            }
        }
        linearInto(t, feat, n, 9, T.e0w, T.e0b, C);
        for (let i = 0; i < n * C; i++) t[i] = silu(t[i]);
        linearInto(h, t, n, C, T.e2w, T.e2b, C);
        layerNormInto(nrm, h, n, C, T.n1w, T.n1b);
        mean.fill(0);
        for (let v = 0; v < n; v++) {
            const o = v * C, a = start[v], e = start[v + 1];
            for (let k = a; k < e; k++) { const uo = nbr[k] * C; for (let c = 0; c < C; c++) mean[o + c] += nrm[uo + c]; }
            const len = e - a;
            for (let c = 0; c < C; c++) mean[o + c] /= len;
        }
        linearInto(t, mean, n, C, T.pw, T.pb, C);
        for (let i = 0; i < n * C; i++) h[i] += t[i];
        layerNormInto(nrm, h, n, C, T.n2w, T.n2b);
        linearInto(wide, nrm, n, C, T.m0w, T.m0b, 4 * C);
        for (let i = 0; i < n * 4 * C; i++) wide[i] = gelu(wide[i]);
        linearInto(t, wide, n, 4 * C, T.m2w, T.m2b, C);
        for (let i = 0; i < n * C; i++) h[i] += t[i];
        layerNormInto(nrm, h, n, C, T.onw, T.onb);
        linearInto(d1, nrm, n, C, T.d0w, T.d0b, C);
        for (let i = 0; i < n * C; i++) d1[i] = silu(d1[i]);
        linearInto(dir, d1, n, C, T.d2w, T.d2b, 3);
        for (let i = 0; i < 3 * n; i++) dir[i] = Math.tanh(dir[i]);
        pooled.fill(0);
        for (let v = 0; v < n; v++) for (let c = 0; c < C; c++) pooled[c] += nrm[v * C + c];
        for (let c = 0; c < C; c++) pooled[c] /= n;
        linearInto(s1, pooled, 1, C, T.s0w, T.s0b, C);
        for (let c = 0; c < C; c++) s1[c] = silu(s1[c]);
        linearInto(s2, s1, 1, C, T.s2w, T.s2b, 3);
        const logScale = [0, 1, 2].map((q) => Math.max(input.logScale[q] + (2 * Math.tanh(s2[q] / 2) - 1), MIN_LOG_SCALE));
        const update = new Float64Array(3 * n);
        for (let v = 0; v < n; v++) for (let q = 0; q < 3; q++) update[3 * v + q] = Math.exp(logScale[q]) * dir[3 * v + q];
        return { update, logScale, rawGradient: Float64Array.from(raw), direction: Float64Array.from(dir) };
    };
}
