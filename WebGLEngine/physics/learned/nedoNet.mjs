// WebGLEngine/physics/learned/nedoNet.mjs -- H97
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S LEARNED OPTIMIZER, ITS FORWARD PASS, IN FLOAT64 JAVASCRIPT.
//
// A port of LearnedOptimizer.forward (nedo/nn/network.py, github.com/zhojyu/nedo, commit 5f9e94f, Apache-2.0;
// authors Zhou, Zhou, Cao, Macklin and Chen -- see physics/learned/nedo/NOTICE). Per vertex it reads nine
// features -- the energy gradient, the last gradient and the last update, each scaled and soft-clipped -- runs a
// 9->96->96 encoder, ONE mean-over-neighbours graph block (LayerNorm, projection, LayerNorm, 96->384->96 GELU MLP),
// a final LayerNorm and a 96->96->3 direction head; a 96->96->3 scale head on the mean of every vertex's hidden
// state moves a per-axis log step scale. The update is exp(logScale) * direction. 113,574 weights.
//
// Weights come in as float32 arrays (the converted checkpoint); everything is computed in float64. NeDO's own
// neighbor_mean casts its input to float32 -- a no-op in NeDO's float32 use -- and this port does not, which is
// why the float64 reference in tools/ship/nedo-fixtures.json leaves that cast out too.
//
// Reads nothing from disk: the caller hands in the manifest and the bytes.
// ---------------------------------------------------------------------------------------------------------------

export const NEDO_WIDTH = 96;
export const MIN_LOG_SCALE = -20.0;
export const F64_TINY = 2.2250738585072014e-308;

// The tensors by name, as Float64Array, from the manifest and the little-endian float32 bytes.
export function loadWeights(manifest, bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const out = {};
    let total = 0;
    for (const t of manifest.tensors) {
        const a = new Float64Array(t.count);
        for (let i = 0; i < t.count; i++) a[i] = view.getFloat32(4 * (t.offset + i), true);
        out[t.name] = a;
        total += t.count;
    }
    if (4 * total !== bytes.byteLength) throw new Error("weights: " + bytes.byteLength + " bytes for " + total + " floats");
    return out;
}

// erf to float64 accuracy: the all-positive series below 2.5 (no cancellation), the continued fraction for erfc above.
export function erf(x) {
    const ax = Math.abs(x);
    let r;
    if (ax < 2.5) {
        const x2 = 2 * ax * ax;
        let term = ax, sum = ax;
        for (let k = 1; k < 400; k++) { term *= x2 / (2 * k + 1); sum += term; if (term < sum * 1e-18) break; }
        r = (2 / Math.sqrt(Math.PI)) * Math.exp(-ax * ax) * sum;
    } else if (ax < 27) {
        // erfc(x) = exp(-x^2)/sqrt(pi) / (x + (1/2)/(x + 1/(x + (3/2)/(x + ...)))), modified Lentz.
        const tiny = 1e-300;
        let f = ax, C = ax, D = 0;
        for (let n = 1; n < 500; n++) {
            const a = n / 2;
            D = ax + a * D; D = Math.abs(D) < tiny ? tiny : D; D = 1 / D;
            C = ax + a / C; C = Math.abs(C) < tiny ? tiny : C;
            const delta = C * D; f *= delta;
            if (Math.abs(delta - 1) < 1e-17) break;
        }
        r = 1 - Math.exp(-ax * ax) / Math.sqrt(Math.PI) / f;
    } else r = 1;
    return x < 0 ? -r : r;
}

export const silu = (v) => v / (1 + Math.exp(-v));
export const gelu = (v) => 0.5 * v * (1 + erf(v * Math.SQRT1_2));
export const softClip = (v) => 10 * Math.tanh(v / 10);

// out[r*O + o] = b[o] + sum_i x[r*I + i] W[o*I + i], for R rows.
export function linear(x, R, I, W, b, O) {
    const y = new Float64Array(R * O);
    for (let r = 0; r < R; r++) {
        const xo = r * I, yo = r * O;
        for (let o = 0; o < O; o++) {
            let s = 0; const wo = o * I;
            for (let i = 0; i < I; i++) s += x[xo + i] * W[wo + i];
            y[yo + o] = s + b[o];
        }
    }
    return y;
}

export function layerNorm(x, R, C, w, b) {
    const y = new Float64Array(R * C);
    for (let r = 0; r < R; r++) {
        const o = r * C;
        let mean = 0; for (let c = 0; c < C; c++) mean += x[o + c]; mean /= C;
        let v = 0; for (let c = 0; c < C; c++) { const d = x[o + c] - mean; v += d * d; } v /= C;
        const s = 1 / Math.sqrt(v + 1e-5);
        for (let c = 0; c < C; c++) y[o + c] = (x[o + c] - mean) * s * w[c] + b[c];
    }
    return y;
}

export const apply = (a, f) => { for (let i = 0; i < a.length; i++) a[i] = f(a[i]); return a; };

// The solver's graph: every mesh edge both ways plus a self loop; each vertex's neighbour list in NeDO's order
// (sources sorted stably by destination over [edges, flipped edges, loops]).
export function meshGraph(n, edges) {
    const lists = Array.from({ length: n }, () => []);
    for (let e = 0; e < edges.length / 2; e++) lists[edges[2 * e + 1]].push(edges[2 * e]);
    for (let e = 0; e < edges.length / 2; e++) lists[edges[2 * e]].push(edges[2 * e + 1]);
    for (let v = 0; v < n; v++) lists[v].push(v);
    return lists;
}

// NeDO's free_rms: the RMS over free entries, computed via the peak so it neither under- nor overflows.
export function freeRms(raw, pinned, tiny = F64_TINY) {
    let peak = 0;
    for (let i = 0; i < raw.length; i++) peak = Math.max(peak, Math.abs(raw[i]));
    let free = 0;
    for (let v = 0; v < pinned.length; v++) if (!pinned[v]) free++;
    const div = peak > 0 ? peak : 1;
    let sq = 0;
    for (let i = 0; i < raw.length; i++) { const s = raw[i] / div; sq += s * s; }
    const ms = sq / Math.max(free * 3, 1);
    return Math.max(peak * Math.sqrt(Math.max(ms, tiny)), tiny);
}

// One forward pass. input: { gradient, lastGradient, lastUpdate } (3 per vertex), logScale (3), pinned (n).
// Returns { update, logScale, rawGradient, direction }.
export function forward(W, input, pinned, graph) {
    const n = pinned.length, C = NEDO_WIDTH;
    const raw = new Float64Array(3 * n);
    for (let v = 0; v < n; v++) if (!pinned[v]) for (let q = 0; q < 3; q++) raw[3 * v + q] = input.gradient[3 * v + q];
    const rms = freeRms(raw, pinned);
    const scale = input.logScale.map((s) => Math.max(Math.exp(s), F64_TINY));
    const feat = new Float64Array(9 * n);
    for (let v = 0; v < n; v++) {
        const p = pinned[v];
        for (let q = 0; q < 3; q++) {
            feat[9 * v + q] = softClip(raw[3 * v + q] / rms);
            feat[9 * v + 3 + q] = softClip((p ? 0 : input.lastGradient[3 * v + q]) / rms);
            feat[9 * v + 6 + q] = softClip((p ? 0 : input.lastUpdate[3 * v + q]) / scale[q]);
        }
    }
    let h = apply(linear(feat, n, 9, W["input_encoder.0.weight"], W["input_encoder.0.bias"], C), silu);
    h = linear(h, n, C, W["input_encoder.2.weight"], W["input_encoder.2.bias"], C);
    // The graph block.
    const n1 = layerNorm(h, n, C, W["blocks.0.norm1.weight"], W["blocks.0.norm1.bias"]);
    const mean = new Float64Array(n * C);
    for (let v = 0; v < n; v++) {
        const list = graph[v], o = v * C;
        for (const u of list) for (let c = 0; c < C; c++) mean[o + c] += n1[u * C + c];
        for (let c = 0; c < C; c++) mean[o + c] /= list.length;
    }
    const proj = linear(mean, n, C, W["blocks.0.projection.weight"], W["blocks.0.projection.bias"], C);
    for (let i = 0; i < h.length; i++) h[i] += proj[i];
    const n2 = layerNorm(h, n, C, W["blocks.0.norm2.weight"], W["blocks.0.norm2.bias"]);
    const m1 = apply(linear(n2, n, C, W["blocks.0.mlp.0.weight"], W["blocks.0.mlp.0.bias"], 4 * C), gelu);
    const m2 = linear(m1, n, 4 * C, W["blocks.0.mlp.2.weight"], W["blocks.0.mlp.2.bias"], C);
    for (let i = 0; i < h.length; i++) h[i] += m2[i];
    const normed = layerNorm(h, n, C, W["output_norm.weight"], W["output_norm.bias"]);
    const d1 = apply(linear(normed, n, C, W["direction_head.0.weight"], W["direction_head.0.bias"], C), silu);
    const direction = apply(linear(d1, n, C, W["direction_head.2.weight"], W["direction_head.2.bias"], 3), Math.tanh);
    // The scale controller on the mean hidden state (every vertex, pinned or not).
    const pooled = new Float64Array(C);
    for (let v = 0; v < n; v++) for (let c = 0; c < C; c++) pooled[c] += normed[v * C + c];
    for (let c = 0; c < C; c++) pooled[c] /= n;
    const s1 = apply(linear(pooled, 1, C, W["scale_head.0.weight"], W["scale_head.0.bias"], C), silu);
    const s2 = linear(s1, 1, C, W["scale_head.2.weight"], W["scale_head.2.bias"], 3);
    const logScale = [0, 1, 2].map((q) => Math.max(input.logScale[q] + (2 * Math.tanh(s2[q] / 2) - 1), MIN_LOG_SCALE));
    const update = new Float64Array(3 * n);
    for (let v = 0; v < n; v++) for (let q = 0; q < 3; q++) update[3 * v + q] = Math.exp(logScale[q]) * direction[3 * v + q];
    return { update, logScale, rawGradient: raw, direction };
}
